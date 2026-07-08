import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  enterpriseSession: 'src/features/enterprise-session/enterprise-session.ts',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  jobsPageRoute: 'src/app/jobs/page.tsx',
  companyPage: 'src/app/company/page.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyStatusCard: 'src/features/enterprise-pages/company/status-steps-card.tsx',
  companyAuditFlags: 'src/features/enterprise-pages/company/company-onboarding-audit-flags.ts',
  companyAdapter: 'src/features/enterprise-pages/company/company-onboarding-adapter.ts',
  companyApiAdapter: 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts',
  navigation: 'src/features/navigation/enterprise-navigation.ts',
  actionPermissionFacade: 'src/features/enterprise-pages/enterprise-action-permission-facade.ts',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobsDialogs: 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx',
  jobsAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  jobsApiClient: 'src/features/enterprise-pages/jobs/job-api-client.ts',
  jobsActions: 'src/features/enterprise-pages/jobs/job-actions.ts',
  jobsMapper: 'src/features/enterprise-pages/jobs/job-mapper.ts',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  publishRouting: 'src/features/enterprise-pages/jobs/job-publish-routing.ts',
  jobCreateRoute: 'src/app/jobs/new/page.tsx',
  jobEditRoute: 'src/app/jobs/[jobId]/edit/page.tsx',
  addressPicker: 'src/features/enterprise-pages/jobs/job-address-picker.tsx',
  salaryRange: 'src/features/enterprise-pages/jobs/job-salary-range-fields.tsx',
  addressDialogs: 'src/features/enterprise-pages/jobs-management-board.addresses.tsx',
  globalsCss: 'src/app/globals.css',
  typecheck: 'src/features/enterprise-pages/jobs-management-board.typecheck.ts',
  realApiSmoke: 'scripts/verify-job-real-api-smoke.mjs',
  sharedStandardJobCatalog: '../../packages/shared-kernel/src/enums/standard-job-catalog.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

function assertEntryPairs(entries, helperName) {
  if (!Array.isArray(entries) || !entries.every((entry) => Array.isArray(entry) && entry.length === 2)) {
    throw new Error(`${helperName} expects [name, content] entry pairs.`);
  }
}

function pushForbiddenTokenViolations(violationsList, entries, forbiddenTokens, messageBuilder) {
  assertEntryPairs(entries, 'pushForbiddenTokenViolations');
  if (!Array.isArray(violationsList)) {
    throw new Error('pushForbiddenTokenViolations expects a mutable violations array as the first argument.');
  }
  for (const forbiddenToken of forbiddenTokens) {
    for (const [name, content] of entries) {
      if (content.includes(forbiddenToken)) {
        const violation = messageBuilder(name, forbiddenToken, content);
        if (violation) {
          violationsList.push(violation);
        }
      }
    }
  }
}

for (const [name, content] of [
  ['company-profile-board.tsx', source.companyBoard],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.publishPage],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  if (content.includes('fetch(') || content.includes('XMLHttpRequest')) {
    violations.push(`${name} must not directly request APIs; use page adapters/facades.`);
  }
}

for (const requiredToken of [
  'enableThirdPartyVerification: false',
  'review.status === CompanyAuthStatus.RiskReview',
  'CompanyAuthStatus.PlatformPending',
  '等待平台审核',
  '当前流程不需要第三方认证',
]) {
  if (!source.companyAuditFlags.includes(requiredToken)) {
    violations.push(`company-onboarding-audit-flags.ts must keep company certification boundary "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'risk_review',
  '风控复核',
]) {
  for (const [name, content] of [
    ['company-profile-board.tsx', source.companyBoard],
    ['company/page.tsx', source.companyPage],
    ['jobs-management-board.tsx', source.jobsBoard],
    ['job-publish-page.tsx', source.publishPage],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose "${forbiddenToken}" as enterprise onboarding main flow.`);
    }
  }
}

