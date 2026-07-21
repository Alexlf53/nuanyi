import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  shell: readFileSync(join(projectRoot, 'src/features/admin-shell.tsx'), 'utf8'),
  pageShell: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-page-shell.tsx'), 'utf8'),
  auditPage: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/audit-page.tsx'), 'utf8'),
  companyDetail: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/company-detail-page.tsx'), 'utf8'),
  disabilityAudit: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-page.tsx'), 'utf8'),
  jobAudit: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/job-audit-page.tsx'), 'utf8'),
  jobClient: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/job-audit-client.ts'), 'utf8'),
  onboardingAudit: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/use-company-onboarding-audit.ts'), 'utf8'),
} as const;

for (const token of [
  'ponytail:',
  '统一页面纵向节奏',
  '表单校验失败由 AntD 展示',
  '表单校验错误由 AntD 展示',
]) {
  if (Object.values(sources).some((source) => source.includes(token))) {
    throw new Error(`Admin comment hygiene must remove stale or duplicate commentary: ${token}`);
  }
}

for (const [source, token] of [
  [sources.shell, '访问权限只由 RBAC API 读回权限码决定'],
  [sources.jobClient, '页面不把 reviewerId 写进 body'],
  [sources.onboardingAudit, '页面不得再绕过 adapter 读取旧 mock rows 或 dev fixture'],
] as const) {
  if (!source.includes(token)) {
    throw new Error(`Admin comment hygiene must preserve permission/contract/stop-line why commentary: ${token}`);
  }
}

console.log('admin comment hygiene guard passed');
