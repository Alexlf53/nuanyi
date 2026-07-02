import { readFileSync } from 'node:fs';
import {
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  disabilityCertificationAuditApi,
  disabilityCertificationAuditTabs,
  disabilityCertificationStatusLabelMap,
  disabilityCertificationStatusMetaMap,
} from './disability-certification-audit-api';
import { adminRouteMeta, adminMenuRouteItems } from '../../admin-shell';

const pageSource = readFileSync(
  new URL('./disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const adapterSource = readFileSync(
  new URL('./disability-certification-audit-api.ts', import.meta.url),
  'utf8',
);

if (pageSource.includes('fetch(') || pageSource.includes('/api/v1')) {
  throw new Error('Disability certification audit page must not fetch directly; API boundary belongs in adapter.');
}

if (!pageSource.includes('ReviewDetailSections') || !pageSource.includes('ReviewDetailText')) {
  throw new Error('Disability certification detail must reuse shared review detail display components.');
}

if (!pageSource.includes('ReviewLogDrawer')) {
  throw new Error('Disability certification audit logs must reuse shared ReviewLogDrawer, even while API is pending.');
}

if (!pageSource.includes('AdminStatusBadge')) {
  throw new Error('Disability certification audit status must reuse shared AdminStatusBadge.');
}

if (pageSource.includes('admin-status-dot ') || pageSource.includes('disabilityCertificationStatusDotClassMap')) {
  throw new Error('Disability certification audit page must not hand-roll status dot markup.');
}

[
  'admin-log-profile-grid',
  'admin-log-list',
  'admin-log-pagination',
  '<ol',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification audit page must not hand-roll log drawer markup: ${forbiddenToken}.`);
  }
});

if (pageSource.includes('admin-detail-field-grid') || pageSource.includes('admin-detail-field-value')) {
  throw new Error('Disability certification audit page must not hand-roll review detail layout.');
}

if (!pageSource.includes('待 API 接入') || !pageSource.includes('data-api-pending-copy')) {
  throw new Error('Disability certification audit actions must stay disabled until API is integrated.');
}

if (pageSource.includes('messageApi.success') || pageSource.includes('approve(') || pageSource.includes('reject(')) {
  throw new Error('Disability certification shell must not fake successful review actions.');
}

[
  'permissionCode',
  'PermissionCode',
  'canApprove',
  'canReject',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken) || adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification shell must not invent review permissions: ${forbiddenToken}.`);
  }
});

if (pageSource.includes('disability-cert-') || pageSource.includes('王明残疾人证')) {
  throw new Error('Disability certification mock data must stay in adapter/fixture, not in page TSX.');
}

[
  'assets.nuanyi.local',
  'materialFileUrl',
  'identityProofFileUrl',
  '查看证明材料',
  '查看身份材料',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken) || adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification shell must not expose mock material links: ${forbiddenToken}.`);
  }
});

[
  '当前为页面壳复用验证',
  '不代表真实审核数据',
  '材料待 API 接入后展示',
  '不提供 mock 文件链接',
].forEach((requiredCopy) => {
  if (!pageSource.includes(requiredCopy)) {
    throw new Error(`Disability certification shell must keep API pending copy: ${requiredCopy}.`);
  }
});

if (DISABILITY_CERTIFICATION_AUDIT_SOURCE !== 'mock_shell') {
  throw new Error('Disability certification audit source must be clearly marked as mock shell until API is ready.');
}

if (!adapterSource.includes('disabilityCertificationAuditDetails')) {
  throw new Error('Disability certification mock fixture must stay centralized in adapter.');
}

if (!adminRouteMeta['/audit/disability-certifications']) {
  throw new Error('Admin route matrix must include disability certification audit route.');
}

if (!adminMenuRouteItems.some((item) => item.path === '/audit/disability-certifications')) {
  throw new Error('Audit menu must expose disability certification audit route.');
}

const tabKeys = disabilityCertificationAuditTabs.map((tab) => tab.key);
if (tabKeys.join(',') !== 'pending,all') {
  throw new Error('Disability certification audit shell must only expose pending/all tabs.');
}

(['pending_review', 'approved', 'rejected'] as const).forEach((status) => {
  if (!disabilityCertificationStatusLabelMap[status] || !disabilityCertificationStatusMetaMap[status]) {
    throw new Error(`Disability certification status display is missing: ${status}`);
  }
});

const rows = await disabilityCertificationAuditApi.list({ status: 'pending' });
if (!rows.length || !rows.every((row) => row.status === 'pending_review')) {
  throw new Error('Disability certification pending tab must filter pending review fixture rows.');
}

const firstDetail = await disabilityCertificationAuditApi.detail(rows[0].key);
const serializedDetail = JSON.stringify(firstDetail);
if (serializedDetail.includes('身份证号') || !firstDetail.maskedCertificateNumber.includes('*')) {
  throw new Error('Disability certification shell must only expose masked certificate fields.');
}
