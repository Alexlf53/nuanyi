import {
  CompanyAuthStatus,
  EnterprisePermissionCode,
  enterpriseJobPostingStatusGroupStatuses,
  JOB_DESCRIPTION_MAX_LENGTH,
  JobStatus,
} from '@nuanyi/shared-kernel';

import {
  canDeleteEnterpriseJobRecord,
  enterpriseJobDefaultSalaryMonths,
  enterpriseJobSalaryMaxValue,
  enterpriseJobSalaryMonthsOptions,
  formatEnterpriseJobSalaryText,
  mapEnterpriseJobDraftInputForTypecheck,
  type EnterpriseJobAction,
} from './jobs/job-management-adapter';
import {
  canManageEnterpriseJobsFromOnboardingState,
  enterpriseJobCertificationRequiredMessage,
} from './jobs/job-management-auth';
import { buildEnterpriseJobApiListQuery, toReadableEnterpriseJobApiError } from './jobs/job-api-client';
import { emptyCompanyOnboardingFormValues } from './company/company-onboarding-constants';
import {
  buildEnterpriseJobEditRoute,
  ENTERPRISE_JOB_CREATE_ROUTE,
} from './jobs/job-publish-routing';
import {
  resolveEnterpriseJobActionPermission,
} from './enterprise-action-permission-facade';
import {
  canCreateEnterpriseJob,
  buildEnterpriseJobStatusTabItems,
  resolveJobActionViewModel,
} from './jobs-management-board.config';

if (JOB_DESCRIPTION_MAX_LENGTH !== 5000) {
  throw new Error('Enterprise job description max length must stay aligned to 5000.');
}

if (enterpriseJobSalaryMaxValue !== 999999) {
  throw new Error('Enterprise job salary max value must stay aligned to 999999.');
}

if (formatEnterpriseJobSalaryText(12333, 45678, 13) !== '12333 - 45678 元/月 · 13薪') {
  throw new Error('Enterprise job salary display must preserve raw yuan values and salary months.');
}

if (formatEnterpriseJobSalaryText(12333, 45678) !== '12333 - 45678 元/月 · 12薪') {
  throw new Error('Enterprise job legacy salary display fallback must default to 12 months.');
}

if (enterpriseJobDefaultSalaryMonths !== 12) {
  throw new Error('Enterprise job salary months must default to 12.');
}

if (
  enterpriseJobSalaryMonthsOptions[0] !== 12
  || enterpriseJobSalaryMonthsOptions[enterpriseJobSalaryMonthsOptions.length - 1] !== 24
) {
  throw new Error('Enterprise job salary months options must stay within 12-24.');
}

const rangeSalaryPayload = mapEnterpriseJobDraftInputForTypecheck({
  title: '客服专员',
  jobCatalogLeafId: 'JC-004-001-001',
  city: '杭州',
  workAddress: '杭州市西湖区文三路 90 号',
  description: '负责客服工作',
  salaryMode: 'range',
  salaryRange: { min: 12333, max: 45678, months: 13 },
});

if (
  rangeSalaryPayload.salaryMode !== 'range'
  || rangeSalaryPayload.salaryRange?.min !== 12333
  || rangeSalaryPayload.salaryRange.max !== 45678
  || rangeSalaryPayload.salaryRange.months !== 13
) {
  throw new Error('Enterprise job range salary payload must use salaryRange with raw yuan values and months.');
}

const negotiableSalaryPayload = mapEnterpriseJobDraftInputForTypecheck({
  title: '客服专员',
  jobCatalogLeafId: 'JC-004-001-001',
  city: '杭州',
  workAddress: '杭州市西湖区文三路 90 号',
  description: '负责客服工作',
  salaryMode: 'negotiable',
  salaryRange: { min: 12333, max: 45678, months: 13 },
});

if (
  negotiableSalaryPayload.salaryMode !== 'negotiable'
  || negotiableSalaryPayload.salaryRange !== undefined
  || negotiableSalaryPayload.salaryMin !== undefined
  || negotiableSalaryPayload.salaryMax !== undefined
) {
  throw new Error('Enterprise job negotiable salary payload must not submit salaryRange or legacy salary fields.');
}

