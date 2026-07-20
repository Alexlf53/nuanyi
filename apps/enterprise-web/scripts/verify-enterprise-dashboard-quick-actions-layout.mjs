import { readFile } from 'node:fs/promises';

const boardPath = new URL('../src/features/enterprise-pages/dashboard-workbench-board.tsx', import.meta.url);
const summaryPath = new URL('../src/features/enterprise-shell/dashboard-summary-cards.tsx', import.meta.url);

const [board, summary] = await Promise.all([
  readFile(boardPath, 'utf8'),
  readFile(summaryPath, 'utf8'),
]);

if (board.includes('<PageSection')) {
  throw new Error('Dashboard must not retain the replaced PageSection header.');
}

for (const token of ['title="快捷功能"', '快捷发布职位', '查看简历', 'href="/jobs/new"', 'href="/applications"']) {
  if (!summary.includes(token)) {
    throw new Error(`Dashboard quick actions must include ${token}.`);
  }
}

if (summary.includes('title="平台提醒"')) {
  throw new Error('Dashboard platform reminder must not render a title row.');
}

console.log('enterprise dashboard quick actions layout guard passed');
