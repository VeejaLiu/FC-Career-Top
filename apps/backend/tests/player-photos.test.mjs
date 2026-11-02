import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { nodePhotoEncoder } from './helpers/photo-codecs.mjs';

const require = createRequire(import.meta.url);
const { Miniflare, convertV4MiniflareOptions } = createRequire(require.resolve('wrangler'))('miniflare');
let mf, env, photos;
// Actual imported PNG: a small fixed fixture, never an upstream network dependency.
const fixture = await readFile(resolve('../frontend/public/fc25-logo.png'));
const now = 1793650000;

before(async () => {
  const source = '../src/worker/player-photos.ts';
  try { photos = await import(source); } catch { photos = {}; }
  mf = new Miniflare(convertV4MiniflareOptions({ modules: true, script: 'export default {fetch(){return new Response("ok")}}', compatibilityDate: '2026-10-09', d1Databases: ['DB'] }));
  const objects = new Map();
  env = { DB: await mf.getD1Database('DB'), PHOTO_ENCODER: await nodePhotoEncoder(), PHOTO_STORE: {
    get: async key => objects.get(key) || {value:null,metadata:null},
    put: async (key,bytes,metadata) => { objects.set(key,{value:bytes.slice().buffer,metadata:structuredClone(metadata)}); },
  }};
});
after(async () => { await mf?.dispose(); });

test('a validated photo downloader exists before enabling automatic ingestion', () => {
  assert.equal(typeof photos.readPngPhoto, 'function');
});

test('catalog migration and discovery deduplicate versions without queuing arbitrary input', async () => {
  assert.equal(typeof photos.discoverPhotos, 'function');
  await env.DB.exec((await readFile('db/d1-migrations/0014_player_photos.sql','utf8')).replace(/^--.*$/gm,'').split(';').map(s=>s.replaceAll('\n',' ').trim()).filter(Boolean).join(';\n')+';');
  await photos.discoverPhotos(env.DB, 25, [158023,158023,263063,460005,NaN,-1,1.5]);
  await photos.discoverPhotos(env.DB, 26, [158023]);
  assert.equal((await env.DB.prepare('SELECT count(*) AS n FROM player_photo').first()).n,4);
  await assert.rejects(()=>photos.discoverPhotos(env.DB,99,[42]));
});

test('only real bounded PNG data is accepted; HTML, truncation, errors and oversize are rejected', async () => {
  assert.equal(typeof photos.readPngPhoto, 'function');
  const valid = await photos.readPngPhoto(new Response(fixture,{headers:{'Content-Type':'image/png'}}));
  assert.equal(valid.byteLength, fixture.byteLength);
  for (const response of [
    new Response('<html>blocked</html>',{headers:{'Content-Type':'image/png'}}),
    new Response(fixture.subarray(0,40),{headers:{'Content-Type':'image/png'}}),
    new Response(fixture,{status:403,headers:{'Content-Type':'image/png'}}),
    new Response(fixture,{headers:{'Content-Type':'text/html'}}),
    new Response(new Uint8Array(2*1024*1024+1),{headers:{'Content-Type':'image/png'}}),
  ]) await assert.rejects(()=>photos.readPngPhoto(response));
});

test('leased jobs persist photographs, back off missing images and exclude concurrent duplicates', async () => {
  assert.equal(typeof photos.processPhotoJobs, 'function');
  let calls=0;
  const fetcher = async url => {
    calls++;
    assert.match(String(url), /^https:\/\/ratings-images-prod\.pulse\.ea\.com\/FC25\/full\/player-portraits\/p\d+\.png\?padding=0\.7$/);
    return String(url).includes('460005') ? new Response('denied',{status:403}) : new Response(fixture,{headers:{'Content-Type':'image/png'}});
  };
  await Promise.all([photos.processPhotoJobs(env,4,fetcher,now), photos.processPhotoJobs(env,4,fetcher,now)]);
  assert.equal(calls,4);
  const ready=await env.DB.prepare("SELECT * FROM player_photo WHERE status='ready'").all();
  assert.equal(ready.results.length,3);
  assert.equal(new Set(ready.results.map(p=>p.object_key)).size,3);
  const missing=await env.DB.prepare('SELECT * FROM player_photo WHERE player_id=460005').first();
  assert.equal(missing.status,'retry'); assert.ok(missing.next_attempt>now);
  await photos.processPhotoJobs(env,4,fetcher,now+1); assert.equal(calls,4);
  const later=missing.next_attempt+1;
  await photos.processPhotoJobs(env,4,async()=>new Response(fixture,{headers:{'Content-Type':'image/png'}}),later);
  assert.equal((await env.DB.prepare('SELECT status FROM player_photo WHERE player_id=460005').first()).status,'ready');
});