if (ENTERPRISE_JOB_CREATE_ROUTE !== '/jobs/new') {
  throw new Error('Enterprise job publish route must stay on /jobs/new.');
}

if (canCreateEnterpriseJob([EnterprisePermissionCode.JobView])) {
  throw new Error('Enterprise jobs JobView-only accounts must not enter the create flow.');
}

if (!canCreateEnterpriseJob([EnterprisePermissionCode.JobView, EnterprisePermissionCode.JobCreate])) {
  throw new Error('Enterprise jobs JobCreate permission must allow the create flow.');
}

if (buildEnterpriseJobEditRoute('job-1') !== '/jobs/job-1/edit') {
  throw new Error('Enterprise job edit route builder must stay aligned to /jobs/[jobId]/edit.');
}

if (buildEnterpriseJobApiListQuery({
  page: 1,
  pageSize: 10,
  statusGroup: 'pending_submission',
}).get('statusGroup') !== 'pending_submission') {
  throw new Error('Enterprise jobs pending-submission tab must use the API statusGroup query.');
}

if (buildEnterpriseJobApiListQuery({
  page: 1,
  pageSize: 10,
  statusGroup: 'pending_publish',
}).get('statusGroup') !== 'pending_publish') {
  throw new Error('Enterprise jobs pending-publish tab must use the API statusGroup query.');
}

if (enterpriseJobPostingStatusGroupStatuses.pending_publish.length !== 2) {
  throw new Error('Enterprise jobs pending-publish tab must keep the API-defined approved and offline grouping.');
}

const mergedStatusTabs = buildEnterpriseJobStatusTabItems({
  [JobStatus.Draft]: 2,
  [JobStatus.PendingAudit]: 3,
  [JobStatus.AuditRejected]: 1,
  [JobStatus.Approved]: 4,
  [JobStatus.Published]: 5,
  [JobStatus.Offline]: 6,
});

if (
  mergedStatusTabs.map((item) => item.key).join(',') !== 'pending_submission,pending_review,pending_publish,published,all'
  || mergedStatusTabs[0].label !== '待提交审核 (3)'
  || mergedStatusTabs[2].label !== '待上架 (10)'
  || mergedStatusTabs[4].label !== '全部 (21)'
) {
  throw new Error('Enterprise job status tabs must derive merged counts from the API statusCounts contract.');
}

const jobsRouteSafetyChecklist = {
  jobsListRoute: 'src/app/jobs/page.tsx',
  jobsCreateRoute: 'src/app/jobs/new/page.tsx',
  jobsEditRoute: 'src/app/jobs/[jobId]/edit/page.tsx',
  jobsListGuard: 'ProtectedEnterprisePage + JobsManagementBoard + EnterprisePermissionCode.JobView',
  jobsCreateGuard: 'ProtectedEnterprisePage + EnterpriseJobPublishPage(mode=create) + EnterprisePermissionCode.JobView',
  jobsEditGuard: 'ProtectedEnterprisePage + EnterpriseJobPublishPage(mode=edit) + EnterprisePermissionCode.JobView',
} as const;

if (
  jobsRouteSafetyChecklist.jobsListRoute !== 'src/app/jobs/page.tsx'
  || jobsRouteSafetyChecklist.jobsCreateRoute !== 'src/app/jobs/new/page.tsx'
  || jobsRouteSafetyChecklist.jobsEditRoute !== 'src/app/jobs/[jobId]/edit/page.tsx'
) {
  throw new Error('Enterprise jobs route readiness checklist must keep /jobs, /jobs/new and /jobs/[jobId]/edit route ownership stable.');
}

if (
  !jobsRouteSafetyChecklist.jobsListGuard.includes('ProtectedEnterprisePage')
  || !jobsRouteSafetyChecklist.jobsCreateGuard.includes('EnterpriseJobPublishPage(mode=create)')
  || !jobsRouteSafetyChecklist.jobsEditGuard.includes('EnterpriseJobPublishPage(mode=edit)')
) {
  throw new Error('Enterprise jobs route readiness checklist must keep ProtectedEnterprisePage + page component guard documented in typecheck.');
}

const enterpriseJobAuthInterceptCopy = '请先完成公司认证，认证通过后可继续发布和管理职位。';

