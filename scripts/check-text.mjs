import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { patternHits } from './safety-patterns.mjs';

const published = ['src', 'index.html', 'public', 'README.md', 'docs', 'design-history'];
const paths = execFileSync('git', [
  'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...published,
], { encoding: 'utf8' }).split('\0').filter(Boolean);

let count = 0;
for (const path of paths) {
  if (!existsSync(path) || !lstatSync(path).isFile()) continue;
  const bytes = readFileSync(path);
  if (bytes.includes(0)) continue;
  const lines = bytes.toString('utf8').split('\n');
  for (const [i, line] of lines.entries()) {
    for (const kind of patternHits(line)) {
      console.log('%s:%d: %s', path, i + 1, kind);
      count++;
    }
  }
}
console.log('check-text: %d finding(s)', count);
