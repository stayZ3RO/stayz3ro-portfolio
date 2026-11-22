import assert from 'node:assert/strict';
import test from 'node:test';
import { patternHits } from '../safety-patterns.mjs';

test('documentation ranges, public resolver examples and versions pass', () => {
  for (const value of ['192.0.2.1', '198.51.100.2', '203.0.113.3', '100.100.100.100', '100.64.0.0', 'v10.1.2.3', '10.256.2.3']) {
    assert.deepEqual(patternHits(value), []);
  }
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
