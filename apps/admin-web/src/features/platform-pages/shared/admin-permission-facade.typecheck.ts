import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const sourceFiles = {
  facade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobPolicy: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

if (sources.facade.includes('allow_when_session_permissions_absent')) {
  throw new Error('Admin permission facade must not retain the retired allow-without-permissions policy.');
}

[
  ['facade', sources.facade, "export const ADMIN_PERMISSION_FACADE_DEFAULT = 'deny_when_session_permissions_absent'"],
  ['facade', sources.facade, 'return Boolean(effectiveSession?.permissions?.includes(requiredPermission));'],
  ['facade', sources.facade, 'return hasPlatformPermission(session, PlatformPermissionCode.AuditReview);'],
  ['company policy', sources.companyPolicy, 'canUseAuditReviewPermission(session)'],
  ['job policy', sources.jobPolicy, 'canUseAuditReviewPermission(session)'],
  ['disability policy', sources.disabilityPolicy, 'canUseAuditReviewPermission(session)'],
].forEach(([label, source, token]) => {
  if (!(source as string).includes(token as string)) {
    throw new Error(`${label} must keep fail-closed RBAC boundary: ${token}`);
  }
});

[
  ['company audit page', sources.companyAuditPage],
  ['company audit table', sources.companyAuditTable],
  ['company detail drawer', sources.companyDetailDrawer],
  ['job audit page', sources.jobAuditPage],
  ['job audit table', sources.jobAuditTable],
  ['disability audit page', sources.disabilityAuditPage],
].forEach(([label, source]) => {
  [
    'session.permissions',
    'permissions.includes',
    'hasPlatformPermission',
    'canUseAuditReviewPermission',
    'PlatformPermissionCode',
    'roleCode',
    'currentUserRole',
    'adminRole',
  ].forEach((forbiddenToken) => {
    if ((source as string).includes(forbiddenToken)) {
      throw new Error(`${label} TSX must not inline RBAC/session checks: ${forbiddenToken}`);
    }
  });
});

console.log('admin permission facade guard passed');
