import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JobStatus } from '@nuanyi/shared-kernel';
import {
  assertPageIsEmpty,
  assertRecord,
  buildBaseUrl,
  type IsolatedApiState,
  isRecord,
  type PageResponse,
  runStep,
  startIsolatedApiServer,
  stopServer,
  type SmokeStep,
  unwrapSuccessData,
  waitForHealth,
} from './demo-smoke-support';

interface DiagnosticItem {
  key: string;
  status: string;
  details?: Record<string, unknown>;
}

interface CompanyOnboardingListItemDto {
  auditTaskId: string;
  authStatus?: string;
}

interface DisabilityAuditListDto {
  items: unknown[];
  pagination: PageResponse<unknown>['pagination'];
  statusCounts: Record<string, number>;
}

interface EnterpriseCompanyOnboardingDto {
  auditTaskId: string;
  authStatus: string;
  rejectReason: string | null;
  company: {
    companyId: string;
  };
}

interface AuditReviewResultDto {
  result: 'approved' | 'rejected';
  authStatus: string;
}

interface JobPostingDto {
  jobId: string;
  auditTaskId?: string;
  title: string;
  status: string;
  rejectReason?: string | null;
}

interface FlowSmokeState extends IsolatedApiState {
  onboardingAuditTaskId?: string;
  jobId?: string;
  jobAuditTaskId?: string;
  uniqueJobTitle: string;
}

interface DemoFlowSmokeOptions {
  host: string;
  port: number;
  titlePrefix: string;
}

const DEFAULT_OPTIONS: DemoFlowSmokeOptions = {
  host: process.env.NUNYI_API_DEMO_FLOW_SMOKE_HOST ?? '127.0.0.1',
  port: Number(process.env.NUNYI_API_DEMO_FLOW_SMOKE_PORT ?? '3218'),
  titlePrefix: process.env.NUNYI_API_DEMO_FLOW_SMOKE_TITLE_PREFIX ?? '空态后演示主链路',
};

const adminHeaders = {
  'x-admin-session-account-id': process.env.NUNYI_API_JOB_DEMO_ADMIN_ACCOUNT_ID ?? 'admin-demo-smoke-reviewer',
};

const enterpriseHeaders = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': process.env.NUNYI_API_DEMO_FLOW_COMPANY_ID ?? 'company-demo-flow',
  'x-enterprise-session-account-id': process.env.NUNYI_API_DEMO_FLOW_ACCOUNT_ID ?? 'enterprise-demo-flow',
};

const enterpriseJobHeaders = {
  ...enterpriseHeaders,
  'x-enterprise-session-company-name': encodeURIComponent(
    process.env.NUNYI_API_DEMO_FLOW_COMPANY_NAME ?? '演示主链路企业',
  ),
  'x-enterprise-session-company-auth-status': 'approved',
};

const enterpriseActionHeaders = {
  'x-enterprise-session-company-id': enterpriseHeaders['x-enterprise-session-company-id'],
  'x-enterprise-session-account-id': enterpriseHeaders['x-enterprise-session-account-id'],
};

