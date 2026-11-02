import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { build } = createRequire(import.meta.resolve('vite'))('esbuild');
let catalog = {};
before(async()=>{
  try {
    const bundle=await build({entryPoints:['src/common/photo-catalog.ts'],bundle:true,write:false,platform:'node',format:'cjs',logLevel:'silent'});
    const module={exports:{}};
    new Function('require','module','exports',bundle.outputFiles[0].text)(require,module,module.exports);
    catalog=module.exports;
  } catch { /* Missing production feature is asserted below. */ }
});
test('newly acquired photos update the same-session URL without losing pilot fallback',()=>{
  assert.equal(typeof catalog.updatePhotoCatalog,'function');
  const hash='a'.repeat(64);
  assert.equal(catalog.playerPhotoUrl(25,263063),'/player-photos/25/263063.webp');
  assert.equal(catalog.playerPhotoUrl(25,231747),'');
  let updates=0;
  const stop=catalog.subscribePhotos(()=>updates++);
  catalog.updatePhotoCatalog(25,[{playerID:231747,revision:hash}]);
  assert.equal(catalog.playerPhotoUrl(25,231747),'/api/v1/player/photo/25/231747?v='+hash);
  assert.equal(catalog.playerPhotoUrl(26,231747),'');
  assert.equal(catalog.playerPhotoUrl(25,263063),'/player-photos/25/263063.webp');
  assert.equal(updates,1);
  catalog.updatePhotoCatalog(25,[{playerID:231747,revision:hash}]);assert.equal(updates,1);
  stop();
});
test('malformed catalog responses cannot inject external URLs or erase valid photos',()=>{
  assert.equal(typeof catalog.updatePhotoCatalog,'function');
  const before=catalog.playerPhotoUrl(25,231747);
  for(const entries of [null,{},[{playerID:-1,revision:'a'.repeat(64)}],[{playerID:231747,revision:'https://evil.test/x'}]]) {
    catalog.updatePhotoCatalog(25,entries);
    assert.equal(catalog.playerPhotoUrl(25,231747),before);
  }
  catalog.updatePhotoCatalog(99,[{playerID:231747,revision:'b'.repeat(64)}]);
  assert.equal(catalog.playerPhotoUrl(99,231747),'');
});

test('temporary dynamic-photo failures retain an existing photo and can retry the same revision',()=>{
  assert.equal(typeof catalog.photoImageSource,'function');
  catalog.updatePhotoCatalog(25,[{playerID:158023,revision:'c'.repeat(64)}]);
  const remote='/api/v1/player/photo/25/158023?v='+'c'.repeat(64);
  const fallback='/player-photos/25/158023.webp';
  assert.equal(catalog.pilotPhotoUrl(25,158023),fallback);
  assert.equal(catalog.photoImageSource(remote,fallback,'silhouette.svg',[remote]),fallback);
  assert.equal(catalog.photoImageSource(remote,fallback,'silhouette.svg',[remote,fallback]),'silhouette.svg');
  assert.equal(catalog.photoImageSource(remote,fallback,'silhouette.svg',[]),remote);
});
