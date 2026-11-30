import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = process.env.BUILDMETA_OUT || join(root, 'src', 'site', 'buildmeta.json');

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

let timestamp;
try {
  timestamp = execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: root, encoding: 'utf8' }).trim();
} catch {
  // Source archives can build without Git metadata.
  process.exit(0);
}

const date = new Date(Number(timestamp) * 1000);
const buildDate = `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
writeFileSync(out, JSON.stringify({ buildDate }, null, 2) + '\n');