export function createDemoFlowAfterEmptyResetSmokeSteps(): SmokeStep<FlowSmokeState>[] {
  return [
    {
      name: 'health',
      method: 'GET',
      path: () => '/api/v1/health',
      assert: (payload) => {
        assertRecord(payload, 'health payload');
        assert.equal(payload.ok, true);
        assert.equal(payload.service, 'nuanyi-api');

        const diagnostics = Array.isArray(payload.diagnostics) ? payload.diagnostics : [];
        const jobPostingPersistence = diagnostics.find(
          (item) => isRecord(item) && item.key === 'jobPosting.persistence',
        ) as DiagnosticItem | undefined;

        assert.ok(jobPostingPersistence, 'health diagnostics should include jobPosting.persistence');
        assert.equal(jobPostingPersistence?.details?.runtimeProvider, 'devFile');
        assert.equal(jobPostingPersistence?.details?.productionReady, false);
      },
    },
    {
      name: 'admin company onboarding list empty',
      method: 'GET',
      path: () => '/api/v1/admin/audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<CompanyOnboardingListItemDto>>(
          payload,
          'admin company onboarding list empty',
        );
        assertPageIsEmpty(list, 'admin company onboarding list empty');
      },
    },
    {
      name: 'admin job audit list empty',
      method: 'GET',
      path: () => '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<unknown>>(payload, 'admin job audit list empty');
        assertPageIsEmpty(list, 'admin job audit list empty');
      },
    },
    {
      name: 'admin disability audit list empty',
      method: 'GET',
      path: () => '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<DisabilityAuditListDto>(payload, 'admin disability audit list empty');
        assert.equal(Array.isArray(list.items), true);
        assert.equal(list.items.length, 0);
        assert.equal(list.pagination.totalItems, 0);
        assert.equal(list.statusCounts.total, 0);
      },
    },
    {
      name: 'miniapp public jobs list empty',
      method: 'GET',
      path: () => '/api/v1/miniapp/jobs?page=1&pageSize=20',
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<unknown>>(payload, 'miniapp public jobs list empty');
        assertPageIsEmpty(list, 'miniapp public jobs list empty');
      },
    },
    {
      name: 'enterprise submit onboarding',
      method: 'POST',
      path: () => '/api/v1/enterprise/company-onboarding-submissions',
      headers: enterpriseHeaders,
      body: () => createCompanyOnboardingPayload(),
      assert: (payload, state) => {
        const current = unwrapSuccessData<EnterpriseCompanyOnboardingDto>(payload, 'enterprise submit onboarding');
        assert.equal(current.authStatus, 'platform_pending');
        assert.equal(current.company.companyId, enterpriseHeaders['x-enterprise-session-company-id']);
        state.onboardingAuditTaskId = current.auditTaskId;
      },
    },
    {
      name: 'admin company onboarding list pending',
      method: 'GET',
      path: () => '/api/v1/admin/audit-tasks?status=platform_pending&page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload, state) => {
        const list = unwrapSuccessData<PageResponse<CompanyOnboardingListItemDto>>(
          payload,
          'admin company onboarding list pending',
        );
        assert.ok(list.items.length > 0);
        const item = list.items.find((entry) => entry.auditTaskId === state.onboardingAuditTaskId);
        assert.ok(item, 'platform pending onboarding list should include submitted company');
        assert.equal(item?.authStatus, 'platform_pending');
      },
    },
    {
      name: 'admin approve onboarding',
      method: 'POST',
      path: (state) => `/api/v1/admin/audit-tasks/${requireState(state.onboardingAuditTaskId, 'onboardingAuditTaskId')}/reviews`,
      headers: {
        ...adminHeaders,
        'content-type': 'application/json',
      },
      body: () => ({
        result: 'approved',
        reviewerId: adminHeaders['x-admin-session-account-id'],
      }),
      assert: (payload) => {
        const result = unwrapSuccessData<AuditReviewResultDto>(payload, 'admin approve onboarding');
        assert.equal(result.result, 'approved');
        assert.equal(result.authStatus, 'approved');
      },
    },
    {
      name: 'enterprise onboarding current approved',
      method: 'GET',
      path: () => '/api/v1/enterprise/company-onboarding',
      headers: enterpriseActionHeaders,
      assert: (payload) => {
        const current = unwrapSuccessData<EnterpriseCompanyOnboardingDto>(payload, 'enterprise onboarding current approved');
        assert.equal(current.authStatus, 'approved');
        assert.equal(current.rejectReason, null);
      },
    },
    {
      name: 'enterprise create draft',
      method: 'POST',
      path: () => '/api/v1/enterprise/jobs/drafts',
      headers: enterpriseJobHeaders,
      body: (state) => createJobPayload(state.uniqueJobTitle),
      assert: (payload, state) => {
        const draft = unwrapSuccessData<JobPostingDto>(payload, 'enterprise create draft');
        assert.equal(draft.title, state.uniqueJobTitle);
        assert.equal(draft.status, JobStatus.Draft);
        state.jobId = draft.jobId;
      },
    },
    {
      name: 'enterprise submit job audit',
      method: 'POST',
      path: (state) => `/api/v1/enterprise/jobs/${requireState(state.jobId, 'jobId')}/submit`,
      headers: enterpriseActionHeaders,
      assert: (payload, state) => {
        const pending = unwrapSuccessData<JobPostingDto>(payload, 'enterprise submit job audit');
        assert.equal(pending.status, JobStatus.PendingAudit);
        assert.ok(pending.auditTaskId);
        state.jobAuditTaskId = pending.auditTaskId;
      },
    },
    {
      name: 'admin job audit list pending',
      method: 'GET',
      path: () => '/api/v1/admin/job-posting-audit-tasks?status=pending_audit&page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload, state) => {
        const list = unwrapSuccessData<PageResponse<JobPostingDto>>(payload, 'admin job audit list pending');
        assert.ok(list.items.length > 0);
        const item = list.items.find((entry) => entry.auditTaskId === state.jobAuditTaskId);
        assert.ok(item, 'platform pending job audit list should include submitted job');
        assert.equal(item?.status, JobStatus.PendingAudit);
      },
    },
    {
      name: 'admin approve job audit',
      method: 'POST',
      path: (state) => `/api/v1/admin/job-posting-audit-tasks/${requireState(state.jobAuditTaskId, 'jobAuditTaskId')}/reviews`,
      headers: {
        ...adminHeaders,
        'content-type': 'application/json',
      },
      body: () => ({
        result: 'approved',
        reviewerId: adminHeaders['x-admin-session-account-id'],
      }),
      assert: (payload) => {
        const approved = unwrapSuccessData<JobPostingDto>(payload, 'admin approve job audit');
        assert.equal(approved.status, JobStatus.Approved);
      },
    },
    {
      name: 'miniapp public list visible',
      method: 'GET',
      path: (state) => `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(state.uniqueJobTitle)}&page=1&pageSize=20`,
      assert: (payload, state) => {
        const list = unwrapSuccessData<PageResponse<JobPostingDto>>(payload, 'miniapp public list visible');
        assert.ok(list.items.length > 0);
        const item = list.items.find((entry) => entry.jobId === state.jobId);
        assert.ok(item, 'miniapp public list should include approved job');
        assert.equal(item?.status, JobStatus.Published);
        assert.equal('rejectReason' in (item ?? {}), false);
      },
    },
    {
      name: 'miniapp public detail visible',
      method: 'GET',
      path: (state) => `/api/v1/miniapp/jobs/${requireState(state.jobId, 'jobId')}`,
      assert: (payload, state) => {
        const detail = unwrapSuccessData<JobPostingDto>(payload, 'miniapp public detail visible');
        assert.equal(detail.jobId, state.jobId);
        assert.equal(detail.status, JobStatus.Published);
        assert.equal(detail.title, state.uniqueJobTitle);
        assert.equal('rejectReason' in detail, false);
      },
    },
  ];
}

