import { AuditStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_PERMISSION_FACADE_DEFAULT,
  canUseAuditReviewPermission,
  hasPlatformPermission,
} from './admin-permission-facade';
import { canApproveCompany, canRejectCompany } from '../audit/audit.model';
import { canApproveJob, canRejectJob } from '../audit/job-audit-api';
import { canReviewDisabilityCertificationAudit } from '../audit/disability-certification-audit-policy';

const projectRoot = process.cwd();
const sourceFiles = {
  facade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobAdapterPolicy: 'src/features/platform-pages/audit/job-audit-api.ts',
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

if (ADMIN_PERMISSION_FACADE_DEFAULT !== 'allow_when_session_permissions_absent') {
  throw new Error('Admin permission facade must keep default behavior unchanged before real session permissions land.');
}

if (!hasPlatformPermission(null, PlatformPermissionCode.AuditReview)) {
  throw new Error('Admin permission facade must allow current behavior when session permissions are absent.');
}

if (!canUseAuditReviewPermission({ permissions: [PlatformPermissionCode.AuditReview] })) {
  throw new Error('Admin permission facade must accept shared-kernel audit review permission.');
}

if (canUseAuditReviewPermission({ permissions: [PlatformPermissionCode.AuditRead] })) {
  throw new Error('Admin permission facade must distinguish read and review permissions once session permissions exist.');
}

[
  ['company approve', canApproveCompany(AuditStatus.PlatformPending)],
  ['company reject', canRejectCompany(AuditStatus.PlatformPending)],
  ['job approve', canApproveJob(AuditStatus.PlatformPending)],
  ['job reject', canRejectJob(AuditStatus.PlatformPending)],
  ['disability review', canReviewDisabilityCertificationAudit({ status: 'pending_review' })],
].forEach(([label, allowed]) => {
  if (!allowed) {
    throw new Error(`${label} must keep current enabled behavior before real session permissions land.`);
  }
});

[
  ['company approve denied', canApproveCompany(AuditStatus.PlatformPending, { permissions: [PlatformPermissionCode.AuditRead] })],
  ['company reject denied', canRejectCompany(AuditStatus.PlatformPending, { permissions: [PlatformPermissionCode.AuditRead] })],
  ['job approve denied', canApproveJob(AuditStatus.PlatformPending, { permissions: [PlatformPermissionCode.AuditRead] })],
  ['job reject denied', canRejectJob(AuditStatus.PlatformPending, { permissions: [PlatformPermissionCode.AuditRead] })],
  ['disability review denied', canReviewDisabilityCertificationAudit(
    { status: 'pending_review' },
    { permissions: [PlatformPermissionCode.AuditRead] },
  )],
].forEach(([label, allowed]) => {
  if (allowed) {
    throw new Error(`${label} must be controlled by the shared audit review permission when permissions exist.`);
  }
});

[
  ['facade', sources.facade, 'PlatformPermissionCode.AuditReview'],
  ['facade', sources.facade, 'ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS'],
  ['company policy', sources.companyPolicy, 'canUseAuditReviewPermission(session)'],
  ['job adapter policy', sources.jobAdapterPolicy, 'canUseAuditReviewPermission(session)'],
  ['disability policy', sources.disabilityPolicy, 'canUseAuditReviewPermission(session)'],
].forEach(([label, source, token]) => {
  if (!source.includes(token)) {
    throw new Error(`${label} must keep admin RBAC-P0 permission facade boundary: ${token}`);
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
    'PlatformPermissionCode',
    'hasPlatformPermission',
    'canUseAuditReviewPermission',
    'permissions.includes',
    'permissionCode',
    'PermissionCode',
    'roleName',
    'adminRole',
    'accountName',
    'currentUserRole',
  ].forEach((forbiddenToken) => {
    if ((source as string).includes(forbiddenToken)) {
      throw new Error(`${label} TSX must not inline RBAC permission checks; shared-kernel enums are only allowed in facade/policy: ${forbiddenToken}`);
    }
  });
});