test('image reads use storage only, return cacheable success and never cache absent photos', async () => {
  assert.equal(typeof photos.servePlayerPhoto,'function');
  const before=await env.DB.prepare('SELECT count(*) AS n FROM player_photo').first();
  const good=await photos.servePlayerPhoto(new Request('https://app.test/api/v1/player/photo/25/158023'),env,25,158023);
  assert.equal(good.status,200); assert.equal(good.headers.get('Content-Type'),'image/webp');
  assert.match(good.headers.get('Cache-Control'),/max-age=/);
  assert.deepEqual(new Uint8Array(await good.arrayBuffer()),await env.PHOTO_ENCODER(fixture));
  const absent=await photos.servePlayerPhoto(new Request('https://app.test/api/v1/player/photo/25/999999'),env,25,999999);
  assert.equal(absent.status,404);assert.equal(absent.headers.get('Cache-Control'),'no-store');
  assert.deepEqual(await env.DB.prepare('SELECT count(*) AS n FROM player_photo').first(),before);
  const noStorage={...env,PHOTO_STORE:{get:async()=>{throw new Error('Storage must not be probed for an unknown player');}}};
  assert.equal((await photos.servePlayerPhoto(new Request('https://app.test/api/v1/player/photo/25/999998'),noStorage,25,999998)).status,404);
});

test('expired leases retry and a storage failure cannot mark a job ready', async () => {
  assert.equal(typeof photos.processPhotoJobs,'function');
  await photos.discoverPhotos(env.DB,25,[231747]);
  await env.DB.prepare("UPDATE player_photo SET status='processing',lease_until=? WHERE player_id=231747").bind(now-1).run();
  const broken={...env, PHOTO_STORE:{get:(...args)=>env.PHOTO_STORE.get(...args),put:async()=>{throw new Error('quota')}}};
  await photos.processPhotoJobs(broken,4,async()=>new Response(fixture,{headers:{'Content-Type':'image/png'}}),now);
  const row=await env.DB.prepare('SELECT * FROM player_photo WHERE player_id=231747').first();
  assert.equal(row.status,'retry'); assert.match(row.last_error,/quota/);
  assert.equal((await env.PHOTO_STORE.get('players/25/231747')).value,null);
  await photos.processPhotoJobs(env,4,async()=>new Response(fixture,{headers:{'Content-Type':'image/png'}}),row.next_attempt+1);
  assert.equal((await env.DB.prepare('SELECT status FROM player_photo WHERE player_id=231747').first()).status,'ready');
});

test('an exhausted daily budget defers acquisition without downloading more source images',async()=>{
  await photos.discoverPhotos(env.DB,25,[239085]);
  await env.DB.prepare('UPDATE player_photo_control SET writes_day=?,daily_writes=1000').bind(Math.floor(now/86400)).run();
  let calls=0;
  await photos.processPhotoJobs(env,6,async()=>{calls++;return new Response(fixture,{headers:{'Content-Type':'image/png'}});},now);
  assert.equal(calls,0);
  assert.notEqual((await env.DB.prepare('SELECT status FROM player_photo WHERE player_id=239085').first()).status,'ready');
});

test('catalog reads stay bounded by the user roster as the shared photo library grows',async()=>{
  await env.DB.exec('CREATE TABLE player(user_id INTEGER,game_version INTEGER,player_id INTEGER,is_deleted INTEGER); CREATE INDEX photo_test_player_owner ON player(user_id,game_version,player_id);');
  await env.DB.prepare('INSERT INTO player VALUES (1,25,158023,0)').run();
  await env.DB.prepare("WITH RECURSIVE ids(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM ids WHERE n<5000) INSERT INTO player_photo(game_version,player_id,status,revision) SELECT 25,1000000+n,'ready',? FROM ids").bind('d'.repeat(64)).run();
  let reads=0;
  const observed={prepare(sql){return {bind(...args){const stmt=env.DB.prepare(sql).bind(...args);return {async all(){const result=await stmt.all();reads=result.meta.rows_read;return result;}};}};}};
  const result=await photos.userPhotoCatalog(observed,1,25);
  assert.equal(result.photos.length,1);assert.equal(result.photos[0].playerID,158023);
  assert.ok(reads<100,`Read ${reads} rows for one player while unrelated photos exist`);
});