if (!source.jobsBoard.includes('messageApi.warning(enterpriseJobCertificationRequiredMessage)')) {
  violations.push('jobs-management-board.tsx must keep publish entry auth interception copy "请先完成企业认证".');
}

if (!source.jobsBoard.includes('router.push(ENTERPRISE_JOB_CREATE_ROUTE)')) {
  violations.push('jobs-management-board.tsx must keep publish entry routed to the standalone /jobs/new page.');
}

if (source.jobsBoard.includes('setEditorOpen(') || source.jobsBoard.includes('<JobEditorFormContent')) {
  violations.push('jobs-management-board.tsx must not restore publish/edit drawer form flow.');
}

for (const requiredToken of [
  'options: { showErrorMessage?: boolean } = {}',
  'return true;',
  'return false;',
  'const refreshed = await loadJobs(queryForm.getFieldsValue(true), { showErrorMessage: false });',
  "messageApi.warning('操作已执行，列表刷新失败，请稍后重试')",
  "messageApi.success(action === 'delete' ? '职位已删除' : `${actionLabelMap[action]}成功`)",
]) {
  if (!source.jobsBoard.includes(requiredToken)) {
    violations.push(`jobs-management-board.tsx must keep action refresh feedback token "${requiredToken}".`);
  }
}

if (
  source.jobsBoard.indexOf('const refreshed = await loadJobs(queryForm.getFieldsValue(true), { showErrorMessage: false });')
  > source.jobsBoard.indexOf("messageApi.success(action === 'delete' ? '职位已删除' : `${actionLabelMap[action]}成功`)")
) {
  violations.push('jobs-management-board.tsx must refresh jobs before showing action success feedback.');
}

for (const requiredToken of [
  "not_published: { label: '待上架'",
  "published: { label: '已上架'",
  "offline: { label: '已下架'",
  "published: '已上架'",
  "pending_or_offline: '待上架/已下架'",
  "return job.publishStatus === 'published';",
]) {
  if (!source.jobsConfig.includes(requiredToken)) {
    violations.push(`jobs-management-board.config.tsx must keep publish-visibility token "${requiredToken}".`);
  }
}

if (!source.jobsConfig.includes("description=\"下架后小程序端将不再展示该职位。\"")) {
  violations.push('jobs-management-board.config.tsx must keep miniapp visibility copy only on the unpublish confirmation path.');
}

pushForbiddenTokenViolations(
  violations,
  [
    ['jobs-management-board.tsx', source.jobsBoard],
    ['jobs-management-board.config.tsx', source.jobsConfig],
    ['job-publish-page.tsx', source.publishPage],
    ['jobs-management-board.dialogs.tsx', source.jobsDialogs],
  ],
  ['小程序可见', '公开列表可见', '上架成功', '公开可见'],
  (name, forbiddenToken) => {
    const unpublishOnlyDisclosure =
      name === 'jobs-management-board.config.tsx'
      && forbiddenToken === '小程序可见'
      && source.jobsConfig.includes("description=\"下架后小程序端将不再展示该职位。\"");
    return unpublishOnlyDisclosure
      ? null
      : `${name} must not expose publish/miniapp visibility copy "${forbiddenToken}" outside adapter-backed published state flows.`;
  },
);