export async function runDemoFlowAfterEmptyResetSmoke(
  options: DemoFlowSmokeOptions = DEFAULT_OPTIONS,
): Promise<void> {
  const tempDir = mkdtempSync(join(tmpdir(), 'nuanyi-api-demo-flow-'));
  const steps = createDemoFlowAfterEmptyResetSmokeSteps();
  const state: FlowSmokeState = {
    isolatedPort: options.port,
    storeFilePath: join(tempDir, 'job-posting-demo-flow-store.json'),
    uniqueJobTitle: `${options.titlePrefix} ${Date.now()}`,
  };
  const baseUrl = buildBaseUrl(options.host, state.isolatedPort);
  const server = startDemoFlowApiServer(state);

  try {
    await waitForHealth(baseUrl);

    for (const step of steps) {
      await runStep(baseUrl, step, state);
    }

    console.log(
      `API 演示主链路 smoke 自检通过 (${steps.length} steps, port=${state.isolatedPort}, jobId=${state.jobId})`,
    );
    console.log('注意：这是演示主链路 smoke，不代表生产化闭环。');
  } finally {
    await stopServer(server);
  }
}

function startDemoFlowApiServer(state: FlowSmokeState) {
  return startIsolatedApiServer(state, 'demo-flow-api', {
    NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1',
    NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER: 'devFile',
    NUNYI_API_JOB_POSTING_STORE_FILE: state.storeFilePath,
    NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION: '0',
  });
}

function createCompanyOnboardingPayload() {
  return {
    companyName: process.env.NUNYI_API_DEMO_FLOW_COMPANY_NAME ?? '演示主链路企业',
    companyShortName: '演示链路',
    unifiedSocialCreditCode: '91330106MA7FLOW001',
    legalPersonName: '演示法人',
    companyNature: '民营企业',
    industry: '互联网/软件/信息技术',
    registeredAddress: '浙江省杭州市西湖区演示链路路 1 号',
    accessibilityTags: ['可远程'],
    recruitmentContactName: '演示管理员',
    recruitmentContactMobile: '13800001111',
    landlinePhone: '057188800000',
    contactEmail: 'demo-flow@nuanyi.example',
    businessLicenseFile: {
      fileId: 'demo-flow-business-license',
      fileName: 'business-license-demo-flow.png',
      fileUrl: 'https://assets.example.com/demo-flow/business-license.png',
      mimeType: 'image/png',
    },
  };
}

function createJobPayload(uniqueTitle: string) {
  return {
    title: uniqueTitle,
    salaryMode: 'range',
    salaryRange: {
      min: 6500,
      max: 9500,
      months: 13,
    },
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['演示主链路'],
    accessibilityTags: ['公开可见'],
    description: '用于 empty-reset 后重放企业认证、平台审核、职位公开可见的演示主链路 smoke。',
    workTime: '周一至周五 09:30-18:30',
    benefits: ['五险一金', '年度体检'],
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '演示主链路路 7 号',
    latitude: 30.223344,
    longitude: 120.223344,
  };
}

function requireState(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`missing smoke state: ${name}`);
  }

  return value;
}
if (process.argv[1]?.endsWith('demo-flow-after-empty-reset-smoke.ts')) {
  void runDemoFlowAfterEmptyResetSmoke();
}
