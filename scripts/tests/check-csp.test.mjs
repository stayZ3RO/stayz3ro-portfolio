import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const checker = fileURLToPath(new URL('../check-csp.mjs', import.meta.url));
const source = 'window.fixture = true;';
const hash = "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";
const extra = "'sha256-" + createHash('sha256').update('unused fixture').digest('base64') + "'";

for (const [name, allowed, status, counts] of [
  ['matching hashes', hash, 0, '0 missing, 0 unused'],
  ['missing hash', '', 1, '1 missing, 0 unused'],
  ['unused hash', `${hash} ${extra}`, 1, '0 missing, 1 unused'],
]) {
  test(name, () => {
    const root = mkdtempSync(join(tmpdir(), 'check-csp-test-'));
    try {
      mkdirSync(join(root, 'dist'));
      mkdirSync(join(root, 'public'));
      writeFileSync(join(root, 'dist/index.html'), `<script>${source}</script>`);
      writeFileSync(join(root, 'public/_headers'),
        `/*\n  Content-Security-Policy-Report-Only: script-src 'self' ${allowed};\n`);
      const result = spawnSync(process.execPath, [checker], { cwd: root, encoding: 'utf8' });
      assert.equal(result.status, status, result.stdout + result.stderr);
      assert.ok(result.stdout.includes(counts), result.stdout);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}
