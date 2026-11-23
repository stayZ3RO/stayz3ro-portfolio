import { isIPv4 } from 'node:net';

// Allow the CGNAT network address used in range documentation.
const cgnatNetworkAddress = '100.64.0.0';

export function patternHits(text) {
  const hits = [];
  for (const [token] of text.matchAll(/(?<![\w.])\d{1,3}(?:\\?\.\d{1,3}){3}(?!\w|\\?\.\d)/g)) {
    const value = token.replaceAll('\\.', '.');
    if (!isIPv4(value) || value === cgnatNetworkAddress) continue;
    const [a, b] = value.split('.').map(Number);
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)) {
      hits.push('private address');
    }
  }
  for (const [kind, pattern] of [
    ['MAC address', /\b(?:[a-f\d]{2}[:-]){5}[a-f\d]{2}\b/gi],
    ['tailnet name', /\b[a-z\d-]+\.ts\.net\b|\btail[a-f\d]{6}\b/gi],
    ['serial number', /\b(?:s\/n|serial(?: no\.?| number)?)\s*[:#]\s*[a-z\d-]{5,}/gi],
  ]) {
    for (const match of text.matchAll(pattern)) hits.push(kind);
  }
  return hits;
}
