import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const storeSource = readSource('src/adapters/job-expectation-store.ts');
const storageSource = readSource('src/adapters/job-expectation-storage.ts');
const mapperSource = readSource('src/adapters/job-expectation-mapper.ts');
const policySource = readSource('src/adapters/job-expectation-policy.ts');

assert.match(storeSource, /from '\.\/job-expectation-storage'/, 'job expectation store must read fallback persistence through a dedicated storage helper');
assert.match(storeSource, /from '\.\/job-expectation-mapper'/, 'job expectation store must read DTO and stored-state mapping through a dedicated mapper helper');
assert.match(storeSource, /from '\.\/job-expectation-policy'/, 'job expectation store must read fallback and replacement policy through a dedicated policy helper');
assert.doesNotMatch(storeSource, /uni\.getStorageSync|uni\.setStorageSync|uni\.removeStorageSync/, 'job expectation store must not own local storage read-write details after the layer split');

assert.match(storageSource, /JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-job-expectations'/, 'storage helper must keep the scoped expectation list key prefix');
assert.match(storageSource, /CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-current-job-expectation-id'/, 'storage helper must keep the scoped current expectation key prefix');
assert.match(storageSource, /return subject \? `\$\{JOB_EXPECTATION_STORAGE_KEY_PREFIX\}:\$\{subject\}` : undefined;/, 'storage helper must scope expectation list keys by the current session subject');
assert.match(storageSource, /return subject \? `\$\{CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX\}:\$\{subject\}` : undefined;/, 'storage helper must scope current expectation keys by the current session subject');
assert.match(storageSource, /return storageKey \? normalizeStoredExpectations\(uni\.getStorageSync\(storageKey\)\) : \[\];/, 'storage helper must fail closed instead of reading a global list key');

assert.match(mapperSource, /export function toStoredExpectation/, 'mapper helper must own DTO to stored expectation mapping');
assert.match(mapperSource, /export function toDto/, 'mapper helper must own form-to-DTO mapping');
assert.match(mapperSource, /export function storedToDto/, 'mapper helper must own stored expectation to DTO mapping');
assert.match(policySource, /export function shouldUseLocalFallback/, 'policy helper must own fallback eligibility');
assert.match(policySource, /export function findReplacementExpectation/, 'policy helper must own current expectation replacement selection');

assert.doesNotMatch(storeSource, /mock|fake success|演示成功/, 'job expectation store split must not introduce mock success paths');

console.info('miniapp job expectation store layer split verification passed');
