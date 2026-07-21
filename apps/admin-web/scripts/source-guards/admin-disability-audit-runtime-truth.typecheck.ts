import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const auditRoot = join(projectRoot, 'src/features/platform-pages/audit');
const adapterSource = readFileSync(join(auditRoot, 'disability-certification-audit-api.ts'), 'utf8');
const pageSource = readFileSync(join(auditRoot, 'disability-certification-audit-page.tsx'), 'utf8');

[
  'NEXT_PUBLIC_ADMIN_DISABILITY_AUDIT_DEV_FALLBACK',
  'withExplicitDevFallback',
  'devFallbackDisabilityCertificationAuditReadApi',
].forEach((forbiddenToken) => {
  if (adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification audit runtime must not retain fallback: ${forbiddenToken}`);
  }
});

if (existsSync(join(auditRoot, 'disability-certification-audit-fixture.ts'))) {
  throw new Error('Disability certification audit fixture must not remain in the runtime module.');
}

[
  'return realDisabilityCertificationAuditReadApi.list(query);',
  'return realDisabilityCertificationAuditReadApi.detail(certificationId);',
  'return realDisabilityCertificationAuditReadApi.logDetail(certificationId, query);',
].forEach((requiredToken) => {
  if (!adapterSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit must read through real API: ${requiredToken}`);
  }
});

[
  'getSafeDisabilityCertificationAuditErrorMessage(error)',
  "getSafeDisabilityCertificationAuditErrorMessage(error, '认证详情加载失败，请稍后重试')",
  "getSafeDisabilityCertificationAuditErrorMessage(error, '审核日志加载失败，请稍后重试')",
  'errorMessage={logErrorMessage}',
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit must preserve its formal error state: ${requiredToken}`);
  }
});

console.log('admin disability audit runtime truth guard passed');
