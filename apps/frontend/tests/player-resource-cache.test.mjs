import assert from 'node:assert/strict';
import test from 'node:test';
import { createPlayerResourceCache } from '../src/hooks/player-resource-cache.ts';

test('fresh and in-flight player reads share the same request', async () => {
  const cache = createPlayerResourceCache(() => {});
  let requests = 0;
  const loader = async () => [++requests];
  const first = cache.load('session-a:25:1:players', loader);
  assert.equal(cache.load('session-a:25:1:players', loader), first);
  await first;
  await cache.load('session-a:25:1:players', loader);
  assert.deepEqual(cache.get('session-a:25:1:players').data, [1]);
  await cache.load('session-a:25:2:players', loader);
  assert.deepEqual(cache.get('session-a:25:2:players').data, [2]);
});

test('snapshot refresh retains existing data and discards the previous in-flight response', async () => {
  const cache = createPlayerResourceCache(() => {});
  const key = 'players';
  await cache.load(key, async () => ['cached']);
  let finishOld;
  const old = cache.load(key, () => new Promise((resolve) => {
    finishOld = resolve;
  }), true);
  await Promise.resolve();

  cache.invalidate();
  assert.deepEqual(cache.get(key).data, ['cached']);
  await cache.load(key, async () => ['updated']);
  finishOld(['old']);
  await old;
  assert.deepEqual(cache.get(key).data, ['updated']);
});

test('a failed background refresh preserves data and session clearing rejects late results', async () => {
  const cache = createPlayerResourceCache(() => {});
  const key = 'players';
  await cache.load(key, async () => ['cached']);
  await cache.load(key, async () => { throw new Error('Offline'); }, true);
  assert.deepEqual(cache.get(key).data, ['cached']);

  let finish;
  const pending = cache.load(key, () => new Promise((resolve) => {
    finish = resolve;
  }));
  await Promise.resolve();
  cache.clear();
  finish(['late']);
  await pending;
  assert.equal(cache.get(key), undefined);
});
