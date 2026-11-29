import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const { build } = createRequire(import.meta.resolve('vite'))('esbuild');
let getAvatarUrl;
let version = 25;

before(async () => {
  // Isolate the browser setting reader; exercise the real URL resolver and catalog.
  const bundle = await build({
    entryPoints: ['src/common/player-helper.ts'],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    plugins: [{
      name: 'browser-game-version',
      setup(build) {
        build.onResolve({ filter: /^\.\/common\.ts$/ }, () => ({ path: 'settings', namespace: 'avatar-test' }));
        build.onLoad({ filter: /.*/, namespace: 'avatar-test' }, () => ({
          contents: 'export const getDefaultGameVersionFromLocalStorage = () => globalThis.__avatarGameVersion();',
        }));
      },
    }],
  });
  const module = { exports: {} };
  globalThis.__avatarGameVersion = () => version;
  new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, module, module.exports);
  ({ getAvatarUrl } = module.exports);
});

test('current real-player photos load from our shared origin', () => {
  version = 25;
  assert.equal(getAvatarUrl(158023), '/player-photos/25/158023.webp');
  assert.equal(getAvatarUrl(203376), '/player-photos/25/203376.webp');
});

test('missing and generated players have no remote or empty-image request', () => {
  version = 25;
  for (const id of [460005, 462346, 999999, 0, -1, 1.5, NaN, null, undefined])
    assert.equal(getAvatarUrl(id), '');
});

test('switching game version never borrows a different year photo', () => {
  for (const selected of [24, 26, 27, 99, undefined]) {
    version = selected;
    assert.equal(getAvatarUrl(158023), '');
  }
  version = 25;
  assert.equal(getAvatarUrl(158023), '/player-photos/25/158023.webp');
});

test('five-digit player IDs resolve without splitting or losing digits', () => {
  version = 25;
  assert.equal(getAvatarUrl(70297), '/player-photos/25/70297.webp');
  assert.equal(getAvatarUrl(20801), '');
});

test('live player-change notifications display photos only for eligible sessions', async () => {
  const contents = await readFile('src/components/WebsocketNotification.tsx', 'utf8');
  const bundle = await build({
    stdin: {
      contents: contents + '\nexport { overratingChangeNotification, skillMoveChangeNotification, weakFootChangeNotification };\nexport { setPlayerPhotoAccess } from "../common/photo-catalog";',
      resolveDir: process.cwd() + '/src/components',
      loader: 'tsx',
    },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    jsx: 'automatic',
    loader: { '.svg': 'dataurl' },
    plugins: [{
      name: 'notification-boundaries',
      setup(build) {
        build.onResolve({ filter: /\/common(?:\.ts)?$/ }, () => ({ path: 'settings', namespace: 'notification-test' }));
        build.onResolve({ filter: /^@douyinfe\/semi-ui$/ }, () => ({ path: 'toasts', namespace: 'notification-test' }));
        build.onLoad({ filter: /.*/, namespace: 'notification-test' }, ({ path }) => ({
          contents: path === 'settings'
            ? 'export const getDefaultGameVersionFromLocalStorage=()=>globalThis.__avatarGameVersion(); export const getDefaultGameVersion=async()=>globalThis.__avatarGameVersion(); export const getToken=()=>null; export const removeToken=()=>{};'
            : 'export const LocaleConsumer=()=>null; export const Notification={open:options=>globalThis.__avatarNotification(options.content)};',
        }));
      },
    }],
  });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, module, module.exports);
  let content;
  globalThis.__avatarNotification = value => { content = value; };
  const labels = { Overall: 'Media', Potential: 'Potencial', SkillMove: 'Filigranas', WeakFoot: 'Pierna mala' };
  const callbacks = [
    [module.exports.overratingChangeNotification, [labels.Overall, labels.Potential]],
    [module.exports.skillMoveChangeNotification, [labels.SkillMove]],
    [module.exports.weakFootChangeNotification, [labels.WeakFoot]],
  ];
  const priorStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => 'notification-test-session' };
  try {
    module.exports.setPlayerPhotoAccess('notification-test-session', true);
    for (const [notify, expectedLabels] of callbacks) {
      for (const selected of [25, 26]) {
        version = selected;
        for (const id of [158023, 460005]) {
          notify({ playerID: id, playerName: 'Player', oldOverallrating: 70, overallrating: 71, oldPotential: 80, potential: 81, oldSkillMoves: 2, skillMoves: 3, oldWeakFootAbilityTypeCode: 2, weakFootAbilityTypeCode: 3 }, labels);
          const html = renderToStaticMarkup(content);
          for (const label of expectedLabels) assert.ok(html.includes(label));
          if (selected === 25 && id === 158023) assert.match(html, /src="\/player-photos\/25\/158023\.webp"/);
          else assert.match(html, /src="data:image\/svg\+xml/);
          assert.doesNotMatch(html, /src=""|https:\/\/cdn\.sofifa/);
        }
      }
    }
    module.exports.setPlayerPhotoAccess('notification-test-session', false);
    version = 25;
    module.exports.overratingChangeNotification(
      { playerID: 158023, playerName: 'Player', oldOverallrating: 70, overallrating: 71, oldPotential: 80, potential: 81 },
      labels,
    );
    assert.match(renderToStaticMarkup(content), /src="data:image\/svg\+xml/);
  } finally {
    if (priorStorage) globalThis.localStorage = priorStorage;
    else delete globalThis.localStorage;
    delete globalThis.__avatarNotification;
  }
});