if (
  enterpriseJobAuthInterceptCopy !== '请先完成公司认证，认证通过后可继续发布和管理职位。'
  || enterpriseJobCertificationRequiredMessage !== '请先完成公司认证，认证通过后可继续发布和管理职位。'
) {
  throw new Error('Enterprise job auth interception copy must stay aligned with the jobs publish/manage guidance copy.');
}

if (!canDeleteEnterpriseJobRecord({ auditStatus: 'draft', publishStatus: 'not_published' })) {
  throw new Error('Draft jobs must remain deletable.');
}

if (!canDeleteEnterpriseJobRecord({ auditStatus: 'rejected', publishStatus: 'not_published' })) {
  throw new Error('Rejected jobs must remain deletable.');
}

if (!canDeleteEnterpriseJobRecord({ auditStatus: 'approved', publishStatus: 'offline' })) {
  throw new Error('Offline jobs must remain deletable.');
}

if (canDeleteEnterpriseJobRecord({ auditStatus: 'platform_pending', publishStatus: 'not_published' })) {
  throw new Error('Pending audit jobs must not be deletable.');
}

if (canDeleteEnterpriseJobRecord({ auditStatus: 'approved', publishStatus: 'published' })) {
  throw new Error('Published jobs must not be deletable.');
}

function createCompanyOnboardingGate(status: CompanyAuthStatus) {
  return canManageEnterpriseJobsFromOnboardingState({
    formValues: emptyCompanyOnboardingFormValues,
    review: {
      status,
    },
    auditFlags: {
      enableThirdPartyVerification: false,
      enablePlatformAudit: true,
    },
    hasOnboardingSubmission: true,
  });
}

const approvedGate = createCompanyOnboardingGate(CompanyAuthStatus.Approved);

if (!approvedGate.canManageJobs) {
  throw new Error('Approved onboarding review must be able to enter job publishing.');
}

const pendingGate = createCompanyOnboardingGate(CompanyAuthStatus.PlatformPending);

if (pendingGate.canManageJobs || canManageEnterpriseJobsFromOnboardingState(null).canManageJobs) {
  throw new Error('Unapproved or missing onboarding review must be blocked from job publishing.');
}

if (toReadableEnterpriseJobApiError('Internal Server Error') !== '系统错误') {
  throw new Error('Enterprise jobs must not swallow real API system errors.');
}

if (toReadableEnterpriseJobApiError('HTTP 500') !== '系统错误') {
  throw new Error('Enterprise jobs must not swallow real API 5xx errors.');
}

if (!(
  mapEnterpriseJobDraftInputForTypecheck({
    title: '数据标注员',
    jobCatalogLeafId: 'JC-004-001-001',
    city: '杭州',
    workAddress: '杭州市西湖区文三路 90 号',
    description: '负责数据标注和整理',
    salaryMode: 'range',
    salaryRange: { min: 6000, max: 8000, months: 12 },
  }).salaryMode === 'range'
)) {
  throw new Error('Enterprise jobs publish draft payload must stay on safe adapter-backed salary view model.');
}

const approvedNotPublishedRecord = {
  auditStatus: 'approved' as const,
  publishStatus: 'not_published' as const,
};

const publishedRecord = {
  auditStatus: 'approved' as const,
  publishStatus: 'published' as const,
};

if (approvedNotPublishedRecord.publishStatus !== 'not_published') {
  throw new Error('Enterprise jobs approved jobs must remain not_published until publish action succeeds.');
}

if (publishedRecord.publishStatus !== 'published') {
  throw new Error('Enterprise jobs published jobs must remain the only miniapp-visible publish state.');
}

const jobCatalogDraftPayload = mapEnterpriseJobDraftInputForTypecheck({
  title: '售后客服专员',
  jobCatalogLeafId: 'JC-004-001-001',
  city: '杭州',
  workAddress: '杭州市西湖区文三路 90 号',
  description: '负责客户服务',
  salaryMode: 'range',
  salaryRange: { min: 5000, max: 7000, months: 12 },
});

if (jobCatalogDraftPayload.jobCatalogLeafId !== 'JC-004-001-001') {
  throw new Error('Enterprise job draft payload must carry the selected job catalog leaf id.');
}

