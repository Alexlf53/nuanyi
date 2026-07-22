import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getProfileTodoItemValue } from '../src/pages/profile/profile-view';
import type { ProfileTodoSummary } from '../src/types/models';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const largeModeSource = read('src/components/profile/ProfileLargeModeView.vue');
const profilePageSource = read('src/pages/profile/index.vue');

const summary = (value: string): ProfileTodoSummary => ({
  title: '今日待办',
  description: '',
  items: [{ id: 'interviews', title: '面试安排', value, description: '', tone: 'info', actionText: '查看', target: { type: 'records', tab: '面试' } }]
});

assert.equal(getProfileTodoItemValue(summary('0 条'), 'interviews'), '0 条');
assert.equal(getProfileTodoItemValue(summary('1 待确认'), 'interviews'), '1 待确认');
assert.equal(getProfileTodoItemValue(summary('3 待确认'), 'interviews'), '3 待确认');
assert.match(largeModeSource, /getProfileTodoItemValue\(props\.todoSummary, ['"]interviews['"]\)/);
assert.doesNotMatch(largeModeSource, /1 条待确认/);
assert.match(largeModeSource, /logout: \[\]/);
assert.match(largeModeSource, /@tap="\$emit\('logout'\)"/);
assert.match(profilePageSource, /@logout="handleSettingTap\(\{ id: 'logout'/);
assert.doesNotMatch(largeModeSource, /clearMiniappSession|reLaunch/);

console.info('miniapp large mode profile parity verification passed');
