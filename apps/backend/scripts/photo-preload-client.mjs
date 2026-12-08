import fs from 'node:fs/promises';

export async function readCachedWebp(file,sharp){
 let bytes;try{bytes=await fs.readFile(file);}catch(e){if(e.code==='ENOENT')return null;throw e;}
 try{
  if(bytes.length<30||bytes.length>128*1024||bytes.subarray(0,4).toString()!=='RIFF'||bytes.subarray(8,12).toString()!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw new Error('Invalid cache');
  const image=sharp(bytes,{limitInputPixels:256*256,failOn:'error'});const meta=await image.metadata();
  if(meta.format!=='webp'||!meta.width||!meta.height||meta.width>256||meta.height>256)throw new Error('Invalid cache dimensions');
  await image.raw().toBuffer();return bytes;
 }catch{await fs.unlink(file);return null;}
}
export async function writeCachedWebp(file,bytes){
 const temp=file+'.'+process.pid+'.tmp';await fs.writeFile(temp,bytes);await fs.rename(temp,file);
}
export function portraitSourceHealth(fetcher=fetch){
 let healthyUntil=0,inFlight;
 return async()=>{
  if(Date.now()<healthyUntil)return;
  inFlight||=(async()=>{
   for(const id of [231747,158023,202126]){
    try{const r=await fetcher(`https://ratings-images-prod.pulse.ea.com/FC25/full/player-portraits/p${id}.png?padding=0.7`,{headers:{'User-Agent':'Mozilla/5.0'},redirect:'manual',signal:AbortSignal.timeout(15000)});const good=r.status===200&&r.headers.get('Content-Type')?.startsWith('image/png');await r.body?.cancel();if(good){healthyUntil=Date.now()+10000;return;}}catch{}
   }
   throw new Error('Source access blocked; known-good portraits also unavailable');
  })();
  try{await inFlight;}finally{inFlight=undefined;}
 };
}
