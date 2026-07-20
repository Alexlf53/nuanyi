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

for (const token of ['Card title="操作文档"', 'description="暂无内容"']) {
  if (!summary.includes(token)) {
    throw new Error(`Dashboard operation documents panel must include ${token}.`);
  }
}

if (summary.includes('title="平台提醒"')) {
  throw new Error('Dashboard platform reminder must not render a title row.');
}

if (summary.includes('<Link href={item.href}>进入</Link>')) {
  throw new Error('Dashboard summary cards must be statistics only, without enter links.');
}

const rightColumnIndex = summary.indexOf('<Col xs={24} xl={8}>');
const quickActionsIndex = summary.indexOf('title="快捷功能"');
if (rightColumnIndex === -1 || quickActionsIndex < rightColumnIndex) {
  throw new Error('Dashboard quick actions must be stacked in the right column above operation documents.');
}

if (!summary.includes('<Card size="small" loading={input.loading}>')) {
  throw new Error('Dashboard summary cards must use the compact card layout.');
}

console.log('enterprise dashboard quick actions layout guard passed');
