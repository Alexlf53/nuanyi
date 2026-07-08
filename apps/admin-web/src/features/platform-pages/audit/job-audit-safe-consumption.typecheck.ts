import {
  assertContains,
  assertForbiddenPatterns,
  assertNotContains,
  readSource,
} from '../shared/typecheck-source-assertions';

const jobAuditPageSource = readSource('../audit/job-audit-page.tsx');
const jobAuditTableSource = readSource('../audit/job-audit-table.tsx');
const jobAuditLogDrawerSource = readSource('../audit/job-audit-log-drawer.tsx');
const jobAuditApiSource = readSource('../audit/job-audit-api.ts');
const jobAuditClientSource = readSource('../audit/job-audit-client.ts');

const guardedPageSources = [
  ['job audit page', jobAuditPageSource],
  ['job audit table', jobAuditTableSource],
  ['job audit log drawer', jobAuditLogDrawerSource],
] as const;

const rawPermissionForbiddenPatterns = [
  /diagnostics/u,
  /runtimeEnforced/u,
  /productionReady/u,
  /statusCode/u,
  /permissionCode/u,
  /PermissionCode/u,
  /policySource/u,
  /session\.permissions/u,
  /permissions\.includes/u,
  /session\.roles/u,
  /internalRoleMap/u,
  /messageApi\.error\(error/u,
  /messageApi\.error\(String\(/u,
  /messageApi\.error\(error\?\.message/u,
  /messageApi\.error\(raw/u,
] as const;

guardedPageSources.forEach(([label, source]) => {
  assertForbiddenPatterns(label, source, rawPermissionForbiddenPatterns);
});

guardedPageSources.forEach(([label, source]) => {
  ['mock', 'fixture', 'fallback'].forEach((forbiddenToken) => {
    assertNotContains(label, source, forbiddenToken);
  });
});

[
  ['job audit page', jobAuditPageSource, 'getReviewErrorMessage(error)'],
  ['job audit page', jobAuditPageSource, 'getListErrorMessage(error)'],
  ['job audit page', jobAuditPageSource, 'getLogErrorMessage(error)'],
  ['job audit page', jobAuditPageSource, 'messageApi.success(`${job.jobTitle} 已通过`)'],
  ['job audit page', jobAuditPageSource, 'messageApi.warning(`${rejectingJob.jobTitle} 已驳回`)'],
  ['job audit page', jobAuditPageSource, 'messageApi.error(errorMessage)'],
  ['job audit page', jobAuditPageSource, 'messageApi.error(getListErrorMessage(error))'],
  ['job audit page', jobAuditPageSource, 'messageApi.error(getLogErrorMessage(error))'],
  ['job audit page', jobAuditPageSource, 'await refreshRows()'],
  ['job audit page', jobAuditPageSource, 'void refreshRows(false)'],
  ['job audit page', jobAuditPageSource, 'const refreshAuditState = useCallback('],
  ['job audit page', jobAuditPageSource, 'refreshTabCounts(),'],
  ['job audit page detail retry copy', jobAuditPageSource, 'detailErrorMessage'],
  ['job audit page detail retry action', jobAuditPageSource, '重新拉取'],
  ['job audit page approve confirm', jobAuditPageSource, "title: '确认通过职位发布审核？'"],
  ['job audit page reject modal title', jobAuditPageSource, 'title=\"驳回职位发布审核\"'],
  ['job audit page reject required copy', jobAuditPageSource, "message: '请填写驳回原因'"],
  ['job audit page reject max copy', jobAuditPageSource, "message: '驳回原因不能超过 100 字'"],
  ['job audit page reject modal loading', jobAuditPageSource, 'confirmLoading={Boolean(rejectingJob) && reviewingJobAuditTaskId === rejectingJob.auditTaskId}'],
  ['job audit page', jobAuditPageSource, 'await jobAuditApi.approve(job.auditTaskId)'],
  ['job audit page', jobAuditPageSource, 'await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason)'],
  ['job audit page', jobAuditPageSource, 'jobAuditApi.logDetail'],
  ['job audit table', jobAuditTableSource, 'canApproveJob(record.auditStatus)'],
  ['job audit table', jobAuditTableSource, 'canRejectJob(record.auditStatus)'],
  ['job audit table', jobAuditTableSource, '<AdminTableActionRow>'],
  ['job audit table', jobAuditTableSource, '<AdminTableActionButton'],
  ['job audit log drawer', jobAuditLogDrawerSource, 'ReviewLogDrawer'],
  ['job audit api', jobAuditApiSource, 'mapJobPostingAuditTaskForDisplay('],
  ['job audit api', jobAuditApiSource, 'mapJobPostingAuditDetailForDisplay('],
  ['job audit api', jobAuditApiSource, 'mapJobPostingAuditLogForDisplay('],
  ['job audit api', jobAuditApiSource, 'canUseAuditReviewPermission(session)'],
  ['job audit api current standard job field isolation', jobAuditApiSource, 'export function mapJobPostingAuditTaskForDisplay(task: JobPostingAuditTaskDto): JobAuditRow'],
  ['job audit api current standard job field isolation', jobAuditApiSource, 'export function mapJobPostingAuditDetailForDisplay(task: JobPostingAuditTaskDetailDto): JobAuditDetail'],
  ['job audit client', jobAuditClientSource, 'buildReviewRequestInit(result: \'approved\' | \'rejected\', rejectReason?: string)'],
  ['job audit client', jobAuditClientSource, 'body: JSON.stringify({ result, ...(rejectReason ? { rejectReason } : {}) })'],
  ['job audit client', jobAuditClientSource, 'requestJson<JobPostingAuditTaskDto>('],
].forEach(([label, source, requiredToken]) => {
  assertContains(label, source, requiredToken);
});

[
  ['job audit page success copy', jobAuditPageSource, 'messageApi.success(`${job.jobTitle} 已通过`)'],
  ['job audit page reject copy', jobAuditPageSource, 'messageApi.warning(`${rejectingJob.jobTitle} 已驳回`)'],
  ['job audit page review failure copy', jobAuditPageSource, 'messageApi.error(getReviewErrorMessage(error))'],
  ['job audit page list failure copy', jobAuditPageSource, 'messageApi.error(errorMessage)'],
  ['job audit page log failure copy', jobAuditPageSource, 'messageApi.error(getLogErrorMessage(error))'],
  ['job audit page error empty state copy', jobAuditPageSource, '<Text type="secondary">{listErrorMessage}</Text>'],
  ['job audit page empty state copy', jobAuditPageSource, '暂无职位发布审核任务'],
  ['job audit page refresh after approve', jobAuditPageSource, 'await refreshRows()'],
  ['job audit page refresh after reject', jobAuditPageSource, 'await refreshRows()'],
  ['job audit page refresh after failed approve', jobAuditPageSource, 'void refreshRows(false)'],
  ['job audit page refresh after failed reject', jobAuditPageSource, 'void refreshRows(false)'],
  ['job audit page refresh counts after approve', jobAuditPageSource, 'await refreshAuditState()'],
  ['job audit page refresh counts after reject', jobAuditPageSource, 'await refreshAuditState()'],
  ['job audit page refresh counts after failed approve', jobAuditPageSource, 'void refreshAuditState(false)'],
  ['job audit page refresh counts after failed reject', jobAuditPageSource, 'void refreshAuditState(false)'],
  ['job audit page close detail after approve', jobAuditPageSource, 'setIsDetailOpen(false)'],
  ['job audit page close detail after reject', jobAuditPageSource, 'setIsDetailOpen(false)'],
].forEach(([label, source, requiredToken]) => {
  assertContains(label, source, requiredToken);
});

[
  'reviewerId:',
  'reviewerId ',
  'mock',
  'fixture',
  'fallback',
].forEach((forbiddenToken) => {
  assertNotContains(
    'job audit client must not hide real review result behind reviewer body override or local fallback',
    jobAuditClientSource,
    forbiddenToken,
  );
});

[
  'actionExecuted',
  'safeMessage',
  'disabledReason',
  'refreshNeeded',
].forEach((futureSafeField) => {
  assertNotContains(
    'job audit page keeps future action-result seam outside page TSX for now',
    jobAuditPageSource,
    futureSafeField,
  );
});

[
  'pending_audit',
  'audit_rejected',
  'published',
  'offline',
  'approved',
].forEach((rawStatusToken) => {
  assertNotContains(
    'job audit page must not infer approve/reject/listing success from raw backend status strings',
    jobAuditPageSource,
    rawStatusToken,
  );
});

[
  'error.message',
  'error?.message',
  'String(error)',
  'raw backend',
  'permissions.includes',
  'session.permissions',
  'session.roles',
  'permissionCode',
  'role map',
].forEach((forbiddenToken) => {
  assertNotContains(
    'job audit page must not build user-facing review state from raw error or permission fields',
    jobAuditPageSource,
    forbiddenToken,
  );
});

[
  'standardJobCode',
  'standardJobName',
].forEach((forbiddenToken) => {
  guardedPageSources.forEach(([label, source]) => {
    assertNotContains(
      `${label} must keep standard job catalog fields out of direct page consumption until adapter/view model adds a safe display field`,
      source,
      forbiddenToken,
    );
  });
});

[
  'jobTitle: task.title ?? task.jobTitle ?? \'未命名职位\'',
  'jobContent: task.description ?? task.jobDescription ?? task.job_description',
  'workAddress: task.address ?? task.workAddress ?? task.work_address',
].forEach((requiredToken) => {
  assertContains(
    'job audit adapter must keep current detail/list display fields sourced from safe mapped view model keys only',
    jobAuditApiSource,
    requiredToken,
  );
});

[
  'job.standardJobCode',
  'job.standardJobName',
  'task.standardJobCode',
  'task.standardJobName',
  'detail.standardJobCode',
  'detail.standardJobName',
].forEach((forbiddenToken) => {
  assertNotContains(
    'job audit adapter must not directly surface standard job catalog fields into the current page model before an explicit view-model field is added',
    jobAuditPageSource,
    forbiddenToken,
  );
  assertNotContains(
    'job audit table must not directly surface standard job catalog fields into current columns before an explicit view-model field is added',
    jobAuditTableSource,
    forbiddenToken,
  );
  assertNotContains(
    'job audit log drawer must not directly surface standard job catalog fields into current detail summary before an explicit view-model field is added',
    jobAuditLogDrawerSource,
    forbiddenToken,
  );
});
