import assert from 'node:assert/strict';
import {before,after,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {Miniflare,convertV4MiniflareOptions}=createRequire(require.resolve('wrangler'))('miniflare');
let module={},mf,env;let puts=0;
const bytes=new Uint8Array(await readFile('../frontend/public/player-photos/25/158023.webp'));
before(async()=>{
 try{module=await import('../src/worker/photo-preload.ts');}catch{}
 mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:'export default {fetch(){return new Response("ok")}}',compatibilityDate:'2026-10-09',d1Databases:['DB']}));
 env={DB:await mf.getD1Database('DB'),PHOTO_STORE:{put:async()=>{puts++;}}};
 const sql=(await readFile('db/d1-migrations/0014_player_photos.sql','utf8')).replace(/^--.*$/gm,'').split(';').map(x=>x.replaceAll('\n',' ').trim()).filter(Boolean).join(';\n')+';';await env.DB.exec(sql);
});
after(async()=>{await mf?.dispose();});
test('trusted preload persists only bounded FC27 WebP, records missing photos and is idempotent',async()=>{
 assert.equal(typeof module.preloadFc27Photos,'function');
 const result=await module.preloadFc27Photos(env,[{id:158023,bytes},{id:999999,unavailable:'Official portrait unavailable HTTP403'}]);
 assert.equal(result.busy,false);assert.equal(puts,1);
 const rows=(await env.DB.prepare('SELECT game_version,player_id,status,content_type,byte_size FROM player_photo ORDER BY player_id').all()).results;
 assert.deepEqual(rows,[{game_version:27,player_id:158023,status:'ready',content_type:'image/webp',byte_size:bytes.length},{game_version:27,player_id:999999,status:'missing',content_type:null,byte_size:0}]);
 await module.preloadFc27Photos(env,[{id:158023,bytes}]);assert.equal(puts,1);
 await assert.rejects(()=>module.preloadFc27Photos(env,[{id:-1,bytes}]));
 await assert.rejects(()=>module.preloadFc27Photos(env,[{id:1,bytes:new Uint8Array([137,80,78,71])}]));
 await assert.rejects(()=>module.preloadFc27Photos(env,Array.from({length:33},(_,i)=>({id:i+1,bytes}))));
 await assert.rejects(()=>module.preloadFc27Photos(env,[{id:1,bytes},{id:1,bytes}]));
 assert.equal(puts,1);
});
test('storage errors leave no ready metadata and an active regular importer lease returns busy',async()=>{
 assert.equal(typeof module.preloadFc27Photos,'function');
 const result=await module.preloadFc27Photos({...env,PHOTO_STORE:{put:async()=>{throw new Error('storage offline');}}},[{id:231747,bytes}]);
 assert.equal(result.results[0].success,false);assert.equal(await env.DB.prepare('SELECT status FROM player_photo WHERE player_id=231747').first(),null);
 await env.DB.prepare('UPDATE player_photo_control SET lease_until=?').bind(Math.floor(Date.now()/1000)+300).run();
 assert.equal((await module.preloadFc27Photos(env,[{id:231747,bytes}])).busy,true);
});

test('scheduled job discovery does not scan thousands of ready WebP photos',async()=>{
 const {selectDuePhotoJobs}=await import('../src/worker/player-photos.ts');
 await env.DB.prepare("WITH RECURSIVE ids(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM ids WHERE n<5000) INSERT INTO player_photo(game_version,player_id,status,content_type) SELECT 27,1000000+n,'ready','image/webp' FROM ids").run();
 await env.DB.exec((await readFile('db/d1-migrations/0017_photo_due_queue.sql','utf8')).replace(/^--.*$/gm,'').replaceAll('\n',' '));
 const after=await selectDuePhotoJobs(env.DB,6,0);
 assert.equal(after.results.length,0);assert.ok(after.meta.rows_read<100,`Scanned ${after.meta.rows_read} ready photos`);
});

test('due-job lookup skips old 403s and reads a bounded number of rows under backlog', async () => {
 const {selectDuePhotoJobs} = await import('../src/worker/player-photos.ts');
 await env.DB.prepare(`WITH RECURSIVE ids(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM ids WHERE n<5000)
   INSERT INTO player_photo(game_version,player_id,status,next_attempt,last_error)
   SELECT 27,2000000+n,'retry',10,NULL FROM ids`).run();
 await env.DB.prepare(`INSERT INTO player_photo(game_version,player_id,status,next_attempt,lease_until,last_error,content_type)
   VALUES (27,41,'missing',1,0,'Official portrait unavailable HTTP403',NULL),
          (27,42,'retry',1,0,'Photo source HTTP 403',NULL),
          (27,43,'processing',0,2,NULL,NULL),
          (27,44,'processing',0,20,NULL,NULL),
          (27,45,'ready',1,0,NULL,'image/png'),
          (27,46,'missing',3,0,'Photo source HTTP 404',NULL)`).run();
 const result = await selectDuePhotoJobs(env.DB,6,10);
 assert.deepEqual(result.results.map(row => row.player_id), [45,43,46,2000001,2000002,2000003]);
 assert.ok(result.meta.rows_read < 30, `Read ${result.meta.rows_read} rows to claim 6 jobs`);
});
