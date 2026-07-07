import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const globalCss = readFileSync(join(projectRoot, 'src/app/globals.css'), 'utf8');

const sourceFiles = {
  dashboard: 'src/features/platform-pages/dashboard/dashboard-page.tsx',
  companyAudit: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyDetailPage: 'src/features/platform-pages/audit/company-detail-page.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  jobAudit: 'src/features/platform-pages/audit/job-audit-table.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  auditReviewFooter: 'src/features/platform-pages/shared/audit-review-footer.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActions: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  adminTabs: 'src/features/platform-pages/shared/admin-tabs.tsx',
  adminTableActionRow: 'src/features/platform-pages/shared/admin-table-action-row.tsx',
  adminSafeMaterialPreview: 'src/features/platform-pages/shared/admin-safe-material-preview.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
  rolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  configsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  filterCard: 'src/features/platform-pages/shared/filter-card.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditMapper: 'src/features/platform-pages/audit/disability-certification-audit-mapper.ts',
  disabilityAuditDisplay: 'src/features/platform-pages/audit/disability-certification-audit-display.tsx',
  disabilityAuditFixture: 'src/features/platform-pages/audit/disability-certification-audit-fixture.ts',
  adminMaterialOpenRoute: 'src/app/api/admin/materials/[materialId]/open/route.ts',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

function assertTableActionRowsUseSharedButtons(key: string, source: string) {
  const actionRows = Array.from(source.matchAll(/<AdminTableActionRow>[\s\S]*?<\/AdminTableActionRow>/g));

  if (actionRows.length === 0) {
    throw new Error(`${key} table action area must use AdminTableActionRow.`);
  }

  actionRows.forEach((match, index) => {
    const rowSource = match[0];

    if (!rowSource.includes('AdminTableActionButton')) {
      throw new Error(`${key} table action row ${index + 1} must use AdminTableActionButton.`);
    }

    if (rowSource.includes('icon=')) {
      throw new Error(`${key} table action row ${index + 1} must not render icons.`);
    }

    if (/<Button[\s\S]*type="link"/.test(rowSource)) {
      throw new Error(`${key} table action row ${index + 1} must not inline AntD link Button.`);
    }

    if (/<Link[\s\S]*href=/.test(rowSource)) {
      throw new Error(`${key} table action row ${index + 1} must render navigation actions through AdminTableActionButton href.`);
    }
  });
}

[
  'export function SearchCard',
  '.admin-filter-form',
  '.admin-list-filter-row',
  '.admin-filter-actions',
  '.admin-lead-filter-grid',
  '.admin-lead-filter-actions',
  'display: flex',
  'flex-wrap: wrap',
  'justify-content: flex-end',
  'clamp(220px, 30vw, 420px)',
  'max-width: 480px',
].forEach((token) => {
  if (!globalCss.includes(token) && !sources.filterCard.includes(token)) {
    throw new Error(`Global responsive filter layout is missing: ${token}`);
  }
});

[
  'clamp(160px, 13vw, 240px)',
  'clamp(180px, 19vw, 300px)',
  'max-width: 280px',
  'max-width: 340px',
].forEach((forbiddenToken) => {
  if (globalCss.includes(forbiddenToken)) {
    throw new Error(`Admin search filters must not keep page-specific narrow width rules: ${forbiddenToken}`);
  }
});

[
  'export function AdminTabCountLabel',
  'export function buildCountedAdminTabItems',
  'admin-tab-count',
].forEach((token) => {
  if (!sources.adminTabs.includes(token)) {
    throw new Error(`Global tab count component guard is missing: ${token}`);
  }
});

[
  'export function AdminTableActionRow',
  'export function AdminTableActionButton',
  'confirm?:',
  '<Popconfirm',
  'type="link"',
  'href={href}',
  'loading={loading}',
  'disabled={disabled}',
  'danger={danger}',
].forEach((token) => {
  if (!sources.adminTableActionRow.includes(token)) {
    throw new Error(`Global table action component guard is missing: ${token}`);
  }
});

[
  'export function AdminSafeMaterialPreview',
  'data-safe-material-preview="metadata-only"',
  'ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY',
  'buildAdminMaterialAccessHref',
  '/api/admin/materials/${encodeURIComponent(materialId)}/open',
  '安全预览待接入',
  '安全入口已接入',
  '类型、大小、上传时间待同步',
].forEach((token) => {
  if (!sources.adminSafeMaterialPreview.includes(token)) {
    throw new Error(`Global safe material preview guard is missing: ${token}`);
  }
});

[
  'export async function GET',
  'NextResponse.redirect(redirectLocation',
  'redirect: \'manual\'',
  '[ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId()',
  '/api/v1/materials/${encodeURIComponent(normalizedMaterialId)}/admin',
].forEach((token) => {
  if (!sources.adminMaterialOpenRoute.includes(token)) {
    throw new Error(`Admin material open route guard is missing: ${token}`);
  }
});

if (sources.adminSafeMaterialPreview.includes('fetch(') || sources.adminSafeMaterialPreview.includes('window.open(')) {
  throw new Error('Safe material preview must not fetch cross-origin redirected material URLs in the browser.');
}

const extractStringLiterals = (source: string) =>
  Array.from(source.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g)).map((match) => match[2]);

