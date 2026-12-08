import assert from 'node:assert/strict';import {test} from 'node:test';import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createRequire} from 'node:module';
const req=createRequire(new URL('../../website/package.json',import.meta.url));const sharp=createRequire(req.resolve('next/package.json'))('sharp');
let helper={};try{helper=await import('../scripts/photo-preload-client.mjs');}catch{}
test('interrupted cache files are rejected and a valid atomic WebP cache can be resumed',async()=>{
 assert.equal(typeof helper.readCachedWebp,'function');const root=await mkdtemp(join(tmpdir(),'preload-cache-'));try{
 const file=join(root,'photo.webp');const valid=await readFile('../frontend/public/player-photos/25/158023.webp');
 await writeFile(file,valid.subarray(0,40));assert.equal(await helper.readCachedWebp(file,sharp),null);
 await helper.writeCachedWebp(file,valid);assert.deepEqual(await helper.readCachedWebp(file,sharp),valid);
 }finally{await rm(root,{recursive:true});}
});
test('XML access denial for the whole source trips the circuit instead of marking a roster missing',async()=>{
 assert.equal(typeof helper.portraitSourceHealth,'function');let calls=0;const denied=helper.portraitSourceHealth(async()=>{calls++;return new Response('AccessDenied',{status:403,headers:{'Content-Type':'application/xml'}});});
 await assert.rejects(denied,/access blocked/);assert.equal(calls,3);
 calls=0;const healthy=helper.portraitSourceHealth(async()=>{calls++;return new Response(new Uint8Array([137,80,78,71]),{headers:{'Content-Type':'image/png'}});});
 await Promise.all([healthy(),healthy(),healthy()]);assert.equal(calls,1);await healthy();assert.equal(calls,1);
});
