import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createCosPhotoStore, cosAuthorization } from '../src/worker/cos-photos.ts';

test('COS signing matches the official Node SDK golden fixture', async()=>{
  const url=new URL('https://testbucket-1250000000.cos.ap-hongkong.myqcloud.com/fc-career-top/player-photos/players/25/158023');
  const headers=new Headers({'Content-Type':'image/png','x-cos-meta-sha256':'a'.repeat(64)});
  const result=await cosAuthorization('PUT',url,headers,'test-id','test-key',1700000000);
  assert.equal(result,'q-sign-algorithm=sha1&q-ak=test-id&q-sign-time=1699999970;1700000300&q-key-time=1699999970;1700000300&q-header-list=content-type;host;x-cos-meta-sha256&q-url-param-list=&q-signature=a358a4f815b3eee97588852f235a7182be6521d8');
});

test('COS adapter signs only the project namespace, preserves metadata and rejects unsafe keys', async()=>{
  const config={COS_PHOTO_BUCKET:'testbucket-1250000000',COS_PHOTO_REGION:'ap-hongkong',COS_PHOTO_SECRET_ID:'test-id',COS_PHOTO_SECRET_KEY:'test-key'};
  const bytes=new Uint8Array(await readFile('../frontend/public/player-photos/25/158023.webp'));const revision='b'.repeat(64);let calls=0;
  const store=createCosPhotoStore(config,async(url,options)=>{
    calls++;
    assert.equal(String(url),'https://testbucket-1250000000.cos.ap-hongkong.myqcloud.com/fc-career-top/player-photos/players/25/158023');
    assert.equal(options.redirect,'manual');assert.match(options.headers.get('Authorization'),/^q-sign-algorithm=sha1&q-ak=test-id/);
    assert.equal(new URL(url).search,'');
    if(options.method==='PUT'){
      assert.deepEqual(options.body,bytes);assert.equal(options.headers.get('x-cos-meta-sha256'),revision);
      return new Response(null,{status:200});
    }
    return new Response(bytes,{headers:{'Content-Type':'image/webp','Content-Length':String(bytes.length),'x-cos-meta-sha256':revision}});
  });
  await store.put('players/25/158023',bytes,{contentType:'image/webp',revision,bytes:bytes.length});
  assert.deepEqual(await store.get('players/25/158023'),{value:bytes.buffer,metadata:{contentType:'image/webp',revision,bytes:bytes.length}});
  await assert.rejects(()=>store.put('players/25/158023',new Uint8Array([1,2,3]),{contentType:'image/png',revision,bytes:3}));
  for(const key of ['../other-project','players/99/158023','/players/25/158023','players/25/158023?x=1']) await assert.rejects(()=>store.get(key));
  assert.equal(calls,2);
  assert.equal(createCosPhotoStore({}),undefined);
});