[
  sources.disabilityAuditMapper,
  sources.disabilityAuditDisplay,
  sources.disabilityAuditFixture,
  sources.adminSafeMaterialPreview,
].forEach((source, index) => {
  [
    'API',
    'DTO',
    'mock',
    'fallback',
    'env',
    'objectKey',
    'signedUrl',
    'URL',
    '接口',
  ].forEach((forbiddenToken) => {
    extractStringLiterals(source).forEach((copy) => {
      if (copy.includes(forbiddenToken)) {
        throw new Error(`Disability certification UI copy source ${index + 1} must not expose engineering wording: ${forbiddenToken}.`);
      }
    });
  });
});

[
  'fileUrl',
  'objectKey',
  'bucket',
  'signedUrl',
  'secret',
  'internalPath',
].forEach((forbiddenToken) => {
  if (sources.disabilityAuditPage.includes(forbiddenToken)) {
    throw new Error(`Safe material UI must not expose private storage fields: ${forbiddenToken}`);
  }
});

if (sources.adminTableActionRow.includes('icon=')) {
  throw new Error('Global table action button must not render icons.');
}

[
  'cardClassName = \'admin-filter-section-card\'',
  'rowClassName = \'admin-list-filter-row\'',
  '<Form layout="vertical"',
  'formProps',
].forEach((token) => {
  if (!sources.filterCard.includes(token)) {
    throw new Error(`SearchCard must own the shared vertical responsive filter shell: ${token}`);
  }
});

[
  'export function FilterCard',
  '<SearchCard',
  'cardClassName="admin-filter-card"',
  'formProps={{ layout: \'inline\' }}',
  'rowClassName="admin-filter-form"',
].forEach((token) => {
  if (!sources.filterCard.includes(token)) {
    throw new Error(`FilterCard compatibility wrapper must stay backed by SearchCard: ${token}`);
  }
});

[
  'grid-template-columns: repeat(3, minmax(180px, 1fr))',
  'grid-template-columns: repeat(4, minmax(180px, 1fr))',
  'grid-template-columns: repeat(auto-fit',
].forEach((forbiddenToken) => {
  if (globalCss.includes(forbiddenToken)) {
    throw new Error(`Global filter layout must not use stretch-prone grid columns: ${forbiddenToken}`);
  }
});

[
  'companyAuditPage',
  'jobAuditPage',
  'disabilityAuditPage',
  'leadsPage',
].forEach((key) => {
  const source = sources[key as keyof typeof sources];
  const filterToken = source.includes('admin-list-filter-row') ? 'admin-list-filter-row' : 'admin-lead-filter-grid';
  const tabToken = source.includes('<AdminStatusTabs')
    ? '<AdminStatusTabs'
    : source.includes('<AdminCountedTabs')
      ? '<AdminCountedTabs'
      : '<Tabs';

  if (!source.includes('SearchCard') || !source.includes(filterToken)) {
    throw new Error(`${key} must render filters through SearchCard and the shared responsive filter row.`);
  }

  if (source.indexOf(filterToken) > source.indexOf(tabToken)) {
    throw new Error(`${key} must keep search filters above tabs.`);
  }

  if (source.includes('<Card className="admin-filter-section-card"')) {
    throw new Error(`${key} must not inline the filter Card/Form shell after SearchCard adoption.`);
  }
});

[
  'riskPage',
  'rolesPage',
  'logsPage',
  'configsPage',
].forEach((key) => {
  const source = sources[key as keyof typeof sources];

  if (!source.includes('FilterCard') || !source.includes('admin-filter-actions')) {
    throw new Error(`${key} must use the shared FilterCard compatibility wrapper and responsive filter actions.`);
  }
});

[
  'dashboard',
  'companyAudit',
  'jobAudit',
  'disabilityAuditPage',
  'leadActions',
  'riskPage',
  'rolesPage',
  'logsPage',
  'configsPage',
].forEach((key) => {
  const source = sources[key as keyof typeof sources];

  assertTableActionRowsUseSharedButtons(key, source);
});

[
  sources.companyAudit,
  sources.jobAudit,
  sources.disabilityAuditPage,
  sources.leadActions,
  sources.dashboard,
  sources.riskPage,
  sources.rolesPage,
  sources.logsPage,
  sources.configsPage,
].forEach((source, index) => {
  if (!source.includes('AdminTableActionButton')) {
    throw new Error(`Action source ${index + 1} must use AdminTableActionButton.`);
  }
});

