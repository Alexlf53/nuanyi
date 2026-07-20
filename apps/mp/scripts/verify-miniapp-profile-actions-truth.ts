import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const profilePageSource = readSource('src/pages/profile/index.vue');
const sessionSource = readSource('src/adapters/miniapp-session.ts');
const largeTextSource = readSource('src/composables/useLargeText.ts');

assert.match(
  sessionSource,
  /export function clearMiniappSession\(\)[\s\S]*uni\.removeStorageSync\(MINIAPP_SESSION_STORAGE_KEY\)/,
  'profile logout must have a real session cleanup seam instead of a mock toast'
);
assert.match(
  profilePageSource,
  /const settings: ProfileAction\[] = \[[\s\S]*id: 'large-text'[\s\S]*id: 'logout'/,
  'profile page must keep real settings entries for large text and logout'
);
assert.doesNotMatch(
  profilePageSource,
  /id: 'privacy'|label: '隐私授权'/,
  'profile page must remove the clickable privacy authorization entry when no formal runtime capability is wired'
);
assert.match(
  profilePageSource,
  /function toggleLargeTextMode\(\)[\s\S]*toggleLargeText\(\)(?![\s\S]*showToast)/,
  'large text toggle must use the real persisted preference without a fake success toast'
);
assert.match(
  profilePageSource,
  /function handleSettingTap\(item:[\s\S]*item\.id === 'logout'[\s\S]*clearMiniappSession\(\)[\s\S]*uni\.reLaunch\(\{ url: '\/pages\/auth\/login' \}\)/,
  'logout entry must clear the local session and return to the login entry'
);
assert.match(
  profilePageSource,
  /ProfileSettingsList[\s\S]*settings="settings"/,
  'profile page must render the real settings list from page-owned action data'
);
assert.match(
  profilePageSource,
  /RuntimeState v-if="profileRuntimeCopy"/,
  'profile page must keep formal runtime state handling while profile data loads or fails'
);
assert.match(
  largeTextSource,
  /LARGE_TEXT_STORAGE_KEY = 'nuanyi-large-text-enabled'[\s\S]*setStorageSync\(LARGE_TEXT_STORAGE_KEY, enabled\)/,
  'large text mode must persist to local storage'
);

console.info('miniapp profile actions truth verification passed');
