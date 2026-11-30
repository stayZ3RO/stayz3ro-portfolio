import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { patternHits } from './safety-patterns.mjs';

const published = ['src', 'index.html', 'public', 'README.md', 'docs', 'design-history'];
const paths = execFileSync('git', [
  'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...published,
], { encoding: 'utf8' }).split('\0').filter(Boolean);

// PORTFOLIO_PRIVATE_NAMES points to a local text file with one repository name per line.
let names;
if (process.env.PORTFOLIO_PRIVATE_NAMES) {
  let list;
  try {
    list = readFileSync(process.env.PORTFOLIO_PRIVATE_NAMES, 'utf8');
  } catch {
    console.error('check-text: cannot read the private name list');
    process.exit(2);
  }
  const entries = list.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const escaped = entries.map(name => name.replace(/[^\w-]/g, '\\$&'));
  if (escaped.length) {
    names = new RegExp('(?<![a-z0-9_-])(?:' + escaped.join('|') + ')(?![a-z0-9_-])', 'gi');
  }
}

let count = 0;
for (const path of paths) {
  if (!existsSync(path) || !lstatSync(path).isFile()) continue;
  const bytes = readFileSync(path);
  if (bytes.includes(0)) continue;
  const lines = bytes.toString('utf8').split('\n');
  for (const [i, line] of lines.entries()) {
    const hits = patternHits(line);
    if (names) {
      for (const match of line.matchAll(names)) hits.push('private name');
    }
    for (const kind of hits) {
      console.log('%s:%d: %s', path, i + 1, kind);
      count++;
    }
  }
}
console.log('check-text: %d finding(s)', count);
if (count) process.exitCode = 1;