[
  sources.companyAudit,
  sources.jobAudit,
  sources.disabilityAuditPage,
  sources.leadActions,
].forEach((source, index) => {
  if (!source.includes('danger')) {
    throw new Error(`Action source ${index + 1} must keep dangerous terminal/reject actions visually red.`);
  }
});

if (!globalCss.includes('.admin-table-actions .ant-space-item') || !globalCss.includes('flex: 0 0 52px')) {
  throw new Error('AdminTableActionRow must keep fixed two-action row sizing.');
}

[
  ['company detail drawer', sources.companyDetailDrawer, 'admin-company-detail-drawer'],
  ['job detail drawer', sources.jobAuditPage, 'admin-job-detail-drawer'],
  ['disability certification detail drawer', sources.disabilityAuditPage, 'admin-review-detail-drawer'],
].forEach(([label, source, drawerClass]) => {
  if (!source.includes(`rootClassName="${drawerClass}"`) || !source.includes('AuditReviewFooter')) {
    throw new Error(`${label} must render footer actions through AuditReviewFooter.`);
  }

  if (source.includes('<Space className="admin-detail-footer"')) {
    throw new Error(`${label} must not inline drawer footer Space after AuditReviewFooter extraction.`);
  }

  if (
    !globalCss.includes(`.${drawerClass} .ant-drawer-footer`) ||
    !globalCss.includes(`.${drawerClass} .admin-detail-footer`)
  ) {
    throw new Error(`${label} must be covered by the shared sticky/center drawer footer CSS.`);
  }
});

[
  'export function AuditReviewFooter',
  'className="admin-detail-footer"',
  'confirm?:',
  '<Popconfirm',
  'loading={action.loading}',
  'disabled={action.disabled}',
  'danger={action.danger}',
].forEach((token) => {
  if (!sources.auditReviewFooter.includes(token)) {
    throw new Error(`AuditReviewFooter must keep shared action policy token: ${token}`);
  }
});

if (sources.auditReviewFooter.includes('icon=')) {
  throw new Error('AuditReviewFooter must not render icon buttons.');
}

[
  ['job audit table', sources.jobAuditTable],
  ['job audit detail drawer', sources.jobAuditPage],
].forEach(([label, source]) => {
  if (!source.includes('确认通过职位发布审核？') || !source.includes('okText: \'通过\'') || !source.includes('cancelText: \'取消\'')) {
    throw new Error(`${label} approve action must keep stable confirmation copy.`);
  }
});

if (!sources.jobAuditPage.includes('Modal.useModal()') || !sources.jobAuditPage.includes('centered: true')) {
  throw new Error('Job audit approve confirmation must use centered Modal confirmation instead of anchored popovers.');
}

if (sources.jobAuditTable.includes('<Popconfirm') || sources.jobAuditTable.includes('confirm={{') || sources.jobAuditPage.includes('confirm: {')) {
  throw new Error('Job audit approve actions must not use anchored Popconfirm after left-bottom drift regression.');
}

if (!sources.jobAuditPage.includes('openApproveConfirm') || !sources.jobAuditTable.includes('onClick={() => onApprove(record)}')) {
  throw new Error('Job audit table and drawer approve actions must route through the shared centered confirmation.');
}

[
  ['company audit page', sources.companyAuditPage],
  ['company detail page', sources.companyDetailPage],
].forEach(([label, source]) => {
  if (!source.includes('Modal.useModal()') || !source.includes('openApproveConfirm') || !source.includes('centered: true')) {
    throw new Error(`${label} approve confirmation must use centered Modal confirmation instead of anchored popovers.`);
  }

  if (!source.includes('确认通过企业入驻审核？') || !source.includes('okText: \'通过\'') || !source.includes('cancelText: \'取消\'')) {
    throw new Error(`${label} approve action must keep stable company confirmation copy.`);
  }
});

if (
  sources.companyAudit.includes('<Popconfirm') ||
  sources.companyAudit.includes('confirm={{') ||
  sources.companyAuditPage.includes('confirm: {') ||
  sources.companyDetailPage.includes('<Popconfirm') ||
  sources.companyDetailPage.includes('confirm: {')
) {
  throw new Error('Company onboarding approve actions must not use anchored Popconfirm after left-bottom drift regression.');
}

if (
  !sources.companyAuditPage.includes('onApprove={openApproveConfirm}') ||
  !sources.companyAudit.includes('onClick={() => onApprove(record)}') ||
  !sources.companyDetailDrawer.includes('onClick: () => onApprove(company)')
) {
  throw new Error('Company onboarding list and drawer approve actions must route through the shared centered confirmation.');
}

[
  ['job detail drawer', sources.jobAuditPage],
  ['disability certification detail drawer', sources.disabilityAuditPage],
].forEach(([label, source]) => {
  if (!source.includes('loading={') || !source.includes('disabled={')) {
    throw new Error(`${label} review actions must freeze submit state with loading and disabled props.`);
  }
});
