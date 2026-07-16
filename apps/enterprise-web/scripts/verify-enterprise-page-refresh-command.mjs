import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pageSection = readFileSync(join(root, 'src/features/enterprise-pages/page-section.tsx'), 'utf8');
const interviewsBoard = readFileSync(join(root, 'src/features/enterprise-pages/interviews-management-board.tsx'), 'utf8');

assert.match(pageSection, /onClick\?: \(\) => void;/);
assert.match(pageSection, /if \(!input\.action\.href && !input\.action\.onClick\) \{\s+return null;\s+\}/);
assert.match(pageSection, /onClick=\{input\.action\.onClick\}/);
assert.doesNotMatch(interviewsBoard, /primaryAction=\{\{ label: '新建邀约'/);
assert.doesNotMatch(interviewsBoard, /secondaryAction=\{\{ label: '查看日程'/);

console.log('enterprise page refresh command verification passed');
