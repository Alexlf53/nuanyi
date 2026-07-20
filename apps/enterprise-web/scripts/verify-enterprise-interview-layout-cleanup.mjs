import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/interviews-management-board.tsx'), 'utf8');
const config = readFileSync(join(root, 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx'), 'utf8');

assert.doesNotMatch(board, /PageSection|InterviewAgendaPanel|InterviewTimelinePanel|面试日程/);
assert.match(board, /renderInterviewFilterForm/);
assert.match(board, /<Card title="面试列表">/);
assert.match(board, /InterviewDetailStateShell/);
assert.match(board, /renderInterviewActionButtons/);
assert.match(config, /placeholder="全部"/);
assert.equal((config.match(/label: '全部', value: 'all'/g) ?? []).length, 2);
assert.doesNotMatch(config, /placeholder="全部状态"|placeholder="全部方式"/);

console.log('enterprise interview layout cleanup verification passed');
