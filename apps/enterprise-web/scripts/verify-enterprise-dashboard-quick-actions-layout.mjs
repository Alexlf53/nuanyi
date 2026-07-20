import { readFile } from 'node:fs/promises';

const boardPath = new URL('../src/features/enterprise-pages/dashboard-workbench-board.tsx', import.meta.url);
const summaryPath = new URL('../src/features/enterprise-shell/dashboard-summary-cards.tsx', import.meta.url);
const stylesPath = new URL('../src/app/globals.css', import.meta.url);

const [board, summary, styles] = await Promise.all([
  readFile(boardPath, 'utf8'),
  readFile(summaryPath, 'utf8'),
  readFile(stylesPath, 'utf8'),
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

if (summary.includes('<Alert')) {
  throw new Error('Dashboard must not render the platform reminder highlight block.');
}

if (summary.includes('<Link href={item.href}>进入</Link>')) {
  throw new Error('Dashboard summary cards must be statistics only, without enter links.');
}

const rightColumnIndex = summary.indexOf('<Col xs={24} xl={8}>');
const quickActionsIndex = summary.indexOf('title="快捷功能"');
if (rightColumnIndex === -1 || quickActionsIndex < rightColumnIndex) {
  throw new Error('Dashboard quick actions must be stacked in the right column above operation documents.');
}

if (!summary.includes('title="数据概览"')) {
  throw new Error('Dashboard must group funnel metrics inside the data overview section.');
}

if (!summary.includes('title="消息通知"')) {
  throw new Error('Dashboard must include the message notification panel.');
}

if (summary.indexOf('title="快捷功能"') > summary.indexOf('title="消息通知"')) {
  throw new Error('Dashboard quick actions must appear above the message notification panel.');
}

if (!summary.includes('className="enterprise-dashboard-main-grid"')) {
  throw new Error('Dashboard must use the two-column main layout.');
}

const funnelLabels = [
  '草稿',
  '待审核',
  '已上架',
  '待查看简历',
  '已查看待处理',
  '继续处理中',
  '合适待邀约',
  '待确认面试',
  '今日面试',
];
const funnelIndexes = funnelLabels.map((label) => summary.indexOf(`title: '${label}'`));
if (funnelIndexes.some((index) => index === -1) || funnelIndexes.some((index, position) => position > 0 && index < funnelIndexes[position - 1])) {
  throw new Error('Dashboard statistics must follow the recruitment funnel order.');
}

if (summary.includes("title: '平台提醒'")) {
  throw new Error('Platform reminders must stay outside the recruitment funnel statistics.');
}

for (const token of ['职位发布', '简历处理', '面试安排', '草稿', '待审核', '已上架']) {
  if (!summary.includes(token)) {
    throw new Error(`Dashboard funnel sections must include ${token}.`);
  }
}

if (summary.includes('item.note')) {
  throw new Error('Dashboard funnel cards must not render explanatory notes.');
}

if (summary.includes('enterprise-dashboard-funnel-card')) {
  throw new Error('Dashboard funnel metrics must not use the compact card layout.');
}

if (!styles.includes('width: clamp(128px, 11vw, 224px);')) {
  throw new Error('Dashboard overview cards must scale with the viewport on larger screens.');
}

if (!styles.includes('@media (max-width: 640px)')) {
  throw new Error('Dashboard overview cards must narrow on small screens.');
}

if (
  !summary.includes('enterprise-dashboard-todo-row')
  || !summary.includes('enterprise-dashboard-todo-action')
  || !styles.includes('grid-template-columns: minmax(0, 1fr) auto;')
  || !styles.includes('align-self: center;')
) {
  throw new Error('Dashboard todo actions must align with the two-line todo copy block.');
}

console.log('enterprise dashboard quick actions layout guard passed');