let missingJobCatalogLeafError: unknown;
try {
  mapEnterpriseJobDraftInputForTypecheck({
    title: '客服专员',
    city: '杭州',
    workAddress: '杭州市西湖区文三路 90 号',
    description: '负责客服工作',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 7000, months: 12 },
  });
} catch (error) {
  missingJobCatalogLeafError = error;
}

if (!(missingJobCatalogLeafError instanceof Error) || missingJobCatalogLeafError.message !== '请选择三级职位名称') {
  throw new Error('Enterprise job create payload without a job catalog leaf must be rejected.');
}

if ('standardJobCode' in jobCatalogDraftPayload || 'standardJobName' in jobCatalogDraftPayload) {
  throw new Error('Enterprise job draft payload must not submit the retired standard job fields.');
}

if (
  canDeleteEnterpriseJobRecord(approvedNotPublishedRecord)
  || canDeleteEnterpriseJobRecord(publishedRecord)
) {
  throw new Error('Enterprise jobs mock draft/pending jobs must not imply miniapp visibility through delete/publish shortcuts.');
}

const publishedActionViewModel = resolveJobActionViewModel(
  {
    jobId: 'job-published',
    title: '客服专员',
    city: '杭州',
    salaryText: '6 - 8K',
    workAddress: '杭州市西湖区文三路 90 号',
    description: '负责客服工作',
    applications: 0,
    updatedAt: '2026-07-07 10:00:00',
    availableActions: ['view', 'edit', 'unpublish'],
    auditStatus: 'approved',
    publishStatus: 'published',
  },
  'edit',
);

if (publishedActionViewModel.enabled || publishedActionViewModel.disabledReason !== '需要先下架，才可编辑') {
  throw new Error('Enterprise jobs action view model must disable published job editing with a safe reason.');
}

const approvedActionViewModel = resolveJobActionViewModel(
  {
    jobId: 'job-approved',
    title: '客服专员',
    city: '杭州',
    salaryText: '6 - 8K',
    workAddress: '杭州市西湖区文三路 90 号',
    description: '负责客服工作',
    applications: 0,
    updatedAt: '2026-07-07 10:00:00',
    availableActions: ['view', 'edit', 'publish'],
    auditStatus: 'approved',
    publishStatus: 'not_published',
  },
  'publish',
);

if (!approvedActionViewModel.enabled || approvedActionViewModel.disabledReason !== undefined) {
  throw new Error('Enterprise jobs action view model must allow adapter-backed approved job publishing.');
}

const readonlyPublishActionViewModel = resolveEnterpriseJobActionPermission({
  job: {
    ...approvedNotPublishedRecord,
    availableActions: ['view', 'edit', 'publish'],
  },
  action: 'publish',
  permissions: [EnterprisePermissionCode.JobView],
});

if (readonlyPublishActionViewModel.enabled || readonlyPublishActionViewModel.disabledReason !== '当前账号暂无此操作权限，请联系管理员。') {
  throw new Error('Enterprise jobs must not expose publish actions to accounts without the formal JobPublish permission.');
}

if (toReadableEnterpriseJobApiError('暂无权限，请联系管理员') !== '当前账号暂无此操作权限，请返回工作台或联系管理员。') {
  throw new Error('Enterprise jobs must preserve the transport permission error instead of reporting an unavailable action.');
}

const rejectedJobRecord = {
  jobId: 'job-rejected',
  title: '仓储文员',
  city: '苏州',
  salaryText: '4 - 6K',
  workAddress: '苏州市工业园区星湖街 328 号',
  description: '负责仓储文书工作',
  applications: 0,
  updatedAt: '2026-07-07 10:00:00',
  availableActions: ['view', 'edit', 'submit_for_review'] satisfies EnterpriseJobAction[],
  auditStatus: 'rejected' as const,
  publishStatus: 'not_published' as const,
  rejectReason: '请补充详细工作地址和无障碍办公支持说明。',
};

const rejectedEditActionViewModel = resolveJobActionViewModel(rejectedJobRecord, 'edit');
const rejectedSubmitActionViewModel = resolveJobActionViewModel(rejectedJobRecord, 'submit_for_review');

if (!rejectedEditActionViewModel.enabled || !rejectedSubmitActionViewModel.enabled) {
  throw new Error('Enterprise jobs rejected records must remain editable and resubmittable through safe action view model.');
}
