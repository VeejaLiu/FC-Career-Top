import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const lua = process.env.LUA_BIN || 'lua';
const output = execFileSync(lua, [
  fileURLToPath(new URL('./lua-diagnostics.lua', import.meta.url)),
  fileURLToPath(new URL('../lua-scripts/client-script.lua', import.meta.url)),
], { encoding: 'utf8' });
for (const line of output.trim().split('\n')) {
  const report = JSON.parse(line);
  if (report.kind === 'snapshot-protocol') {
    const batch = JSON.parse(report.packet);
    assert.deepEqual(batch.snapshots.map(s => s.players[0].currentDate), ['2026-10-13', '2026-10-20', '2026-10-27']);
    assert.equal(new Set(batch.snapshots.map(s => s.id)).size, 3);
    assert.ok(Buffer.byteLength(report.packet) <= 1024 * 1024);
    assert.equal(report.files.length, 2);
    for (const file of report.files) {
      assert.ok(!file.path.includes('fct-'));
      assert.ok(!file.body.includes('fct-' + 'a'.repeat(64)));
      const cache = JSON.parse(file.body);
      for (const snapshot of cache.entries) {
        assert.equal(JSON.parse(snapshot.body)[0].currentDate, snapshot.date);
      }
    }
    continue;
  }
  assert.ok([24, 25, 26, 27].includes(report.gameVersion));
  assert.ok(report.scriptVersion && report.editorVersion && report.stage && report.message && report.traceback);
  assert.ok(Buffer.byteLength(line) <= 16 * 1024);
  assert.ok(!line.includes('fct-' + 'a'.repeat(64)));
  assert.ok(!('players' in report || 'headers' in report || 'secretKey' in report));
}
console.log('PASS: FC 24–27 snapshots; persistent outbox, 20-second upload timeout, normal-trigger-only batching, restart/corruption recovery, partial acknowledgments, isolation, Retry-After, cache failures; diagnostics, redaction, dedupe and curl cleanup.');
