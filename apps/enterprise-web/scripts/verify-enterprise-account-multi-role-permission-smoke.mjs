import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const accountsBoard = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');
const facade = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-action-permission-facade.ts'), 'utf8');
const navigation = readFileSync(join(root, 'src/features/navigation/enterprise-navigation.ts'), 'utf8');
const protectedPage = readFileSync(join(root, 'src/features/enterprise-shell/protected-page.tsx'), 'utf8');
const protection = readFileSync(join(root, 'src/features/enterprise-shell/enterprise-protection.ts'), 'utf8');
const shell = readFileSync(join(root, 'src/features/enterprise-shell/enterprise-shell.tsx'), 'utf8');
const session = readFileSync(join(root, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');

assert.match(accountsBoard, /resolveEnterpriseSettingsActionPermission\(\{ permissions: getEnterpriseRbacSession\(\)\.permissions \}\)/);
assert.match(accountsBoard, /!settingsActionPermission\.enabled \|\| !enterpriseAccountUiContract\.assignRole\.available/);
assert.match(accountsBoard, /!settingsActionPermission\.enabled \|\| !enterpriseAccountUiContract\.resetPassword\.available/);
assert.match(accountsBoard, /!settingsActionPermission\.enabled \|\| !enterpriseAccountUiContract\.disable\.available/);
assert.match(accountsBoard, /disabled=\{!settingsActionPermission\.enabled\}/);
assert.match(facade, /permissions\?\.includes\(EnterprisePermissionCode\.RbacManage\)/);
assert.match(navigation, /hasEnterprisePermission\(session, child\.requiredPermission\)/);
assert.match(protection, /hasEnterprisePermission\(session, requiredPermission\)/);
assert.match(protectedPage, /canAccessEnterpriseRoute\(session, requiredPermission\)/);
assert.match(shell, /resolveEnterpriseDisplayRoles\(session\.roles\)/);
assert.match(shell, /return \[\.\.\.new Set\(displayRoles\)\]\.join\(' \/ '\)/);
assert.doesNotMatch(shell, /session\.roles\[0\]/);
assert.doesNotMatch(session, /roleCode/);

console.log('enterprise account multi-role permission smoke source verification passed');
