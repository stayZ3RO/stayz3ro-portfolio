import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';

const inline = new Set();
const pages = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html'));
if (!pages.length) throw new Error('No built HTML pages found');

function visit(node) {
  if (node.tagName === 'script') {
    const attrs = new Map(node.attrs.map(({ name, value }) => [name, value]));
    const type = (attrs.get('type') ?? '').trim().toLowerCase();
    if (attrs.has('src')) return;
    if (type && !['module', 'importmap', 'speculationrules'].includes(type)
        && !/^(?:application|text)\/(?:x-)?(?:java|ecma)script(?:\s*;|$)/.test(type)) return;
    const source = node.childNodes.map(child => child.value).join('');
    if (source) inline.add("'sha256-" + createHash('sha256').update(source).digest('base64') + "'");
  }
  for (const child of node.childNodes ?? []) visit(child);
}

for (const page of pages) visit(parse(readFileSync(join('dist', page), 'utf8')));

const headers = readFileSync('public/_headers', 'utf8');
const policy = headers.match(/^\s*Content-Security-Policy(?:-Report-Only)?:[ \t]*(.+)$/im)?.[1];
const directive = policy?.split(';').map(value => value.trim()).find(value => /^script-src\s/i.test(value));
if (!directive) throw new Error('Missing script-src in public/_headers');
const allowed = new Set(directive.match(/'sha256-[^']+'/g));
const missing = [...inline].filter(hash => !allowed.has(hash)).sort();
const unused = [...allowed].filter(hash => !inline.has(hash)).sort();
for (const hash of missing) console.log('missing', hash);
for (const hash of unused) console.log('unused', hash);
console.log(`check-csp: ${inline.size} inline script(s), ${missing.length} missing, ${unused.length} unused`);
if (missing.length || unused.length) process.exitCode = 1;
