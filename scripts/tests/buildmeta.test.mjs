import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('generates the footer date at the selected path', t => {
  const root = mkdtempSync(join(tmpdir(), 'buildmeta-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  mkdirSync(join(root, 'src/site'), { recursive: true });
  const script = join(root, 'scripts/gen-meta.mjs');
  copyFileSync(new URL('../gen-meta.mjs', import.meta.url), script);
  const output = join(root, 'metadata.json');
  const env = {
    ...process.env, BUILDMETA_OUT: output, TZ: 'America/New_York',
    GIT_AUTHOR_DATE: '2025-05-30T12:00:00Z', GIT_COMMITTER_DATE: '2025-06-01T00:15:00Z',
  };
  execFileSync('git', ['init', '-q'], { cwd: root });
  execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.org',
    '-c', 'commit.gpgSign=false', 'commit', '-q', '--allow-empty', '-m', 'Fixture'], { cwd: root, env });
  execFileSync(process.execPath, [script], { cwd: root, env });
  const meta = JSON.parse(readFileSync(output, 'utf8'));
  assert.deepEqual(Object.keys(meta), ['buildDate']);
  assert.match(meta.buildDate, /^[a-z]{3} \d{1,2}, \d{4}$/);
});
