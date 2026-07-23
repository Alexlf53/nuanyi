import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const sources = [
  read('src/features/admin-shell.tsx'),
  read('src/features/admin-shell.route-matrix.typecheck.ts'),
  read('src/features/admin-shell-breadcrumb.typecheck.ts'),
  read('src/features/platform-pages/shared/admin-rbac-visibility.tsx'),
  read('src/features/platform-pages/dashboard/dashboard-api.ts'),
];

['/interviews', '/leads/interviews', 'lead-interviews', '面试记录池'].forEach((token) => {
  if (sources.some((source) => source.includes(token))) throw new Error(`平台导航不得保留独立面试入口：${token}`);
});

if (sources[4].match(/href: '\/leads'/g)?.length !== 6) {
  throw new Error('工作台面试和异常提醒必须回到投递线索页。');
}

['src/app/interviews/page.tsx', 'src/app/leads/interviews/page.tsx'].forEach((path) => {
  if (existsSync(join(root, path))) throw new Error(`必须删除 app route：${path}`);
});

const leadDetail = read('src/features/platform-pages/leads/lead-pool-detail-panel.tsx');
if (!leadDetail.includes('title="最近面试"') || !leadDetail.includes('detail.latestInterview')) {
  throw new Error('投递线索详情必须保留 latestInterview 展示。');
}

console.log('admin lead interview entry removal guard passed');
