import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { listAdminInterviews } from './interview-module-api';

const projectRoot = process.cwd();
const read = (path: string) => readFileSync(join(projectRoot, path), 'utf8');
const shell = read('src/features/admin-shell.tsx');
const routeMatrix = read('src/features/admin-shell.route-matrix.typecheck.ts');
const breadcrumbs = read('src/features/admin-shell-breadcrumb.typecheck.ts');
const visibility = read('src/features/platform-pages/shared/admin-rbac-visibility.tsx');
const index = read('src/features/platform-pages/index.ts');
const leadDetail = read('src/features/platform-pages/leads/lead-pool-detail-panel.tsx');

['/interviews', '/leads/interviews', '面试记录池', 'lead-interviews'].forEach((token) => {
  [shell, routeMatrix, breadcrumbs, visibility, index].forEach((source) => {
    if (source.includes(token)) throw new Error(`平台不得保留独立面试入口：${token}`);
  });
});

[
  'src/app/interviews/page.tsx',
  'src/app/leads/interviews/page.tsx',
].forEach((path) => {
  if (existsSync(join(projectRoot, path))) throw new Error(`独立面试 app route 必须移除：${path}`);
});

if (!leadDetail.includes('title="最近面试"') || !leadDetail.includes('detail.latestInterview')) {
  throw new Error('投递线索详情必须保留关联面试进展展示。');
}

void InterviewStatus.PendingConfirmation;
void listAdminInterviews;

console.log('admin interview entry stop-line guard passed');
