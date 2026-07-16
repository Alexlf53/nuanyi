import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const sessionSource = readSource('src/adapters/miniapp-session.ts');
const addressSource = readSource('src/adapters/address-adapter.ts');
const expectationStoreSource = readSource('src/adapters/job-expectation-store.ts');
const expectationStorageSource = readSource('src/adapters/job-expectation-storage.ts');

assert.match(sessionSource, /export function readMiniappSessionSubject\(\)/, 'miniapp session must expose a current user subject reader for local fallback scoping');
assert.match(sessionSource, /return userId \|\| undefined;/, 'session subject reader must fail closed when the current user id is missing');

assert.match(addressSource, /const ADDRESS_STORAGE_KEY_PREFIX = 'ny-miniapp-primary-address';/, 'address fallback must keep a scoped key prefix');
assert.match(addressSource, /return subject \? `\$\{ADDRESS_STORAGE_KEY_PREFIX\}:\$\{subject\}` : undefined;/, 'address fallback key must include the current session subject');
assert.match(addressSource, /if \(!storageKey\) \{\s*return \{\s*addressText: '',\s*longitude: '',\s*latitude: ''\s*\};\s*\}/, 'address fallback must return an empty state instead of reading a global key when the subject is missing');
assert.match(addressSource, /if \(!storageKey\) \{\s*return;\s*\}\s*uni\.setStorageSync\(storageKey, value\);/, 'address fallback must skip local writes when the subject is missing');
assert.doesNotMatch(addressSource, /uni\.getStorageSync\(ADDRESS_STORAGE_KEY_PREFIX\)|uni\.setStorageSync\(ADDRESS_STORAGE_KEY_PREFIX/, 'address fallback must not read or write a global key');

assert.match(expectationStoreSource, /from '\.\/job-expectation-storage'/, 'job expectation store must delegate fallback persistence to the storage helper');
assert.match(expectationStorageSource, /const JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-job-expectations';/, 'job expectation fallback must keep a scoped list key prefix');
assert.match(expectationStorageSource, /const CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-current-job-expectation-id';/, 'job expectation fallback must keep a scoped current key prefix');
assert.match(expectationStorageSource, /return subject \? `\$\{JOB_EXPECTATION_STORAGE_KEY_PREFIX\}:\$\{subject\}` : undefined;/, 'job expectation list fallback key must include the current session subject');
assert.match(expectationStorageSource, /return subject \? `\$\{CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX\}:\$\{subject\}` : undefined;/, 'job expectation current key must include the current session subject');
assert.match(expectationStorageSource, /return storageKey \? normalizeStoredExpectations\(uni\.getStorageSync\(storageKey\)\) : \[\];/, 'job expectation fallback must not read a global key when the subject is missing');
assert.match(expectationStorageSource, /if \(!storageKey\) \{\s*return;\s*\}\s*uni\.setStorageSync\(storageKey, value\);/, 'job expectation fallback must skip list writes when the subject is missing');
assert.match(expectationStorageSource, /if \(!storageKey\) \{\s*return undefined;\s*\}/, 'job expectation fallback must skip current-id reads when the subject is missing');
assert.match(expectationStorageSource, /if \(!storageKey\) \{\s*return;\s*\}/, 'job expectation fallback must skip current-id writes when the subject is missing');
assert.doesNotMatch(expectationStorageSource, /uni\.getStorageSync\(JOB_EXPECTATION_STORAGE_KEY_PREFIX\)|uni\.setStorageSync\(JOB_EXPECTATION_STORAGE_KEY_PREFIX|uni\.getStorageSync\(CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX\)|uni\.setStorageSync\(CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX/, 'job expectation fallback must not read or write global keys');

console.info('miniapp local fallback user isolation verification passed');