test('stored PNG originals are replaced in place with WebP without a second copy or source download',async()=>{
  await env.DB.prepare('UPDATE player_photo_control SET daily_writes=0').run();
  await photos.discoverPhotos(env.DB,25,[239086]);
  await env.PHOTO_STORE.put('players/25/239086',fixture,{contentType:'image/png',revision:'e'.repeat(64),bytes:fixture.length});
  await env.DB.prepare("UPDATE player_photo SET status='ready',content_type='image/png',byte_size=? WHERE player_id=239086").bind(fixture.length).run();
  await photos.processPhotoJobs(env,1,async()=>{throw new Error('Existing PNG must not be re-downloaded');},now);
  const row=await env.DB.prepare('SELECT * FROM player_photo WHERE player_id=239086').first();
  const stored=await env.PHOTO_STORE.get('players/25/239086');
  assert.equal(row.status,'ready');assert.equal(row.content_type,'image/webp');
  assert.equal(stored.metadata.contentType,'image/webp');
  assert.ok(row.byte_size<fixture.length/2);
  assert.equal(Buffer.from(stored.value).subarray(8,12).toString(),'WEBP');
});

test('encoder failures never store a PNG or discard an existing photo',async()=>{
  await env.DB.prepare("UPDATE player_photo SET next_attempt=? WHERE status<>'ready'").bind(now+1000).run();
  await photos.discoverPhotos(env.DB,25,[239087,239088]);
  const bad={...env,PHOTO_ENCODER:async()=>fixture};
  await photos.processPhotoJobs(bad,1,async()=>new Response(fixture,{headers:{'Content-Type':'image/png'}}),now);
  assert.equal((await env.PHOTO_STORE.get('players/25/239087')).value,null);
  assert.match((await env.DB.prepare('SELECT last_error FROM player_photo WHERE player_id=239087').first()).last_error,/WebP/);
  await env.PHOTO_STORE.put('players/25/239088',fixture,{contentType:'image/png',revision:'f'.repeat(64),bytes:fixture.length});
  await env.DB.prepare("UPDATE player_photo SET status='ready',content_type='image/png' WHERE player_id=239088").run();
  await photos.processPhotoJobs({...env,PHOTO_ENCODER:async()=>{throw new Error('encoder failure');}},1,async()=>{throw new Error('Source should not be fetched');},now);
  const row=await env.DB.prepare('SELECT status,content_type,last_error FROM player_photo WHERE player_id=239088').first();
  assert.deepEqual(row,{status:'ready',content_type:'image/png',last_error:'encoder failure'});
  assert.deepEqual(new Uint8Array((await env.PHOTO_STORE.get('players/25/239088')).value),new Uint8Array(fixture));
});

test('replacing PNG with smaller WebP is allowed at the storage budget boundary',async()=>{
  await photos.discoverPhotos(env.DB,25,[239089]);
  await env.PHOTO_STORE.put('players/25/239089',fixture,{contentType:'image/png',revision:'a'.repeat(64),bytes:fixture.length});
  await env.DB.prepare("UPDATE player_photo SET status='ready',content_type='image/png',byte_size=? WHERE player_id=239089").bind(fixture.length).run();
  const used=(await env.DB.prepare("SELECT sum(byte_size) AS n FROM player_photo WHERE status='ready'").first()).n;
  await env.DB.prepare('UPDATE player_photo SET byte_size=? WHERE player_id=1000001').bind(50*1024*1024*1024-used).run();
  await photos.processPhotoJobs(env,1,async()=>{throw new Error('No source fetch needed');},now);
  assert.equal((await env.DB.prepare('SELECT content_type FROM player_photo WHERE player_id=239089').first()).content_type,'image/webp');
});
