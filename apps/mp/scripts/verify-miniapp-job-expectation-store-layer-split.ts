import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const storeSource = readSource('src/adapters/job-expectation-store.ts');
const storageSource = readSource('src/adapters/job-expectation-storage.ts');
const mapperSource = readSource('src/adapters/job-expectation-mapper.ts');

assert.match(storeSource, /from '\.\/job-expectation-storage'/, 'store must isolate cache read and write in the storage helper');
assert.match(storeSource, /from '\.\/job-expectation-mapper'/, 'store must isolate DTO mapping in the mapper helper');
assert.doesNotMatch(storeSource, /uni\.getStorageSync|uni\.setStorageSync|uni\.removeStorageSync/, 'store must not own local storage details');
assert.match(storeSource, /jobExpectationsApiSeam[\s\S]*fetch:[\s\S]*create:[\s\S]*update:[\s\S]*remove:/, 'store must centralize list/create/update/delete API seam');
assert.match(readSource('src/adapters/job-expectation-actions.ts'), /jobExpectationActionApiSeam[\s\S]*setCurrent:/, 'current switching must use the separate action API seam');
assert.doesNotMatch(storeSource, /shouldUseLocalFallback|fetchMiniappProfileJobExpectation|saveMiniappProfileJobExpectation/, 'store must not treat cache or the profile segment as CRUD success');

assert.match(storageSource, /JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-job-expectations'/, 'cache keys must remain scoped');
assert.match(storageSource, /return subject \? `\$\{JOB_EXPECTATION_STORAGE_KEY_PREFIX\}:\$\{subject\}` : undefined;/, 'cache must fail closed without a session subject');
assert.match(mapperSource, /toStoredExpectation\(dto: MiniappJobExpectationDto/, 'mapper must preserve API isCurrent data');
assert.doesNotMatch(mapperSource, /currentIndex.*index === 0/s, 'mapper must not invent the current expectation locally');

console.info('miniapp job expectation store layer split verification passed');
