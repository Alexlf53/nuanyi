import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const largeModeSource = read('src/components/profile/ProfileLargeModeView.vue');
const profilePageSource = read('src/pages/profile/index.vue');

assert.doesNotMatch(largeModeSource, /ProfileTodoSummary|今日待办|面试通知|投递记录|todoSummary/);
assert.match(largeModeSource, /ProfileActionGrid[\s\S]*常用功能/);
assert.doesNotMatch(profilePageSource, /loadProfileTodoSummary|todo-summary|todoSummary/);
assert.match(largeModeSource, /logout: \[\]/);
assert.match(largeModeSource, /@tap="\$emit\('logout'\)"/);
assert.match(profilePageSource, /@logout="handleSettingTap\(\{ id: 'logout'/);
assert.doesNotMatch(largeModeSource, /clearMiniappSession|reLaunch/);

console.info('miniapp large mode profile parity verification passed');