for (const forbiddenToken of [
  '模拟职位',
  'mock职位',
  'fallback职位',
  'mock 可见',
  'fallback 可见',
  '模拟上架成功',
]) {
  for (const [name, content] of [
    ['job-management-adapter.ts', source.jobsAdapter],
    ['jobs-management-board.tsx', source.jobsBoard],
    ['jobs-management-board.config.tsx', source.jobsConfig],
    ['job-publish-page.tsx', source.publishPage],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not combine mock/fallback job copy with misleading miniapp visibility token "${forbiddenToken}".`);
    }
  }
}

for (const requiredToken of [
  "const apiBase = process.env.ENTERPRISE_JOB_REAL_API_BASE ?? 'http://127.0.0.1:3001/api/v1';",
  "const acceptanceUrl = process.env.ENTERPRISE_JOB_ACCEPTANCE_URL ?? 'http://127.0.0.1:3002/jobs';",
  '/enterprise/jobs/drafts',
  '/enterprise/jobs?page=1&pageSize=20',
  '/admin/job-posting-audit-tasks/',
  '/publish',
  '/health',
  'API 3001 不可达，企业端真实 smoke 未执行',
  'process.exitCode = 1;',
  'mock fallback.',
]) {
  if (!source.realApiSmoke.includes(requiredToken)) {
    violations.push(`verify-job-real-api-smoke.mjs must keep real API smoke token "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'mockJobs',
  'shouldFallbackToMockJobs(',
  'Enterprise job real API smoke passed.\\nDone',
]) {
  if (source.realApiSmoke.includes(forbiddenToken)) {
    violations.push(`verify-job-real-api-smoke.mjs must not rely on mock fallback or completion-only shortcuts via "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  "id: 'company-1'",
  "id: 'account-hr'",
  'authStatus: CompanyAuthStatus.Approved',
]) {
  if (!source.enterpriseSession.includes(requiredToken)) {
    violations.push(`enterprise-session.ts must keep default enterprise dev session token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "approved: { auditStatus: 'approved', publishStatus: 'not_published' }",
  "published: { auditStatus: 'approved', publishStatus: 'published' }",
  "if (job.auditStatus === 'approved' && job.publishStatus !== 'published') {",
  "if (job.publishStatus === 'published') {",
]) {
  if (!source.jobsMapper.includes(requiredToken)) {
    violations.push(`job-mapper.ts must keep publish visibility truth token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function resolveJobActionViewModel',
  'type EnterpriseActionPermissionDecision',
  'resolveEnterpriseJobActionPermission({ job, action })',
  'const editAction = resolveJobActionViewModel(row, \'edit\');',
  'const submitAction = resolveJobActionViewModel(row, \'submit_for_review\');',
  'const publishAction = resolveJobActionViewModel(row, \'publish\');',
  'const unpublishAction = resolveJobActionViewModel(row, \'unpublish\');',
  'const deleteAction = resolveJobActionViewModel(row, \'delete\');',
]) {
  if (!source.jobsConfig.includes(requiredToken)) {
    violations.push(`jobs-management-board.config.tsx must keep safe job action view model token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'listEnterpriseStandardJobCatalogFromApi',
  '/enterprise/standard-job-catalog',
  '标准岗位选项暂不可用，请先手动填写职位标题',
]) {
  if (!source.publishPage.includes(requiredToken) && !source.jobsApiClient.includes(requiredToken)) {
    violations.push(`standard job catalog runtime must keep token "${requiredToken}".`);
  }
}

if (source.publishPage.includes('getEnterpriseStandardJobCatalogItemFromApi')) {
  violations.push('job-publish-page.tsx must not issue a second standard job catalog detail request when list data already includes name.');
}

for (const requiredToken of [
  'label="标准岗位"',
  'placeholder="可先选择标准岗位，再补充职位标题"',
  '选择后会自动带入职位标题，后续仍可手动修改。',
  '标准岗位加载中...',
  '未找到符合条件的标准岗位',
]) {
  if (!source.jobsDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.dialogs.tsx must include standard job catalog assist token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export interface StandardJobCatalogItemDto',
  "code: 'OCC-CS-001'",
]) {
  if (!source.sharedStandardJobCatalog.includes(requiredToken)) {
    violations.push(`shared standard job catalog contract must include "${requiredToken}".`);
  }
}

if (!source.typecheck.includes('must not submit occupationCode before API/DTO contract lands')) {
  violations.push('jobs-management-board.typecheck.ts must guard that standard job assist does not submit occupationCode yet.');
}

for (const forbiddenToken of [
  "const canEdit = canRunJobAction(row, 'edit') && row.publishStatus !== 'published';",
  "const canSubmit = canRunJobAction(row, 'submit_for_review');",
  "const canPublish = canRunJobAction(row, 'publish');",
  "const canUnpublish = canRunJobAction(row, 'unpublish');",
  "const canDelete = canRunJobAction(row, 'delete');",
]) {
  if (source.jobsConfig.includes(forbiddenToken)) {
    violations.push(`jobs-management-board.config.tsx must not derive job action button state outside the action view model via "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  "auditStatus: 'platform_pending',",
  "publishStatus: 'not_published',",
  "if (mockJobs[jobIndex].auditStatus !== 'approved') {",
  "publishStatus: 'published',",
  'const message = getNormalizedFallbackErrorMessage(error);',
  "message.includes('fetch failed')",
  "message.includes('failed to fetch')",
  "message.includes('econnrefused')",
  "message.includes('invalid url')",
  'companyId: session.company.id',
  'accountId: session.account.id',
  'companyAuthStatus: session.company.authStatus',
]) {
  if (!source.jobsAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts must keep mock publish visibility boundary "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "job: Pick<EnterpriseJobRecord, 'auditStatus' | 'availableActions' | 'publishStatus'>",
  'enabled ? undefined : input.disabledReason ?? resolveEnterpriseJobDisabledReason(input)',
  "input.action === 'edit' && input.job.publishStatus === 'published'",
  '仅审核通过且待上架/已下架职位可上架',
]) {
  if (!source.actionPermissionFacade?.includes(requiredToken)) {
    violations.push(`enterprise-action-permission-facade.ts must keep job action safe decision token "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  "message.includes('/api/v1/enterprise/jobs')",
  "message.includes('unauthorized')",
  "message.includes('forbidden')",
  "message.includes('status 4')",
  "message.includes('status 5')",
]) {
  if (source.jobsAdapter.includes(forbiddenToken)) {
    violations.push(`job-management-adapter.ts must not fallback to mock jobs for real API errors via "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  "if (getJobApiSource() === 'api') {",
  'return await getEnterpriseJobFromApi(jobId, sessionContext);',
  'return saveEnterpriseJobDraftFromApi(input, sessionContext);',
  'return submitEnterpriseJobForReviewFromApi(jobId, sessionContext);',
  'return publishEnterpriseJobFromApi(jobId, sessionContext);',
  'return unpublishEnterpriseJobFromApi(jobId, sessionContext);',
  'await deleteEnterpriseJobFromApi(jobId, sessionContext);',
]) {
  if (!source.jobsAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts must keep real API write seam token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function buildEnterpriseJobDraftSaveRequest',
  "path: '/enterprise/jobs/drafts'",
  'export function buildEnterpriseJobActionRequest',
  "submit_for_review: 'submit'",
  "publish: 'publish'",
  "unpublish: 'offline'",
  'return executeEnterpriseJobRecordAction(jobId, \'publish\', sessionContext);',
]) {
  if (!source.jobsActions.includes(requiredToken)) {
    violations.push(`job-actions.ts must keep job action contract token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "companyId: 'x-enterprise-session-company-id'",
  "accountId: 'x-enterprise-session-account-id'",
  "companyAuthStatus: 'x-enterprise-session-company-auth-status'",
  '!sessionContext.companyId',
  '!sessionContext.accountId',
  '[enterpriseSessionHeaders.companyId]: sessionContext.companyId',
  '[enterpriseSessionHeaders.accountId]: sessionContext.accountId',
]) {
  if (!source.jobsApiClient.includes(requiredToken)) {
    violations.push(`job-api-client.ts must keep enterprise session header token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'getEnterpriseJob(input.jobId, sessionContext)',
  'setEditingJob(job)',
  'buildEnterpriseJobAddressFromRecord(job)',
  'editorForm.setFieldsValue({',
  'await saveEnterpriseJobDraft(toJobDraftInput(draftValues, editingJob?.jobId), sessionContext)',
  'await submitEnterpriseJobForReview(savedJob.jobId, sessionContext)',
  "messageApi.success('草稿已保存')",
  "messageApi.success('已提交平台审核')",
  "setLoadErrorMessage(error instanceof Error ? error.message : '职位详情暂不可用')",
]) {
  if (!source.publishPage.includes(requiredToken)) {
    violations.push(`job-publish-page.tsx must keep detail/edit closeout seam token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "auditStatus: 'rejected'",
  "availableActions: ['view', 'edit', 'submit_for_review']",
  "rejectReason: '请补充详细工作地址和无障碍办公支持说明。'",
  'rejectReason: undefined',
]) {
  if (!source.jobsAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts must keep reject/edit/resubmit demo token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "row.auditStatus === 'rejected' && row.rejectReason",
  '审核驳回原因：{row.rejectReason}',
]) {
  if (!source.jobsConfig.includes(requiredToken)) {
    violations.push(`jobs-management-board.config.tsx must keep rejected job list feedback token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "detailJob.auditStatus === 'rejected' && detailJob.rejectReason",
  '审核驳回说明',
  '驳回原因',
  'value={detailJob.rejectReason}',
]) {
  if (!source.jobsDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.dialogs.tsx must keep rejected job detail feedback token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'rejectedJobRecord',
  "availableActions: ['view', 'edit', 'submit_for_review']",
  'Enterprise jobs rejected records must remain editable and resubmittable through safe action view model.',
]) {
  if (!source.typecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts must keep rejected edit/resubmit action assertion "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'openPublishPage',
  'router.push(ENTERPRISE_JOB_CREATE_ROUTE)',
  'openDetailDrawer',
  'getEnterpriseJob(job.jobId, sessionContext)',
  'title="职位详情"',
  '<JobDetailDrawerContent detailJob={detailJob} />',
  "messageApi.warning(error instanceof Error ? error.message : '职位操作暂不可用')",
  "const readableError = getReadableJobsBoardError(error, '职位列表暂不可用，请稍后重试');",
  "messageApi.error({ key: 'jobs-load-error', content: readableError })",
]) {
  const content = requiredToken.startsWith('const readableError')
    || requiredToken.startsWith("messageApi.error({ key: 'jobs-load-error'")
    ? source.jobsBoard
    : requiredToken.startsWith('description=')
    ? source.jobsConfig
    : source.jobsBoard;
  const name = requiredToken.startsWith('const readableError')
    || requiredToken.startsWith("messageApi.error({ key: 'jobs-load-error'")
    ? 'jobs-management-board.tsx'
    : requiredToken.startsWith('description=')
    ? 'jobs-management-board.config.tsx'
    : 'jobs-management-board.tsx';
  if (!content.includes(requiredToken)) {
    violations.push(`${name} must keep demo closeout checklist token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function getReadableJobsBoardError(error: unknown, fallback: string)',
  "description={input.listErrorMessage ?? (hasSubmittedFilters ? '暂无符合条件的职位' : '暂无职位数据')}",
  '<Button icon={<ReloadOutlined />} onClick={input.onReload}>',
  '重新加载',
]) {
  if (!source.jobsConfig.includes(requiredToken)) {
    violations.push(`jobs-management-board.config.tsx must keep jobs list empty/error polish token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "messageApi.success('草稿已保存')",
  "messageApi.success('已提交平台审核')",
  "router.push('/jobs')",
  '保存草稿',
  '提交审核',
  '返回职位列表',
  '请选择工作地址',
  "messageApi.warning(error.message)",
]) {
  if (!source.publishPage.includes(requiredToken)) {
    violations.push(`job-publish-page.tsx must keep demo create/edit feedback token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '职位基础信息',
  '薪资信息',
  '地点信息',
  '详情信息',
  '职位详情',
  '暂无职位详情',
  '岗位职责',
  '任职要求',
  '无障碍支持',
]) {
  if (!source.jobsDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.dialogs.tsx must keep demo detail/form section token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "export const ENTERPRISE_JOB_CREATE_ROUTE = '/jobs/new';",
  'return `/jobs/${jobId}/edit`;',
]) {
  if (!source.publishRouting.includes(requiredToken)) {
    violations.push(`job-publish-routing.ts must keep create/edit route token "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['src/app/jobs/new/page.tsx', source.jobCreateRoute],
  ['src/app/jobs/[jobId]/edit/page.tsx', source.jobEditRoute],
]) {
  for (const requiredToken of [
    'ProtectedEnterprisePage',
    'activeHref="/jobs"',
    'requiredPermission={EnterprisePermissionCode.JobView}',
    'EnterpriseJobPublishPage',
  ]) {
    if (!content.includes(requiredToken)) {
      violations.push(`${name} must keep protected enterprise job publish/edit route token "${requiredToken}".`);
    }
  }
}

for (const requiredToken of [
  'ProtectedEnterprisePage',
  'activeHref="/jobs"',
  'requiredPermission={EnterprisePermissionCode.JobView}',
  'JobsManagementBoard',
]) {
  if (!source.jobsPageRoute.includes(requiredToken)) {
    violations.push(`src/app/jobs/page.tsx must keep jobs list route readiness token "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['src/app/jobs/page.tsx', source.jobsPageRoute],
  ['src/app/jobs/new/page.tsx', source.jobCreateRoute],
  ['src/app/jobs/[jobId]/edit/page.tsx', source.jobEditRoute],
]) {
  for (const forbiddenToken of [
    'fetch(',
    'mockJobs',
    'shouldFallbackToMockJobs(',
    'listEnterpriseJobs(',
    'getEnterpriseJob(',
    '小程序一定可见',
    '用户已验收',
    '验收完成',
    '生产闭环完成',
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not pull jobs data/mock fallback/cross-end completion copy directly via "${forbiddenToken}".`);
    }
  }
}

if (!source.jobCreateRoute.includes('mode="create"') || !source.jobEditRoute.includes('mode="edit"')) {
  violations.push('job create/edit routes must keep EnterpriseJobPublishPage mode separation.');
}

pushForbiddenTokenViolations(
  violations,
  [
    ['jobs-management-board.tsx', source.jobsBoard],
    ['jobs-management-board.config.tsx', source.jobsConfig],
    ['jobs-management-board.dialogs.tsx', source.jobsDialogs],
    ['job-publish-page.tsx', source.publishPage],
    ['job-management-adapter.ts', source.jobsAdapter],
    ['job-actions.ts', source.jobsActions],
  ],
  ['小程序一定可见', '用户已验收', '验收通过', '验收完成', '生产闭环完成'],
  (name, forbiddenToken) => `${name} must not expose demo closeout/cross-end completion copy "${forbiddenToken}".`,
);

for (const requiredToken of [
  'Result',
  'title={enterpriseJobCertificationRequiredMessage}',
  '<Link href="/company">去企业认证</Link>',
  'JobAddressPickerDialogs',
  '请选择工作地址',
  '请输入${label}，或勾选薪资面议',
  'salaryNegotiable',
  "{ name: ['salaryRange', 'months'], errors: [] }",
]) {
  if (!source.publishPage.includes(requiredToken) && !source.jobsDialogs.includes(requiredToken)) {
    violations.push(`job publish flow must keep "${requiredToken}".`);
  }
}

if (!source.addressPicker.includes('JobAddressSelectorModal') || !source.addressPicker.includes('JobAddressCreateModal')) {
  violations.push('job-address-picker.tsx must compose selector/create address modals.');
}

if (!source.salaryRange.includes('disabled={input.salaryNegotiable}')) {
  violations.push('job-salary-range-fields.tsx must disable salary range/months when salary is negotiable.');
}

if (source.jobsDialogs.includes('label="薪水月数"') || source.salaryRange.includes('label="薪水月数"')) {
  violations.push('publish form must not show "薪水月数" as a standalone label.');
}

if (source.publishPage.includes('请输入${label}`') || source.salaryRange.includes('请选择薪水月数')) {
  violations.push('publish form validation copy must guide demo users toward salary range or salary negotiable choices.');
}

pushForbiddenTokenViolations(
  violations,
  [
    ['jobs-management-board.dialogs.tsx', source.jobsDialogs],
    ['job-publish-page.tsx', source.publishPage],
  ],
  ['name="headcount"', 'name="benefits"', 'label="招聘人数"', 'label="福利标签"'],
  (name, forbiddenToken) => `${name} must not add headcount/benefits form fields before API/view model contract is stable via "${forbiddenToken}".`,
);

for (const requiredToken of [
  'label="薪资范围"',
  'label: `${value}薪`',
  'name={[\'salaryRange\', \'months\']}',
  '请选择薪资薪数',
]) {
  if (!source.salaryRange.includes(requiredToken)) {
    violations.push(`job-salary-range-fields.tsx must keep salary range/months contract "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '<Radio',
  '使用',
  '新增地址',
  '保存并使用',
]) {
  if (!source.addressDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.addresses.tsx must keep address selector/create modal token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME',
  'ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME',
  'icon={<PlusOutlined />}',
]) {
  if (!source.jobsBoard.includes(requiredToken)) {
    violations.push(`jobs-management-board.tsx must keep publish button tab alignment token "${requiredToken}".`);
  }
}

if (source.globalsCss.includes('background: #eef4ff;') || source.globalsCss.includes('background: #d9e8ff;')) {
  violations.push('enterprise count tab number style must not restore colored badge background.');
}

for (const requiredToken of [
  '账号与管理',
  '账号列表',
  '角色列表',
  'parentHref',
]) {
  if (!source.navigation.includes(requiredToken)) {
    violations.push(`enterprise-navigation.ts must keep account/role breadcrumb/menu contract "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  for (const requiredToken of [
    "fixed: 'right'",
    'enterprise-settings-action-row',
    'resolveEnterpriseSettingsActionPermission',
    'type="link"',
    'danger',
    '停用',
  ]) {
    if (!content.includes(requiredToken)) {
      violations.push(`${name} must keep account/role action column contract "${requiredToken}".`);
    }
  }

  const actionColumn = content.slice(
    content.indexOf("key: 'actions'"),
    content.indexOf('export function'),
  );
  if (actionColumn.includes('icon={<')) {
    violations.push(`${name} must keep table action buttons text-only.`);
  }
}

for (const requiredToken of [
  '.enterprise-settings-action-row',
  'grid-template-columns: repeat(2, minmax(56px, max-content));',
  '.enterprise-settings-action-row .ant-btn-dangerous:not(:disabled)',
]) {
  if (!source.globalsCss.includes(requiredToken)) {
    violations.push(`globals.css must keep settings table action style "${requiredToken}".`);
  }
}

if (!source.typecheck.includes('请先完成企业认证')) {
  violations.push('jobs-management-board.typecheck.ts must keep auth interception copy typecheck.');
}

for (const requiredToken of [
  'approved jobs must remain not_published until publish action succeeds',
  'published jobs must remain the only miniapp-visible publish state',
  'mock draft/pending jobs must not imply miniapp visibility',
]) {
  if (!source.typecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts must keep publish visibility assertion "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.publishPage],
]) {
  for (const requiredToken of [
    'resolveEnterpriseJobCertificationGate',
    'enterpriseJobCertificationRequiredMessage',
    'certificationGateLoading',
  ]) {
    if (!content.includes(requiredToken)) {
      violations.push(`${name} must keep real company onboarding certification gate token "${requiredToken}".`);
    }
  }
}

if (violations.length > 0) {
  console.error('Enterprise company/job publish final guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise company/job publish final guard passed.');
