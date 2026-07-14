import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.tsx'), 'utf8');
const config = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.config.tsx'), 'utf8');

assert.match(board, /renderApplicationsDetailDrawer/);
assert.doesNotMatch(board, /<Drawer/);
assert.match(board, /listEnterpriseDeliveries|prepareEnterpriseDeliveryAction/);
assert.match(config, /export function renderApplicationsDetailDrawer/);
assert.match(config, /renderDeliveryDetailContent\(input\)/);
assert.doesNotMatch(board, /EnterprisePermissionCode|ApplicationStatus/);

console.log('enterprise applications page boundary source verification passed');
