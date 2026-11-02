import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { nodePhotoEncoder } from './helpers/photo-codecs.mjs';
const require=createRequire(import.meta.url);
const runtimeRequire=createRequire(require.resolve('wrangler'));
const {Miniflare,convertV4MiniflareOptions}=runtimeRequire('miniflare');
const {build}=runtimeRequire('esbuild');
let mf, db, cookie, key;
let downloads=0;
const objects=new Map();
const origin='http://localhost:3000';
const png=await readFile(resolve('../frontend/public/fc25-logo.png'));

async function call(path,{body,auth=cookie,uploadKey,status=200}={}){
  const r=await mf.dispatchFetch('http://api.test'+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,...(auth?{Cookie:auth}:{}),...(uploadKey?{'secret-key':uploadKey}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  assert.equal(r.status,status,`${path}: ${await r.clone().text()}`);return r;
}
async function waitForPhoto(id){
  for(let n=0;n<40;n++){
    const row=await db.prepare('SELECT status,last_error FROM player_photo WHERE game_version=25 AND player_id=?').bind(id).first();
    if(row?.status==='ready')return;
    await new Promise(r=>setTimeout(r,100));
  }
  assert.fail(`Photo ${id} never became ready`);
}
before(async()=>{
  // This maintenance trigger exists only in the in-memory test entry point.
  const source=(await readFile('src/worker/index.ts','utf8')).replace('export default {','const application = {')+`
  export default {...application,async fetch(request,env,ctx){
    if(new URL(request.url).pathname==='/__test_photo_maintenance') return Response.json(await env.BACKEND.getByName('fc-career-top').photoMaintenance());
    return application.fetch(request,env,ctx);
  }};`;
  const bundled=await build({stdin:{contents:source,resolveDir:resolve('src/worker'),loader:'ts'},bundle:true,write:false,format:'esm',platform:'browser',conditions:['workerd','worker','browser'],external:['cloudflare:workers','node:*'],alias:{crypto:'node:crypto'},plugins:[{name:'test-wasm-modules',setup(build){build.onResolve({filter:/\.wasm$/},args=>({path:args.path.includes('@jsquash/png')?'./photo-png.wasm':'./photo-webp.wasm',external:true}));}}]});
  const modules=[
    {type:'ESModule',path:resolve('tests/photo-worker.mjs'),contents:bundled.outputFiles[0].text},
    {type:'CompiledWasm',path:resolve('tests/photo-png.wasm'),contents:await readFile(new URL(import.meta.resolve('@jsquash/png/codec/pkg/squoosh_png_bg.wasm')))},
    {type:'CompiledWasm',path:resolve('tests/photo-webp.wasm'),contents:await readFile(new URL(import.meta.resolve('@jsquash/webp/codec/enc/webp_enc.wasm')))},
  ];
  mf=new Miniflare(convertV4MiniflareOptions({modules,modulesRoot:resolve('tests'),compatibilityDate:'2026-10-09',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],durableObjects:{BACKEND:{className:'Backend',useSQLite:true}},bindings:{SECRET_JWT:'local-photo-test-signing-secret-123456789',ALLOWED_ORIGINS:origin,CUSTOMER_ALLOWED_ORIGINS:origin,ADMIN_ALLOWED_ORIGINS:origin,GOOGLE_CLIENT_ID:'test',COS_PHOTO_BUCKET:'testbucket-1250000000',COS_PHOTO_REGION:'ap-hongkong',COS_PHOTO_SECRET_ID:'test-id',COS_PHOTO_SECRET_KEY:'test-key'},outboundService:async request=>{
    const url=new URL(request.url);
    if(url.host==='ratings-images-prod.pulse.ea.com'){downloads++;return new Response(png,{headers:{'Content-Type':'image/png'}});}
    assert.equal(url.host,'testbucket-1250000000.cos.ap-hongkong.myqcloud.com');
    assert.match(url.pathname,/^\/fc-career-top\/player-photos\/players\/(24|25|26|27)\//);
    assert.equal(url.search,'');assert.match(request.headers.get('Authorization'),/q-ak=test-id&/);
    if(request.method==='PUT'){
      assert.equal(request.headers.get('Content-Type'),'image/webp');
      objects.set(url.pathname,{body:await request.arrayBuffer(),type:request.headers.get('Content-Type'),revision:request.headers.get('x-cos-meta-sha256')});return new Response(null);
    }
    const o=objects.get(url.pathname);
    return o?new Response(o.body,{headers:{'Content-Type':o.type,'Content-Length':String(o.body.byteLength),'x-cos-meta-sha256':o.revision}}):new Response(null,{status:404});
  }}));
  db=await mf.getD1Database('DB');
  for(const name of (await readdir('db/d1-migrations')).filter(n=>n.endsWith('.sql')&&Number(n.slice(0,4))<=14).sort()){
    const sql=(await readFile('db/d1-migrations/'+name,'utf8')).replace(/^--.*$/gm,'').split(';').map(s=>s.replaceAll('\n',' ').trim()).filter(Boolean).join(';\n')+';';
    await db.exec(sql);
  }
  const body={email:'photo-integration@example.test',password:'PhotoTest!123',confirmPassword:'PhotoTest!123'};
  await call('/api/v1/user/register',{body,auth:null});
  const login=await call('/api/v1/user/login',{body:{email:body.email,password:body.password},auth:null});cookie=login.headers.get('Set-Cookie').split(';')[0];
  key=(await(await call('/api/v1/user/secret')).json()).data.secretKey;
});
after(async()=>{await mf?.dispose();});

test('a successful squad upload automatically discovers, imports, stores and serves a new photograph',async()=>{
  await call('/api/v1/player/photos?gameVersion=25',{auth:null,status:401});
  const player={playerID:231747,playerName:'New Real Player',currentDate:'2026-11-2',preferredposition1:25,birthdate:155000,overallrating:80,potential:90,skillmoves:2,weakfootabilitytypecode:3};
  await call('/api/v1/player/bulk?gameVersion=25',{auth:null,uploadKey:key,body:[player]});
  await waitForPhoto(231747);
  const catalog=await(await call('/api/v1/player/photos?gameVersion=25')).json();
  assert.equal(catalog.photos.length,1);assert.equal(catalog.photos[0].playerID,231747);assert.match(catalog.photos[0].revision,/^[a-f0-9]{64}$/);
  const image=await call('/api/v1/player/photo/25/231747',{auth:null});
  assert.equal(image.headers.get('Content-Type'),'image/webp');assert.deepEqual(new Uint8Array(await image.arrayBuffer()),await(await nodePhotoEncoder())(png));
  assert.equal(downloads,1);
  assert.equal((await(await call('/api/v1/player/photos?gameVersion=26')).json()).photos.length,0);
});

test('arbitrary image requests cannot enqueue imports; maintenance finds roster additions without a frontend release',async()=>{
  const before=(await db.prepare('SELECT count(*) AS n FROM player_photo').first()).n;
  await call('/api/v1/player/photo/25/999999',{auth:null,status:404});
  assert.equal((await db.prepare('SELECT count(*) AS n FROM player_photo').first()).n,before);
  assert.equal(downloads,1);
  // Local fixture simulates the gap between a committed snapshot and discovery.
  await db.prepare("INSERT INTO player(user_id,game_version,save_id,player_id,player_name) SELECT user_id,game_version,save_id,263063,'Reconciled Player' FROM player WHERE player_id=231747").run();
  await call('/__test_photo_maintenance',{auth:null});
  await waitForPhoto(263063);
  assert.equal((await(await call('/api/v1/player/photos?gameVersion=25')).json()).photos.length,2);
  assert.equal(downloads,2);
  await call('/api/v1/player/photo/26/231747',{auth:null,status:404});
});

test('real Worker migrates legacy objects atomically and does not cache old PNG responses',async()=>{
  const path='/fc-career-top/player-photos/players/25/263064';const old='e'.repeat(64);
  objects.set(path,{body:new Uint8Array(png).buffer,type:'image/png',revision:old});
  await db.prepare("INSERT INTO player_photo(game_version,player_id,status,content_type,revision,byte_size) VALUES (25,263064,'ready','image/png',?,?)").bind(old,png.length).run();
  const url='/api/v1/player/photo/25/263064?v='+old;
  const before=await call(url,{auth:null});assert.equal(before.headers.get('Content-Type'),'image/png');await before.arrayBuffer();
  const count=objects.size;const fetched=downloads;
  await call('/__test_photo_maintenance',{auth:null});
  const after=await call(url,{auth:null});assert.equal(after.headers.get('Content-Type'),'image/webp');
  assert.deepEqual(new Uint8Array(await after.arrayBuffer()),await(await nodePhotoEncoder())(png));
  assert.equal(objects.size,count);assert.equal(downloads,fetched);
  assert.equal((await db.prepare('SELECT content_type FROM player_photo WHERE player_id=263064').first()).content_type,'image/webp');
});
