import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {readCachedWebp,writeCachedWebp,portraitSourceHealth} from './photo-preload-client.mjs';
const require=createRequire(new URL('../../website/package.json',import.meta.url));
const sharp=createRequire(require.resolve('next/package.json'))('sharp');
sharp.concurrency(1);
const [manifestFile,endpoint,secretFile,cache]=process.argv.slice(2);
if(!manifestFile||!endpoint||!secretFile||!cache)throw new Error('Usage: node preload-fc27-photos.mjs MANIFEST ENDPOINT SECRET_FILE CACHE');
const raw=await fs.readFile(manifestFile);const manifest=JSON.parse(raw);
if(manifest.version!==27||manifest.total!==manifest.players.length||manifest.total>30000||new Set(manifest.players.map(p=>p.id)).size!==manifest.total)throw new Error('Invalid FC27 roster');
const digest=createHash('sha256').update(raw).digest('hex');
const secret=JSON.parse(await fs.readFile(secretFile,'utf8')).BULK_KEY;
await fs.mkdir(cache,{recursive:true});await fs.chmod(cache,0o700);
const checkpoint=path.join(cache,'progress.json');let state={manifestSha256:digest,records:{}};
try{state=JSON.parse(await fs.readFile(checkpoint,'utf8'));if(state.manifestSha256!==digest)throw new Error('Wrong cached roster');}catch(e){if(e.code!=='ENOENT')throw e;}
const records=state.records;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function rpc(route,body){
 for(let n=0;n<5;n++){
  try{const r=await fetch(endpoint+route,{method:'POST',headers:{'User-Agent':'Mozilla/5.0','X-Bulk-Key':secret,'Content-Type':'application/octet-stream'},body,signal:AbortSignal.timeout(130000)});if(!r.ok)throw new Error(`Preload backend HTTP${r.status}`);return await r.json();}
  catch(e){if(n===4)throw e;await pause(1000*2**n);}
 }
}
const prepared=await rpc('/prepare',Buffer.from(JSON.stringify({count:manifest.total})));
const rosterIds=new Set(manifest.players.map(p=>p.id));
for(const id of prepared.ready)if(rosterIds.has(id))records[id]={...records[id],state:'ready',existing:true};
const sourceHealth=portraitSourceHealth();await sourceHealth();
let cursor=0,finished=false,halted;const queue=[];let attempted=0;
const counts=()=>{const values=Object.values(records);return{total:manifest.total,attempted,ready:values.filter(x=>x.state==='ready').length,unavailable:values.filter(x=>x.state==='unavailable').length,errors:values.filter(x=>x.state==='error').length,queued:queue.length,bytes:values.filter(x=>x.state==='ready').reduce((n,x)=>n+(x.bytes||0),0)};};
async function save(){state.updatedAt=new Date().toISOString();state.summary=counts();await fs.writeFile(checkpoint+'.tmp',JSON.stringify(state));await fs.rename(checkpoint+'.tmp',checkpoint);}
async function picture(player){
 const expected=`https://ratings-images-prod.pulse.ea.com/FC25/full/player-portraits/p${player.id}.png?padding=0.7`;
 if(player.avatarUrl!==expected)return{kind:'missing',reason:'No matching official portrait URL'};
 const file=path.join(cache,player.id+'.webp');
 const cached=await readCachedWebp(file,sharp);if(cached)return{kind:'photo',bytes:cached.length};
 for(let n=0;n<4;n++){
  try{
   const r=await fetch(expected,{headers:{'User-Agent':'Mozilla/5.0'},redirect:'manual',signal:AbortSignal.timeout(25000)});
   if(r.status===403||r.status===404||r.status===410){const type=r.headers.get('Content-Type')||'';await r.body?.cancel();if(r.status===403){if(!type.includes('xml'))throw new Error('Source access blocked rather than a missing object');await sourceHealth();}return{kind:'missing',reason:`Official portrait unavailable HTTP${r.status}`};}
   if(r.status===429){const seconds=Number(r.headers.get('Retry-After'))||15;await r.body?.cancel();await pause(Math.min(60000,seconds*1000));throw new Error('Source rate limited');}
   if(!r.ok)throw new Error(`Source HTTP${r.status}`);
   if(!r.headers.get('Content-Type')?.startsWith('image/png')||Number(r.headers.get('Content-Length'))>2*1024*1024)throw new Error('Unexpected source image');
   const reader=r.body.getReader();const parts=[];let length=0;
   while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>2*1024*1024){await reader.cancel();throw new Error('Source image too large');}parts.push(Buffer.from(value));}
   const png=Buffer.concat(parts);if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw new Error('Source is not PNG');
   const input=sharp(png,{limitInputPixels:1024*1024,failOn:'error'});const meta=await input.metadata();if(meta.width<32||meta.height<32||meta.width>1024||meta.height>1024)throw new Error('Invalid source dimensions');
   const output=await input.resize({width:256,height:256,fit:'inside',withoutEnlargement:true}).webp({quality:82,alphaQuality:100,effort:4}).toBuffer();
   if(output.length>128*1024||output.subarray(8,12).toString()!=='WEBP')throw new Error('Invalid WebP result');
   await writeCachedWebp(file,output);return{kind:'photo',bytes:output.length};
  }catch(e){if(String(e).includes('access blocked'))throw e;if(n===3)return{kind:'error',reason:String(e).slice(0,160)};await pause(500*2**n);}
 }
}
async function download(){while(cursor<manifest.players.length&&!halted){const player=manifest.players[cursor++];const previous=records[player.id];if(previous?.state==='ready'||previous?.state==='unavailable')continue;
 try{const result=await picture(player);attempted++;records[player.id]={state:result.kind==='error'?'error':'downloaded',...result};if(result.kind!=='error')queue.push(player.id);}
 catch(e){halted=e;records[player.id]={state:'error',reason:String(e)};}
}}
function pack(ids,buffers){const items=ids.map((id,i)=>({id,size:buffers[i]?.length||0,...(records[id].kind==='missing'?{unavailable:records[id].reason}:{})}));const meta=Buffer.from(JSON.stringify(items));const size=Buffer.alloc(4);size.writeUInt32LE(meta.length);return Buffer.concat([size,meta,...buffers.filter(Boolean)]);}
async function upload(){while(!finished||queue.length){if(queue.length<32&&!finished){await pause(100);continue;}const ids=queue.splice(0,32);if(!ids.length)continue;
 const buffers=await Promise.all(ids.map(id=>records[id].kind==='photo'?fs.readFile(path.join(cache,id+'.webp')):null));
 let response;for(let n=0;n<100;n++){response=await rpc('/batch',pack(ids,buffers));if(!response.busy)break;await pause(1000);}
 if(response?.busy)throw new Error('Regular importer lease did not clear');
 for(const result of response.results){const old=records[result.id];records[result.id]={...old,state:result.success?(result.unavailable?'unavailable':'ready'):'error',...(result.error?{reason:result.error}:{})};}
 await save();if(Object.values(records).filter(x=>x.state==='ready'||x.state==='unavailable').length%256<32)console.log(JSON.stringify({time:new Date().toISOString(),...counts()}));
}}
let timer=setInterval(()=>console.log(JSON.stringify({time:new Date().toISOString(),...counts()})),30000);
try{await Promise.all([Promise.all(Array.from({length:Math.max(1,Math.min(24,Number(process.env.PHOTO_DOWNLOAD_CONCURRENCY)||8))},download)).then(()=>{finished=true;}),upload()]);await save();console.log(JSON.stringify({finished:true,...counts(),halted:halted?String(halted):null}));if(halted||counts().errors)process.exitCode=2;}catch(error){halted=error;finished=true;throw error;}finally{clearInterval(timer);await save();}
