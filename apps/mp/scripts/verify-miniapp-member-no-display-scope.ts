import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const profilePage = readSource('src/pages/profile/index.vue');
const certificationPage = readSource('src/subpackages/certification/disability.vue');
const profileAdapter = readSource('src/adapters/profile-adapter.ts');
const overviewAdapter = readSource('src/adapters/me-overview-adapter.ts');
const pagesConfig = readSource('src/pages.json');

const memberDisplayPattern = /会员等级|残疾人会员|普通会员|黄金会员|钻石会员|\bvip\b|\bsvip\b/i;

assert.doesNotMatch(profilePage, memberDisplayPattern, 'profile page must not expose disability member tier copy');
assert.doesNotMatch(certificationPage, memberDisplayPattern, 'disability certification page must not expose disability member tier copy');
assert.doesNotMatch(profileAdapter, memberDisplayPattern, 'profile adapter must not map disability member tier fields into miniapp display');
assert.doesNotMatch(overviewAdapter, memberDisplayPattern, 'me overview adapter must not expose disability member tier display');
assert.doesNotMatch(pagesConfig, memberDisplayPattern, 'miniapp routes and tabBar must not add disability member tier entry');

console.info('miniapp member no-display scope verification passed');
