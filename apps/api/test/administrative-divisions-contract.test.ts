import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { flattenAdministrativeDivisions } from '../src/modules/foundation/dictionaries/administrative-divisions';

const workspaceRoot = join(import.meta.dirname, '../../..');
const sourcePath = join(
  workspaceRoot,
  'apps/api/src/modules/foundation/dictionaries/data/administrative-divisions.pca-code.json',
);
const source = JSON.parse(readFileSync(sourcePath, 'utf8')) as unknown;
const divisions = flattenAdministrativeDivisions(source);

assert.equal(divisions.filter((division) => division.level === 1).length, 31, 'source must retain all province-level divisions');
assert.equal(divisions.filter((division) => division.level === 2).length, 342, 'source must retain all city-level divisions');
assert.equal(divisions.filter((division) => division.level === 3).length, 3056, 'source must retain all district-level divisions');
assert.equal(new Set(divisions.map((division) => division.code)).size, divisions.length, 'administrative division codes must be unique');
assert.equal(divisions.every((division) => /^\d{2}(\d{2}(\d{2}|\d{5})?)?$/.test(division.code)), true, 'administrative division code format must retain the source hierarchy');
assert.equal(
  divisions.filter((division) => division.level > 1).every((division) => division.parentCode && divisions.some((parent) => parent.code === division.parentCode)),
  true,
  'non-province divisions must keep their parent code',
);
console.info('administrative division source contract passed');
