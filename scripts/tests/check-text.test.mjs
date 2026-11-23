import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from 'node:assert/strict';
import test from 'node:test';
import { patternHits } from '../safety-patterns.mjs';

test('documentation ranges, the CGNAT network address and versions pass', () => {
  for (const value of ['192.0.2.1', '198.51.100.2', '203.0.113.3', '100.64.0.0', 'v10.1.2.3', '10.256.2.3']) {
    assert.deepEqual(patternHits(value), []);
  }
});

test('classifies escaped IPv4 separators without matching version prefixes', () => {
  const octets = [10, 0, 0, 1];
  assert.deepEqual(patternHits(octets.join('\\.')), ['private address']);
  assert.deepEqual(patternHits(octets.slice(0, 2).join('.') + '\\.' + octets.slice(2).join('.')), ['private address']);
  assert.deepEqual(patternHits([...octets, 5].join('\\.')), []);
});

test('reports the CGNAT resolver host', () => {
  assert.deepEqual(patternHits(Array(4).fill(100).join('.')), ['private address']);
});

test('private ranges and device identifiers report kinds without values', () => {
  for (const octets of [[10, 0, 0, 1], [172, 31, 1, 1], [192, 168, 0, 1], [100, 127, 0, 1]]) {
    assert.deepEqual(patternHits(octets.join('.')), ['private address']);
  }
  assert.deepEqual(patternHits('fixture.' + 'ts.net'), ['tailnet name']);
  assert.deepEqual(patternHits('tail' + 'abcdef'), ['tailnet name']);
  assert.deepEqual(patternHits(['02', '01', '02', '03', '04', '05'].join(':')), ['MAC address']);
  assert.deepEqual(patternHits('serial number: EXAMPLE'), ['serial number']);
});

test('CLI scans published files and keeps optional local names out of logs', t => {
  const dir = mkdtempSync(join(tmpdir(), 'portfolio-text-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const name = 'fictional.project';
  const list = join(dir, 'names.txt');
  writeFileSync(list, name + '\n');
  writeFileSync(join(dir, 'index.html'), ['sample', name.toUpperCase(), 'fictionalXproject', name + '-other'].join('\n'));
  const run = value => spawnSync(process.execPath, [fileURLToPath(new URL('../check-text.mjs', import.meta.url))], {
    cwd: dir, encoding: 'utf8', env: { ...process.env, PORTFOLIO_PRIVATE_NAMES: value },
  });
  assert.equal(run('').stdout, 'check-text: 0 finding(s)\n');
  const result = run(list);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, 'index.html:2: private name\ncheck-text: 1 finding(s)\n');
  assert.equal(result.stderr, '');
  assert.equal(run(list + '.missing').status, 2);
});
