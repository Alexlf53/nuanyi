import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { flattenAdministrativeDivisions } from '../src/modules/foundation/dictionaries/administrative-divisions';

const workspaceRoot = join(import.meta.dirname, '../../..');
const sourcePath = join(
  workspaceRoot,
  'apps/api/src/modules/foundation/dictionaries/data/administrative-divisions.pca-code.json',
);
const schemaSource = readFileSync(join(workspaceRoot, 'prisma/schema.prisma'), 'utf8');
const migrationSource = readFileSync(join(workspaceRoot, 'prisma/migrations/20260721160000_administrative_divisions/migration.sql'), 'utf8');
const syncScriptSource = readFileSync(join(workspaceRoot, 'apps/api/scripts/sync-administrative-divisions.ts'), 'utf8');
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
assert.match(schemaSource, /model AdministrativeDivision[\s\S]*code\s+String\s+@id\s+@db\.VarChar\(9\)[\s\S]*parentCode\s+String\?\s+@db\.VarChar\(9\)/, 'Prisma schema must retain stable source codes and parent codes');
assert.match(migrationSource, /CREATE TABLE "administrative_divisions"[\s\S]*"level" INTEGER NOT NULL[\s\S]*CHECK \("level" IN \(1, 2, 3\)\)/, 'database migration must constrain administrative division levels');
assert.match(syncScriptSource, /administrativeDivision\.upsert[\s\S]*sourceVersion: administrativeDivisionSourceVersion[\s\S]*isActive: true/, 'sync must upsert the current source version');
assert.match(syncScriptSource, /administrativeDivision\.updateMany[\s\S]*sourceVersion: \{ not: administrativeDivisionSourceVersion \}[\s\S]*isActive: false/, 'sync must deactivate divisions removed from a newer source');

console.info('administrative division source contract passed');
