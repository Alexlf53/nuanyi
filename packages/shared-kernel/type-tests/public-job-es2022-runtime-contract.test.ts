import assert from 'node:assert/strict';

import { normalizeCompanySize } from '../src/enums/public-job';

assert.equal(normalizeCompanySize(' 100 - 499 人 '), '100-500人');
assert.equal(normalizeCompanySize('500 - 999人'), '500人-1000人');
assert.equal(normalizeCompanySize('1000人以上'), '1000人以上');
assert.equal(normalizeCompanySize('未知规模'), undefined);

console.log('public job ES2022 company size contract passed');
