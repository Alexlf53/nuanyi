import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const gate = read('src/adapters/miniapp-auth-gate.ts');
const app = read('src/App.vue');
const login = read('src/pages/auth/login.vue');
const jobs = read('src/pages/jobs/index.vue');
const records = read('src/pages/records/index.vue');
const profile = read('src/pages/profile/index.vue');
const auth = read('../api/src/modules/foundation/auth/auth.repository.ts');

assert.match(gate, /pages\/jobs\/index/);
assert.match(gate, /rememberMiniappPendingRoute/);
assert.match(gate, /addInterceptor\('navigateTo'/);
assert.match(gate, /addInterceptor\('switchTab'/);
assert.match(gate, /showToast\(\{ title: '请先登录'/);
assert.match(gate, /duration: MINIAPP_LOGIN_TOAST_DURATION/);
assert.match(gate, /mask: true/);
assert.match(gate, /setTimeout\(\(\) => \{[\s\S]*reLaunch\(\{[\s\S]*url: '\/pages\/auth\/login'/);
assert.match(gate, /reLaunch\(\{[\s\S]*fail: \(\) => \{[\s\S]*redirectingToLogin = false/);
assert.match(gate, /reLaunch\(\{[\s\S]*url: '\/pages\/auth\/login'/);
assert.match(app, /installMiniappNavigationGate\(\)/);
assert.match(login, /consumeMiniappPendingRoute\(\)/);
assert.match(login, /pendingRoute\.split\('\?'\)/);
assert.match(jobs, /requireMiniappLogin\('\/pages\/jobs\/index'\)/);
assert.match(records, /onTabItemTap[\s\S]*requireMiniappLogin\('\/pages\/records\/index'\)/);
assert.match(profile, /onTabItemTap[\s\S]*requireMiniappLogin\('\/pages\/profile\/index'\)/);
assert.match(auth, /miniapp-user-local-15967110540/);
assert.match(auth, /NODE_ENV !== 'production'/);

console.info('miniapp auth gate verification passed');
