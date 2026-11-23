import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = process.env.BUILDMETA_OUT || join(root, 'src', 'site', 'buildmeta.json');

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

try {
  execFileSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd: root, stdio: 'ignore' });
} catch {
  // Source archives can build without Git metadata.
  process.exit(0);
}

const now = new Date();
const buildDate = `${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
writeFileSync(out, JSON.stringify({ buildDate }, null, 2) + '\n');
