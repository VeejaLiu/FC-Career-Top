import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import axios from 'axios';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { build } = createRequire(import.meta.resolve('vite'))('esbuild');
let NotificationApis;
const originalAdapter = axios.defaults.adapter;
const originalStorage = globalThis.localStorage;
before(async () => {
  globalThis.localStorage = {
    getItem: (key) => (key === 'fcd-game-version' ? '24' : null),
  };
  // Exercise the real service with an Axios transport adapter. Browser toast
  // rendering is excluded; an unexpected toast fails this transport test.
  const bundle = await build({
    entryPoints: ['src/service/NotificationApis.ts'],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    plugins: [
      {
        name: 'exclude-browser-toast-rendering',
        setup(build) {
          build.onResolve({ filter: /^@douyinfe\/semi-ui$/ }, () => ({
            path: 'semi',
            namespace: 'transport-test',
          }));
          build.onLoad({ filter: /.*/, namespace: 'transport-test' }, () => ({
            contents:
              'const unexpected = () => { throw new Error("Unexpected toast"); }; export const Toast={error:unexpected}; export const Notification={error:unexpected};',
            loader: 'js',
          }));
        },
      },
    ],
  });
  const serviceModule = { exports: {} };
  new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(
    (id) => (id === 'axios' ? axios : require(id)),
    serviceModule,
    serviceModule.exports,
  );
  ({ NotificationApis } = serviceModule.exports);
});
after(() => {
  axios.defaults.adapter = originalAdapter;
  globalThis.localStorage = originalStorage;
});

for (const kind of ['network', 'server']) {
  test(`${kind} failures reach the notification UI for loading and marking read`, async () => {
    const failure = new axios.AxiosError(
      'Unavailable',
      kind === 'network' ? 'ERR_NETWORK' : 'ERR_BAD_RESPONSE',
    );
    if (kind === 'server') failure.response = { status: 503 };
    axios.defaults.adapter = async () => {
      throw failure;
    };
    for (const operation of [
      () => NotificationApis.getAllNotifications({ page: 1, limit: 10 }),
      () => NotificationApis.markAsRead(42),
      () => NotificationApis.markAllAsRead(),
    ])
      await assert.rejects(operation, (error) => error === failure);
  });
}
test('an empty successful inbox stays distinct from a failed request', async () => {
  axios.defaults.adapter = async (config) => ({
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
    data: { total: 0, items: [] },
  });
  assert.deepEqual(
    await NotificationApis.getAllNotifications({ page: 1, limit: 10 }),
    { total: 0, items: [] },
  );
});
