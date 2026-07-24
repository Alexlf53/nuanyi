import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dashboard = readFileSync('src/features/enterprise-shell/dashboard-summary-cards.tsx', 'utf8');
const homepage = readFileSync('src/features/enterprise-pages/company-homepage-board.tsx', 'utf8');

assert.match(dashboard, /<Alert type="error"/);
assert.match(dashboard, /value=\{item\.value \?\? '-'\}/);
assert.doesNotMatch(dashboard, /重新加载/);
assert.doesNotMatch(dashboard, /ReloadOutlined/);
assert.match(homepage, /enterprise-company-homepage-layout/);

console.log('enterprise runtime error surface guard passed');
