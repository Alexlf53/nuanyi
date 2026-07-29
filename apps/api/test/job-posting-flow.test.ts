import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { JobStatus } from '@nuanyi/shared-kernel';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingErrorCode } from '../src/modules/domain/jobs/job-posting.errors';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';
import {
  JobPostingAuditHistoryEntry,
  JobPostingRecord,
  JobPostingRepositoryPort,
  SubmitJobPostingInput,
} from '../src/modules/domain/jobs/job-posting.contracts';
import { EnterpriseJobPostingApplicationService } from '../src/modules/apps/enterprise/jobs/job-posting.application-service';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { MiniappJobPostingApplicationService } from '../src/modules/apps/miniapp/jobs/job-posting.application-service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { MiniappJobRecommendationProfileDomainService } from '../src/modules/domain/applications/miniapp-job-recommendation-profile.domain-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import {
  createJobPrismaData,
  isVisiblePrismaJobRow,
  mapPrismaJobRowToJobPostingRecord,
} from '../src/modules/domain/jobs/job-posting.prisma-mapper';
import {
  createJobPostingPersistenceDecision,
  createJobPostingPrismaRepositoryProviderForMode,
} from '../src/modules/domain/jobs/job-posting.persistence';
import {
  JOB_POSTING_PRISMA_REPOSITORY,
  JobPostingPrismaClient,
  JobPostingPrismaRepository,
  PrismaJobAuditHistoryRowLike,
  PrismaJobAuditTaskRowLike,
  PrismaJobRowLike,
} from '../src/modules/domain/jobs/job-posting.prisma-repository';

const baseInput: SubmitJobPostingInput = {
  companyId: 'company-job-flow',
  companyName: '暖益科技有限公司',
  accountId: 'enterprise-account-job-flow',
  companyAuthStatus: 'approved',
  title: '客服专员',
  salaryMode: 'range',
  salaryMin: 5000,
  salaryMax: 8000,
  salaryRange: {
    min: 5000,
    max: 8000,
    months: 13,
  },
  headcount: 3,
  experienceRequirement: '不限',
  educationRequirement: '大专',
  tags: ['客服'],
  accessibilityTags: ['可远程'],
  description: '负责线上客户咨询和回访。',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  address: '暖益路 88 号',
  latitude: 30.123456,
  longitude: 120.123456,
};

function createService() {
  return new JobPostingDomainService(new JobPostingRepository());
}

function createMiniappService(domainService: JobPostingDomainService) {
  return new MiniappJobPostingApplicationService(
    domainService,
    new ResumeLeadDomainService(),
    {
      async getCurrent() {
        return null;
      },
    } as MiniappJobRecommendationProfileDomainService,
    new MiniappSessionService(),
  );
}

class SpyJobPostingRepository implements JobPostingRepositoryPort {
  constructor(private readonly inner = new JobPostingRepository()) {}

  readonly calls: string[] = [];

  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): JobPostingRecord {
    this.calls.push('save');
    return this.inner.save(job);
  }

  update(job: JobPostingRecord): JobPostingRecord {
    this.calls.push('update');
    return this.inner.update(job);
  }

  createAuditTask(job: JobPostingRecord): JobPostingRecord {
    this.calls.push('createAuditTask');
    return this.inner.createAuditTask(job);
  }

  findById(jobId: string): JobPostingRecord | null {
    this.calls.push('findById');
    return this.inner.findById(jobId);
  }

  findByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    this.calls.push('findByAuditTaskId');
    return this.inner.findByAuditTaskId(auditTaskId);
  }

  findCurrentByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    this.calls.push('findCurrentByAuditTaskId');
    return this.inner.findCurrentByAuditTaskId(auditTaskId);
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    this.calls.push('listByCompany');
    return this.inner.listByCompany(companyId);
  }

  listAuditTasks(status?: JobStatus) {
    this.calls.push('listAuditTasks');
    return this.inner.listAuditTasks(status);
  }

  appendAuditHistory(entry: JobPostingAuditHistoryEntry): void {
    this.calls.push('appendAuditHistory');
    this.inner.appendAuditHistory(entry);
  }

  listAuditHistory(auditTaskId: string): JobPostingAuditHistoryEntry[] {
    this.calls.push('listAuditHistory');
    return this.inner.listAuditHistory(auditTaskId);
  }

  listAuditHistoryByJobId(jobId: string): JobPostingAuditHistoryEntry[] {
    this.calls.push('listAuditHistoryByJobId');
    return this.inner.listAuditHistoryByJobId(jobId);
  }

  delete(jobId: string): void {
    this.calls.push('delete');
    this.inner.delete(jobId);
  }
}

function createPrismaJobRow(overrides: Partial<PrismaJobRowLike> = {}): PrismaJobRowLike {
  const now = new Date('2026-07-01T10:00:00.000Z');

  return {
    id: 'job-prisma-seam',
    jobGroupId: 'job-group-prisma-seam',
    companyId: baseInput.companyId,
    companyName: baseInput.companyName,
    publisherAccountId: baseInput.accountId,
    title: baseInput.title,
    standardJobCode: 'OCC-CS-001',
    standardJobName: '售后客服专员',
    salaryMode: 'range',
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 13,
    headcount: baseInput.headcount,
    experienceRequirement: baseInput.experienceRequirement,
    educationRequirement: baseInput.educationRequirement,
    tags: baseInput.tags,
    accessibilityTags: baseInput.accessibilityTags,
    description: baseInput.description,
    workTime: null,
    benefits: baseInput.benefits,
    province: baseInput.province,
    city: baseInput.city,
    district: baseInput.district ?? null,
    address: baseInput.address,
    latitude: baseInput.latitude,
    longitude: baseInput.longitude,
    status: JobStatus.Published,
    rejectReason: null,
    submittedAt: now,
    reviewedAt: now,
    publishedAt: now,
    offlineAt: null,
    currentAuditTaskId: 'job-posting-audit-prisma-seam',
    latestUpdatedAt: now,
    deletedAt: null,
    archivedAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function createPrismaAuditTaskRow(overrides: Partial<PrismaJobAuditTaskRowLike> = {}): PrismaJobAuditTaskRowLike {
  const now = new Date('2026-07-01T10:00:00.000Z');

  return {
    id: 'job-posting-audit-prisma-seam',
    auditType: 'job_posting',
    jobId: 'job-prisma-seam',
    jobGroupId: 'job-group-prisma-seam',
    companyId: baseInput.companyId,
    companyName: baseInput.companyName,
    title: baseInput.title,
    status: JobStatus.Published,
    rejectReason: null,
    submittedAt: now,
    reviewedAt: now,
    reviewerId: null,
    latestUpdatedAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function createPrismaHistoryRow(overrides: Partial<PrismaJobAuditHistoryRowLike> = {}): PrismaJobAuditHistoryRowLike {
  return {
    auditTaskId: 'job-posting-audit-prisma-seam',
    jobId: 'job-prisma-seam',
    fromStatus: JobStatus.Approved,
    toStatus: JobStatus.Published,
    operation: '企业上架职位',
    operatorId: baseInput.accountId,
    remark: null,
    createdAt: new Date('2026-07-01T10:00:00.000Z'),
    ...overrides,
  };
}

function createPrismaDouble(): JobPostingPrismaClient & { calls: string[]; auditTaskQueryArgs: Record<string, unknown>[] } {
  const calls: string[] = [];
  const auditTaskQueryArgs: Record<string, unknown>[] = [];
  const row = createPrismaJobRow();
  const auditTaskRow = createPrismaAuditTaskRow();
  const historyRow = createPrismaHistoryRow();

  const client = {
    calls,
    auditTaskQueryArgs,
    job: {
      async create(args: Record<string, unknown>) {
        calls.push(`job.create:${JSON.stringify(args).includes('routeKey')}`);
        return row;
      },
      async update(args: Record<string, unknown>) {
        calls.push(`job.update:${JSON.stringify(args).includes('routeKey')}`);
        return row;
      },
      async findFirst(args: Record<string, unknown>) {
        calls.push(`job.findFirst:${JSON.stringify(args).includes('routeKey')}`);
        return row;
      },
      async findMany(args: Record<string, unknown>) {
        calls.push(`job.findMany:${JSON.stringify(args).includes('routeKey')}`);
        return [row];
      },
      async count(args: Record<string, unknown>) {
        calls.push(`job.count:${JSON.stringify(args).includes('routeKey')}`);
        return 1;
      },
    },
    jobAuditTask: {
      async create(args: Record<string, unknown>) {
        calls.push(`jobAuditTask.create:${JSON.stringify(args).includes('routeKey')}`);
        return auditTaskRow;
      },
      async update(args: Record<string, unknown>) {
        calls.push(`jobAuditTask.update:${JSON.stringify(args).includes('routeKey')}`);
        return auditTaskRow;
      },
      async findFirst(args: Record<string, unknown>) {
        calls.push(`jobAuditTask.findFirst:${JSON.stringify(args).includes('routeKey')}`);
        return auditTaskRow;
      },
      async findMany(args: Record<string, unknown>) {
        auditTaskQueryArgs.push(args);
        calls.push(`jobAuditTask.findMany:${JSON.stringify(args).includes('routeKey')}`);
        return args.skip === 40 ? [] : [auditTaskRow];
      },
      async count(args: Record<string, unknown>) {
        auditTaskQueryArgs.push(args);
        calls.push(`jobAuditTask.count:${JSON.stringify(args).includes('routeKey')}`);
        return 1;
      },
    },
    jobAuditHistory: {
      async create(args: Record<string, unknown>) {
        calls.push(`jobAuditHistory.create:${JSON.stringify(args).includes('routeKey')}`);
        return historyRow;
      },
      async findMany(args: Record<string, unknown>) {
        calls.push(`jobAuditHistory.findMany:${JSON.stringify(args).includes('routeKey')}`);
        return [historyRow];
      },
    },
    async $transaction<T>(callback: (tx: JobPostingPrismaClient) => Promise<T>) {
      calls.push('transaction');
      return callback(client);
    },
  };

  return client;
}

function assertDomainError(error: unknown, code: JobPostingErrorCode) {
  assert.ok(error instanceof Error);
  assert.equal((error as { code?: string }).code, code);
}

function assertEnterpriseAdapterFields(job: ReturnType<JobPostingDomainService['saveDraft']>) {
  assert.equal(job.title, baseInput.title);
  assert.equal(typeof job.status, 'string');
  assert.equal(job.description, baseInput.description);
  assert.equal(job.address, baseInput.address);
  assert.equal(job.latitude, baseInput.latitude);
  assert.equal(job.longitude, baseInput.longitude);
  assert.equal(job.companyName, baseInput.companyName);
  assert.equal(typeof job.updatedAt, 'string');
}

function runJobPostingReviewFlow() {
  const service = createService();

  const draft = service.saveDraft(baseInput);
  assert.equal(draft.status, JobStatus.Draft);
  assertEnterpriseAdapterFields(draft);

  const pending = service.submitForAudit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(pending.status, JobStatus.PendingAudit);
  const pendingAuditTasks = service.listAuditTasks({ status: JobStatus.PendingAudit }).items;
  assert.equal(pendingAuditTasks.length, 1);
  assert.equal(pendingAuditTasks[0]?.title, baseInput.title);
  assert.equal(pendingAuditTasks[0]?.status, JobStatus.PendingAudit);
  assert.equal(pendingAuditTasks[0]?.salaryMode, 'range');
  assert.deepEqual(pendingAuditTasks[0]?.salaryRange, { min: 5000, max: 8000, months: 13 });
  assert.equal(pendingAuditTasks[0]?.salaryMonths, 13);
  assert.equal(typeof pendingAuditTasks[0]?.latestUpdatedAt, 'string');
  assert.equal(typeof pendingAuditTasks[0]?.submittedAt, 'string');

  assert.throws(
    () => service.publish(pending.jobId, { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidTransition);
      return true;
    },
  );

  const approved = service.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  assert.equal(approved.status, JobStatus.Approved);

  const published = service.publish(approved.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(published.status, JobStatus.Published);
  const currentAuditTasks = service.listAuditTasks({}).items.filter((task) => task.jobId === published.jobId);
  assert.equal(currentAuditTasks.length, 1);
  assert.equal(currentAuditTasks[0]?.auditTaskId, pending.auditTaskId);
  assert.equal(currentAuditTasks[0]?.status, JobStatus.Approved);
  const approvedAuditTasks = service.listAuditTasks({ status: JobStatus.Approved }).items.filter(
    (task) => task.jobId === published.jobId,
  );
  assert.equal(approvedAuditTasks.length, 1);
  assert.equal(approvedAuditTasks[0]?.status, JobStatus.Approved);
  assert.throws(
    () => service.publish(published.jobId, { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidTransition);
      return true;
    },
  );

  const offline = service.offline(published.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(offline.status, JobStatus.Offline);
  assert.equal(
    service.listAuditTasks({}).items.some((task) => task.jobId === offline.jobId),
    false,
  );

  const republished = service.publish(offline.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(republished.status, JobStatus.Published);

  const histories = (service as unknown as { repository: JobPostingRepository }).repository.listAuditHistoryByJobId(
    republished.jobId,
  );
  const republishHistory = histories.find(
    (entry) => entry.fromStatus === JobStatus.Offline && entry.toStatus === JobStatus.Published,
  );
  assert.equal(republishHistory?.operation, '企业上架职位');

  const logs = service.getLogs(published.auditTaskId ?? '', { page: 1, pageSize: 2 });
  assert.equal(logs.pagination.page, 1);
  assert.equal(logs.pagination.pageSize, 2);
  assert.equal(logs.pagination.totalItems >= 5, true);
  assert.equal(logs.pagination.totalPages >= 3, true);
  assert.equal(logs.logs.length, 2);
}

function runRejectedFlow() {
  const service = createService();
  const draft = service.saveDraft({
    ...baseInput,
    title: '运营助理',
  });
  const pending = service.submitForAudit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });

  const rejected = service.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'rejected',
    rejectReason: '职位描述不完整',
    reviewerId: 'admin-job-reviewer',
  });

  assert.equal(rejected.status, JobStatus.AuditRejected);
  assert.equal(rejected.rejectReason, '职位描述不完整');
}

function runSalaryModeValidation() {
  const service = createService();
  const range = service.saveDraft({
    ...baseInput,
    title: '薪资范围职位',
    salaryMode: 'range',
    salaryMin: 12333,
    salaryMax: 999999,
    salaryRange: { min: 12333, max: 999999, months: 13 },
  });
  assert.equal(range.salaryMode, 'range');
  assert.equal(range.salaryMin, 12333);
  assert.equal(range.salaryMax, 999999);
  assert.equal(range.salaryMonths, 13);
  assert.deepEqual(range.salaryRange, { min: 12333, max: 999999, months: 13 });

  const legacyRange = service.saveDraft({
    ...baseInput,
    title: '旧薪资范围兼容职位',
    salaryMode: 'range',
    salaryRange: undefined,
    salaryMin: 6000,
    salaryMax: 9000,
  });
  assert.equal(legacyRange.salaryMonths, 12);
  assert.deepEqual(legacyRange.salaryRange, { min: 6000, max: 9000, months: 12 });

  const lowerBoundary = service.saveDraft({
    ...baseInput,
    title: '12 薪职位',
    salaryRange: { min: 6000, max: 9000, months: 12 },
  });
  assert.equal(lowerBoundary.salaryMonths, 12);

  const upperBoundary = service.saveDraft({
    ...baseInput,
    title: '24 薪职位',
    salaryRange: { min: 6000, max: 9000, months: 24 },
  });
  assert.equal(upperBoundary.salaryMonths, 24);

  assert.throws(
    () =>
      service.saveDraft({
        ...baseInput,
        salaryMode: 'range',
        salaryRange: { min: 9000, max: 8000, months: 13 },
        salaryMin: 9000,
        salaryMax: 8000,
      }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidSubmission);
      return true;
    },
  );
  assert.throws(
    () =>
      service.saveDraft({
        ...baseInput,
        salaryMode: 'range',
        salaryRange: { min: 1, max: 1000000, months: 13 },
        salaryMin: 1,
        salaryMax: 1000000,
      }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidSubmission);
      return true;
    },
  );
  assert.throws(
    () =>
      service.saveDraft({
        ...baseInput,
        salaryMode: 'range',
        salaryRange: { min: 5000, max: 8000, months: 11 },
      }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidSubmission);
      return true;
    },
  );
  assert.throws(
    () =>
      service.saveDraft({
        ...baseInput,
        salaryMode: 'range',
        salaryRange: { min: 5000, max: 8000, months: 25 },
      }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidSubmission);
      return true;
    },
  );

  const negotiable = service.saveDraft({
    ...baseInput,
    title: '面议职位',
    salaryMode: 'negotiable',
    salaryRange: null,
    salaryMin: null,
    salaryMax: null,
  });
  assert.equal(negotiable.salaryMode, 'negotiable');
  assert.equal(negotiable.salaryMin, null);
  assert.equal(negotiable.salaryMax, null);
  assert.equal(negotiable.salaryMonths, null);
  assert.equal(negotiable.salaryRange, null);

  assert.throws(
    () =>
      service.saveDraft({
        ...baseInput,
        title: '面议但携带薪资范围职位',
        salaryMode: 'negotiable',
        salaryRange: { min: 5000, max: 8000, months: 13 },
        salaryMin: null,
        salaryMax: null,
      }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidSubmission);
      return true;
    },
  );

  const pending = service.submitForAudit(negotiable.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  const auditTask = service.listAuditTasks({ status: JobStatus.PendingAudit }).items.find(
    (item) => item.auditTaskId === pending.auditTaskId,
  );
  assert.equal(auditTask?.salaryMode, 'negotiable');
}

function runCompanyAuthGuard() {
  const service = createService();
  const approved = service.saveDraft({ ...baseInput, companyAuthStatus: 'approved' });
  assert.equal(approved.status, JobStatus.Draft);

  assert.throws(
    () => service.saveDraft({ ...baseInput, companyAuthStatus: 'platform_pending' }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.CompanyNotApproved);
      return true;
    },
  );
}

function runCompanyAuthHeaderBoundary() {
  const service = new EnterpriseJobPostingApplicationService(
    createService(),
    new EnterpriseSessionService(),
  );

  const draft = service.saveDraft(
    {
      companyId: baseInput.companyId,
      accountId: baseInput.accountId,
      companyName: baseInput.companyName,
      companyAuthStatus: 'approved',
    },
    baseInput,
  );
  assert.equal(draft.status, JobStatus.Draft);

  assert.throws(
    () =>
      service.saveDraft(
        {
          companyId: baseInput.companyId,
          accountId: baseInput.accountId,
          companyName: baseInput.companyName,
        },
        baseInput,
      ),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal((error as { status?: number }).status, 409);
      return true;
    },
  );
}

function runLegacyNegotiablePayloadCompatibility() {
  const service = new EnterpriseJobPostingApplicationService(
    createService(),
    new EnterpriseSessionService(),
  );
  const draft = service.saveDraft(
    {
      companyId: baseInput.companyId,
      accountId: baseInput.accountId,
      companyName: baseInput.companyName,
      companyAuthStatus: 'approved',
    },
    {
      title: '时',
      city: '杭州市',
      salaryMin: 0,
      salaryMax: 0,
      salaryNegotiable: true,
      salaryText: '面议',
      workAddress: '暖益路 88 号',
      accessibilityTags: ['无障碍办公'],
      description: '【岗位职责】\n【任职要求】',
      district: '西湖区',
      educationRequirement: '初中及以下',
      experienceRequirement: '应届生',
      province: '浙江省',
    },
  );

  assert.equal(draft.status, JobStatus.Draft);
  assert.equal(draft.salaryMode, 'negotiable');
  assert.equal(draft.salaryMin, null);
  assert.equal(draft.salaryMax, null);
  assert.equal(draft.salaryMonths, null);
  assert.equal(draft.salaryRange, null);
  assert.equal(draft.address, '暖益路 88 号');

  const pending = service.submit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(pending.status, JobStatus.PendingAudit);
  assert.equal(pending.salaryMode, 'negotiable');
  assert.equal(pending.salaryMonths, null);
  assert.equal(pending.salaryRange, null);
}

function runEnterpriseSalaryRangePayloadBoundary() {
  const service = new EnterpriseJobPostingApplicationService(
    createService(),
    new EnterpriseSessionService(),
  );
  const headers = {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
    companyName: baseInput.companyName,
    companyAuthStatus: 'approved',
  };

  const draft = service.saveDraft(headers, {
    ...baseInput,
    salaryMin: undefined,
    salaryMax: undefined,
    salaryRange: { min: 7000, max: 11000, months: 14 },
  });
  assert.equal(draft.salaryMin, 7000);
  assert.equal(draft.salaryMax, 11000);
  assert.equal(draft.salaryMonths, 14);
  assert.deepEqual(draft.salaryRange, { min: 7000, max: 11000, months: 14 });

  assert.throws(
    () =>
      service.saveDraft(headers, {
        ...baseInput,
        salaryMin: undefined,
        salaryMax: undefined,
        salaryRange: { min: 7000, max: 11000, months: 10 },
      }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal((error as { status?: number }).status, 400);
      return true;
    },
  );

  assert.throws(
    () =>
      service.saveDraft(headers, {
        ...baseInput,
        salaryMode: 'negotiable',
        salaryRange: { min: 7000, max: 11000, months: 14 },
        salaryMin: null,
        salaryMax: null,
      }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal((error as { status?: number }).status, 400);
      return true;
    },
  );

  assert.throws(
    () =>
      service.saveDraft(headers, {
        ...baseInput,
        salaryMode: 'negotiable',
        salaryRange: null,
        salaryMin: 5000,
        salaryMax: 8000,
      }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal((error as { status?: number }).status, 400);
      return true;
    },
  );

  assert.throws(
    () =>
      service.saveDraft(headers, {
        ...baseInput,
        salaryMode: 'negotiable',
        salaryRange: null,
        salaryMin: null,
        salaryMax: null,
        salaryMonths: 13,
      }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal((error as { status?: number }).status, 400);
      return true;
    },
  );
}

function runEncodedCompanyNameHeaderCompatibility() {
  const service = new EnterpriseJobPostingApplicationService(
    createService(),
    new EnterpriseSessionService(),
  );
  const draft = service.saveDraft(
    {
      companyId: baseInput.companyId,
      accountId: baseInput.accountId,
      companyName: encodeURIComponent(baseInput.companyName),
      companyAuthStatus: 'approved',
    },
    baseInput,
  );
  assert.equal(draft.companyName, baseInput.companyName);

  const pending = service.submit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(pending.companyName, baseInput.companyName);
}

function runSaveDraftWithJobIdUpdatesCurrentJob() {
  const domainService = createService();
  const service = new EnterpriseJobPostingApplicationService(
    domainService,
    new EnterpriseSessionService(),
  );
  const headers = {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
    companyName: baseInput.companyName,
    companyAuthStatus: 'approved',
  };
  const draft = service.saveDraft(headers, baseInput);
  const updated = service.saveDraft(headers, {
    ...baseInput,
    jobId: draft.jobId,
    title: '更新后的职位',
    city: '宁波市',
    address: '暖益路 99 号',
    workAddress: '暖益路 99 号',
  });

  assert.equal(updated.jobId, draft.jobId);
  assert.equal(updated.jobGroupId, draft.jobGroupId);
  assert.equal(updated.title, '更新后的职位');
  assert.equal(updated.city, '宁波市');
  assert.equal(updated.address, '暖益路 99 号');
  assert.equal(updated.standardJobCode, draft.standardJobCode);
  assert.equal(updated.standardJobName, draft.standardJobName);
  assert.equal(domainService.listByCompany(baseInput.companyId).length, 1);
}

function runEnterpriseJobBoundaryValidation() {
  const service = new EnterpriseJobPostingApplicationService(
    createService(),
    new EnterpriseSessionService(),
  );
  const headers = {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
    companyName: baseInput.companyName,
    companyAuthStatus: 'approved',
  };
  const draft = service.saveDraft(headers, baseInput);

  assert.throws(
    () => service.list({ companyId: baseInput.companyId, accountId: baseInput.accountId }, { page: '0', pageSize: '20' }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位分页参数 page 不合法'));
      return true;
    },
  );
  assert.throws(
    () => service.list({ companyId: baseInput.companyId, accountId: baseInput.accountId }, { page: '1', pageSize: '0' }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位分页参数 pageSize 不合法'));
      return true;
    },
  );
  assert.throws(
    () =>
      service.list(
        { companyId: baseInput.companyId, accountId: baseInput.accountId },
        { page: '1', pageSize: '20', status: 'not-a-real-status' },
      ),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位状态无效'));
      return true;
    },
  );

  assert.throws(
    () =>
      service.saveDraft(headers, {
        ...baseInput,
        title: '   ',
      }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位标题必填'));
      return true;
    },
  );

  assert.throws(
    () => service.submit('   ', { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位标识不能为空'));
      return true;
    },
  );
  assert.throws(
    () => service.publish('   ', { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位标识不能为空'));
      return true;
    },
  );
  assert.throws(
    () => service.offline('   ', { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位标识不能为空'));
      return true;
    },
  );
  assert.throws(
    () => service.delete('   ', { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('职位标识不能为空'));
      return true;
    },
  );

  assert.throws(
    () => service.publish(draft.jobId, { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assert.ok(error instanceof Error);
      assert.ok(error.message.includes('仅审核通过和已下架职位可上架'));
      return true;
    },
  );
}

function runApprovedJobEditGuard() {
  const domainService = createService();
  const service = new EnterpriseJobPostingApplicationService(
    domainService,
    new EnterpriseSessionService(),
  );
  const headers = {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
    companyName: baseInput.companyName,
    companyAuthStatus: 'approved',
  };
  const draft = service.saveDraft(headers, baseInput);
  const pending = service.submit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  const approved = domainService.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });

  assert.throws(
    () =>
      service.saveDraft(headers, {
        ...baseInput,
        jobId: approved.jobId,
        title: '审核通过后编辑职位',
      }),
    (error) => {
      assert.equal((error as { status?: number }).status, 409);
      return true;
    },
  );
  assert.equal(domainService.listByCompany(baseInput.companyId).length, 1);
  assert.equal(domainService.listAuditTasks({}).items.filter((item) => item.jobId === approved.jobId).length, 1);
  assert.equal(domainService.listPublished().some((job) => job.jobId === approved.jobId), false);
}

function runCurrentAuditTaskAndJobLogAggregation() {
  const service = createService();
  const draft = service.saveDraft({
    ...baseInput,
    title: '重复提审职位',
  });
  const firstPending = service.submitForAudit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  const rejected = service.review({
    auditTaskId: firstPending.auditTaskId ?? '',
    result: 'rejected',
    rejectReason: '补充岗位信息',
    reviewerId: 'admin-job-reviewer',
  });
  const secondPending = service.submitForAudit(rejected.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });

  assert.notEqual(firstPending.auditTaskId, secondPending.auditTaskId);
  const currentTasks = service.listAuditTasks({}).items.filter((item) => item.jobId === draft.jobId);
  assert.equal(currentTasks.length, 1);
  assert.equal(currentTasks[0]?.auditTaskId, secondPending.auditTaskId);
  assert.equal(currentTasks[0]?.status, JobStatus.PendingAudit);

  const logsFromCurrentTask = service.getLogs(secondPending.auditTaskId ?? '', { page: 1, pageSize: 10 });
  assert.equal(logsFromCurrentTask.logs.map((log) => log.operation).join('|'), [
    '企业提交职位审核',
    '平台审核驳回',
    '企业提交职位审核',
  ].join('|'));
  assert.equal(logsFromCurrentTask.pagination.totalItems, 3);

  const logsFromOldTask = service.getLogs(firstPending.auditTaskId ?? '', { page: 1, pageSize: 10 });
  assert.equal(logsFromOldTask.pagination.totalItems, 3);
}

function runStaleAuditTaskReviewGuard() {
  const service = createService();
  const draft = service.saveDraft({
    ...baseInput,
    title: '旧审核单不可审核职位',
  });
  const firstPending = service.submitForAudit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  const rejected = service.review({
    auditTaskId: firstPending.auditTaskId ?? '',
    result: 'rejected',
    rejectReason: '补充岗位信息',
    reviewerId: 'admin-job-reviewer',
  });
  const secondPending = service.submitForAudit(rejected.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });

  assert.notEqual(firstPending.auditTaskId, secondPending.auditTaskId);
  assert.throws(
    () =>
      service.review({
        auditTaskId: firstPending.auditTaskId ?? '',
        result: 'approved',
        reviewerId: 'admin-job-reviewer',
      }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.AuditTaskNotFound);
      return true;
    },
  );

  const approved = service.review({
    auditTaskId: secondPending.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  assert.equal(approved.status, JobStatus.Approved);

  const logsFromOldTask = service.getLogs(firstPending.auditTaskId ?? '', { page: 1, pageSize: 10 });
  assert.equal(logsFromOldTask.pagination.totalItems, 4);
}

function runDeleteRules() {
  const service = createService();
  const draft = service.saveDraft({
    ...baseInput,
    title: '待删除草稿',
  });
  service.delete(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.throws(
    () => service.getById(draft.jobId),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.JobNotFound);
      return true;
    },
  );
  assert.equal(service.listByCompany(baseInput.companyId).some((job) => job.jobId === draft.jobId), false);

  const rejectedDraft = service.saveDraft({
    ...baseInput,
    title: '待删除驳回职位',
  });
  const pending = service.submitForAudit(rejectedDraft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  const rejected = service.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'rejected',
    rejectReason: '补充岗位信息',
    reviewerId: 'admin-job-reviewer',
  });
  service.delete(rejected.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.throws(
    () => service.getById(rejected.jobId),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.JobNotFound);
      return true;
    },
  );

  const pendingJob = service.submitForAudit(
    service.saveDraft({
      ...baseInput,
      title: '待审核不可删',
    }).jobId,
    {
      companyId: baseInput.companyId,
      accountId: baseInput.accountId,
    },
  );
  assert.throws(
    () => service.delete(pendingJob.jobId, { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidTransition);
      return true;
    },
  );

  const approvedJob = service.review({
    auditTaskId: pendingJob.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  service.delete(approvedJob.jobId, { companyId: baseInput.companyId, accountId: baseInput.accountId });
  assert.equal(service.listByCompany(baseInput.companyId).some((job) => job.jobId === approvedJob.jobId), false);

  const offlineApprovedJob = service.offline(service.review({
    auditTaskId: service.submitForAudit(
      service.saveDraft({
        ...baseInput,
        title: '审核通过后下架可删',
      }).jobId,
      {
        companyId: baseInput.companyId,
        accountId: baseInput.accountId,
      },
    ).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  }).jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  service.delete(offlineApprovedJob.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.equal(service.listByCompany(baseInput.companyId).some((job) => job.jobId === offlineApprovedJob.jobId), false);

  const publishedApprovedJob = service.review({
    auditTaskId: service.submitForAudit(
      service.saveDraft({
        ...baseInput,
        title: '已上架不可删',
      }).jobId,
      {
        companyId: baseInput.companyId,
        accountId: baseInput.accountId,
      },
    ).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  const publishedJob = service.publish(publishedApprovedJob.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.throws(
    () => service.delete(publishedJob.jobId, { companyId: baseInput.companyId, accountId: baseInput.accountId }),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.InvalidTransition);
      return true;
    },
  );
  const offlineJob = service.offline(publishedJob.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  service.delete(offlineJob.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  assert.throws(
    () => service.getById(offlineJob.jobId),
    (error) => {
      assertDomainError(error, JobPostingErrorCode.JobNotFound);
      return true;
    },
  );
  assert.equal(service.listByCompany(baseInput.companyId).some((job) => job.jobId === offlineJob.jobId), false);
}

function runMiniappPublicJobs() {
  const domainService = createService();
  const miniappService = createMiniappService(domainService);
  const draft = domainService.saveDraft({
    ...baseInput,
    title: '小程序不可见草稿',
  });
  const approved = domainService.review({
    auditTaskId: domainService.submitForAudit(
      domainService.saveDraft({
        ...baseInput,
        title: '小程序审核通过即上架',
      }).jobId,
      { companyId: baseInput.companyId, accountId: baseInput.accountId },
    ).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  const publishApproved = domainService.review({
    auditTaskId: domainService.submitForAudit(
      domainService.saveDraft({
        ...baseInput,
        title: '小程序已上架职位',
      }).jobId,
      { companyId: baseInput.companyId, accountId: baseInput.accountId },
    ).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  const published = domainService.publish(publishApproved.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  const negotiableApproved = domainService.review({
    auditTaskId: domainService.submitForAudit(
      domainService.saveDraft({
        ...baseInput,
        title: '小程序面议职位',
        salaryMode: 'negotiable',
        salaryRange: null,
        salaryMin: null,
        salaryMax: null,
      }).jobId,
      { companyId: baseInput.companyId, accountId: baseInput.accountId },
    ).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });

  const list = miniappService.list({
    page: '1',
    pageSize: '20',
    city: baseInput.city,
  });
  assert.equal(list.items.some((job) => job.jobId === draft.jobId), false);
  assert.equal(list.items.some((job) => job.jobId === approved.jobId), true);
  assert.equal(list.items.some((job) => job.jobId === published.jobId), true);
  assert.equal(list.items.some((job) => job.jobId === negotiableApproved.jobId), true);
  assert.equal(list.items.find((job) => job.jobId === approved.jobId)?.status, JobStatus.Published);
  assert.equal(
    list.items.find((job) => job.jobId === negotiableApproved.jobId)?.salaryMode,
    'negotiable',
  );
  assert.equal(list.items.find((job) => job.jobId === negotiableApproved.jobId)?.salaryMin, null);
  assert.equal(list.items.find((job) => job.jobId === negotiableApproved.jobId)?.salaryMax, null);
  assert.equal(list.items.find((job) => job.jobId === negotiableApproved.jobId)?.salaryMonths, null);
  assert.equal(list.items.find((job) => job.jobId === negotiableApproved.jobId)?.salaryRange, null);

  const detail = miniappService.get(approved.jobId);
  assert.equal(detail.jobId, approved.jobId);
  assert.equal(detail.status, JobStatus.Published);
  assert.equal(detail.headcount, baseInput.headcount);
  assert.deepEqual(detail.salaryRange, { min: 5000, max: 8000, months: 13 });
  assert.equal(detail.workTime ?? null, null);
  assert.deepEqual(detail.benefits, []);
  assert.equal(detail.companyDescription ?? null, null);
  assert.equal('auditTaskId' in detail, false);
  assert.equal('rejectReason' in detail, false);

  assert.throws(
    () => miniappService.get(draft.jobId),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal((error as { status?: number }).status, 404);
      return true;
    },
  );
}

function runEnterprisePublishedJobVisibleToMiniappApplicationService() {
  const domainService = createService();
  const enterpriseService = new EnterpriseJobPostingApplicationService(
    domainService,
    new EnterpriseSessionService(),
  );
  const miniappService = createMiniappService(domainService);
  const headers = {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
    companyName: encodeURIComponent(baseInput.companyName),
    companyAuthStatus: 'approved',
  };
  const draft = enterpriseService.saveDraft(headers, {
    ...baseInput,
    title: '企业端上架后小程序可见',
  });
  const pending = enterpriseService.submit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  domainService.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  const published = enterpriseService.publish(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });

  assert.equal(published.status, JobStatus.Published);

  const list = miniappService.list({
    page: '1',
    pageSize: '20',
    city: baseInput.city,
  });
  const listed = list.items.find((job) => job.jobId === published.jobId);
  assert.equal(listed?.title, '企业端上架后小程序可见');
  assert.equal(listed?.status, JobStatus.Published);

  const detail = miniappService.get(published.jobId);
  assert.equal(detail.jobId, published.jobId);
  assert.equal(detail.status, JobStatus.Published);
  assert.equal(detail.headcount, baseInput.headcount);
  assert.equal(detail.workTime ?? null, null);
  assert.deepEqual(detail.benefits, []);
  assert.equal(detail.companyDescription ?? null, null);
}

function runRepositoryFilePersistenceReloadContract() {
  const storageFilePath = join(mkdtempSync(join(tmpdir(), 'nuanyi-job-posting-reload-')), 'jobs.json');
  const repository = new JobPostingRepository({ storageFilePath });
  const service = new JobPostingDomainService(repository);
  const draft = service.saveDraft({
    ...baseInput,
    companyId: 'company-reload-a',
    title: '重启后仍可见职位',
  });
  const pending = service.submitForAudit(draft.jobId, {
    companyId: 'company-reload-a',
    accountId: baseInput.accountId,
  });
  const approved = service.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });
  const published = service.publish(approved.jobId, {
    companyId: 'company-reload-a',
    accountId: baseInput.accountId,
  });

  const reloadedRepository = new JobPostingRepository({ storageFilePath });
  assert.equal(reloadedRepository.findById(published.jobId)?.title, '重启后仍可见职位');
  assert.equal(reloadedRepository.listByCompany('company-reload-a').some((job) => job.jobId === published.jobId), true);
  assert.equal(reloadedRepository.listPublished().some((job) => job.jobId === published.jobId), true);
  assert.equal(reloadedRepository.findCurrentByAuditTaskId(pending.auditTaskId ?? '')?.jobId, published.jobId);
  assert.equal(reloadedRepository.listAuditHistoryByJobId(published.jobId).at(-1)?.operation, '企业上架职位');

  const next = reloadedRepository.save({
    ...baseInput,
    companyId: 'company-reload-a',
    status: JobStatus.Draft,
    rejectReason: null,
    publisherAccountId: baseInput.accountId,
    createdAt: '2026-07-07T10:00:00.000Z',
    updatedAt: '2026-07-07T10:00:00.000Z',
    latestUpdatedAt: '2026-07-07T10:00:00.000Z',
  });
  assert.notEqual(next.jobId, published.jobId);
  assert.match(next.jobId, /^job-\d+$/);
}

function runMiniappPublicJobsCanonicalRanking() {
  const repository = new JobPostingRepository();
  const domainService = new JobPostingDomainService(repository);
  const miniappService = createMiniappService(domainService);
  const samePublishedAt = '2026-07-07T12:00:00.000Z';
  const olderPublishedAt = '2026-07-07T11:00:00.000Z';

  const older = repository.save({
    ...baseInput,
    title: '排序较早职位',
    companyId: 'company-z',
    status: JobStatus.Published,
    rejectReason: null,
    publisherAccountId: baseInput.accountId,
    createdAt: olderPublishedAt,
    updatedAt: olderPublishedAt,
    latestUpdatedAt: olderPublishedAt,
    publishedAt: olderPublishedAt,
  });
  const sameA = repository.save({
    ...baseInput,
    title: '排序同时间 A',
    companyId: 'company-a',
    status: JobStatus.Published,
    rejectReason: null,
    publisherAccountId: baseInput.accountId,
    createdAt: samePublishedAt,
    updatedAt: samePublishedAt,
    latestUpdatedAt: samePublishedAt,
    publishedAt: samePublishedAt,
  });
  const sameB = repository.save({
    ...baseInput,
    title: '排序同时间 B',
    companyId: 'company-b',
    status: JobStatus.Published,
    rejectReason: null,
    publisherAccountId: baseInput.accountId,
    createdAt: samePublishedAt,
    updatedAt: samePublishedAt,
    latestUpdatedAt: samePublishedAt,
    publishedAt: samePublishedAt,
  });

  assert.deepEqual(
    repository.listPublished().slice(0, 3).map((job) => job.jobId),
    [sameB.jobId, sameA.jobId, older.jobId],
  );
  assert.deepEqual(
    miniappService.list({ page: '1', pageSize: '3', city: baseInput.city }).items.map((job) => job.jobId),
    [sameB.jobId, sameA.jobId, older.jobId],
  );
}

function runRepositoryPortRegression() {
  const repository = new SpyJobPostingRepository();
  const service = new JobPostingDomainService(repository);

  const draft = service.saveDraft(baseInput);
  const pending = service.submitForAudit(draft.jobId, {
    companyId: baseInput.companyId,
    accountId: baseInput.accountId,
  });
  service.review({
    auditTaskId: pending.auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-job-reviewer',
  });

  assert.deepEqual(
    repository.calls.filter((call) => ['save', 'createAuditTask', 'findCurrentByAuditTaskId', 'update'].includes(call)),
    ['save', 'createAuditTask', 'findCurrentByAuditTaskId', 'update'],
  );
}

function runPrismaMapperRegression() {
  const now = new Date('2026-07-01T10:00:00.000Z');
  const negotiableRecord: JobPostingRecord = {
    ...baseInput,
    jobId: 'job-prisma-negotiable',
    jobGroupId: 'job-group-prisma-negotiable',
    salaryMode: 'negotiable',
    salaryRange: null,
    salaryMin: null,
    salaryMax: null,
    salaryMonths: null,
    publisherAccountId: baseInput.accountId,
    status: JobStatus.Published,
    rejectReason: null,
    standardJobCode: 'OCC-CS-001',
    standardJobName: '售后客服专员',
    auditTaskId: 'job-posting-audit-current',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    latestUpdatedAt: now.toISOString(),
    submittedAt: now.toISOString(),
    publishedAt: now.toISOString(),
  };
  const createData = createJobPrismaData(negotiableRecord);

  assert.equal(createData.salaryMode, 'negotiable');
  assert.equal(createData.salaryMin, null);
  assert.equal(createData.salaryMax, null);
  assert.equal(createData.salaryMonths, null);
  assert.equal(createData.currentAuditTaskId, 'job-posting-audit-current');
  assert.equal(createData.standardJobCode, 'OCC-CS-001');
  assert.equal(createData.standardJobName, '售后客服专员');
  assert.equal(createData.createdAt.getTime(), now.getTime());
  assert.equal(createData.updatedAt.getTime(), now.getTime());

  const mapped = mapPrismaJobRowToJobPostingRecord({
    ...createData,
    id: negotiableRecord.jobId,
    latitude: { toString: () => '30.1234560' },
    longitude: { toString: () => '120.1234560' },
    createdAt: now,
    updatedAt: now,
    submittedAt: now,
    reviewedAt: null,
    publishedAt: now,
    offlineAt: null,
    deletedAt: null,
    archivedAt: null,
  });

  assert.equal(mapped.jobId, negotiableRecord.jobId);
  assert.equal(mapped.auditTaskId, 'job-posting-audit-current');
  assert.equal(mapped.standardJobCode, 'OCC-CS-001');
  assert.equal(mapped.standardJobName, '售后客服专员');
  assert.equal(mapped.salaryMode, 'negotiable');
  assert.equal(mapped.salaryMin, null);
  assert.equal(mapped.salaryMax, null);
  assert.equal(mapped.salaryMonths, null);
  assert.equal(mapped.salaryRange, null);
  assert.equal(mapped.latitude, 30.123456);
  assert.equal(mapped.longitude, 120.123456);
  assert.equal(mapped.publishedAt, now.toISOString());
  assert.equal(isVisiblePrismaJobRow({ deletedAt: null, archivedAt: null }), true);
  assert.equal(isVisiblePrismaJobRow({ deletedAt: now, archivedAt: null }), false);
  assert.equal(isVisiblePrismaJobRow({ deletedAt: null, archivedAt: now }), false);
}

function runPrismaSalaryMonthsMapperRegression() {
  const now = new Date('2026-07-01T10:00:00.000Z');
  const rangeRecord: JobPostingRecord = {
    ...baseInput,
    jobId: 'job-prisma-range',
    jobGroupId: 'job-group-prisma-range',
    publisherAccountId: baseInput.accountId,
    status: JobStatus.Published,
    rejectReason: null,
    standardJobCode: 'OCC-CS-001',
    standardJobName: '售后客服专员',
    auditTaskId: 'job-posting-audit-current',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    latestUpdatedAt: now.toISOString(),
    submittedAt: now.toISOString(),
    publishedAt: now.toISOString(),
  };
  const createData = createJobPrismaData(rangeRecord);
  assert.equal(createData.salaryMode, 'range');
  assert.equal(createData.standardJobCode, 'OCC-CS-001');
  assert.equal(createData.standardJobName, '售后客服专员');
  assert.equal(createData.salaryMin, 5000);
  assert.equal(createData.salaryMax, 8000);
  assert.equal(createData.salaryMonths, 13);

  const mapped = mapPrismaJobRowToJobPostingRecord({
    ...createData,
    id: rangeRecord.jobId,
    latitude: { toString: () => '30.1234560' },
    longitude: { toString: () => '120.1234560' },
    createdAt: now,
    updatedAt: now,
    submittedAt: now,
    reviewedAt: null,
    publishedAt: now,
    offlineAt: null,
    deletedAt: null,
    archivedAt: null,
  });
  assert.equal(mapped.salaryMonths, 13);
  assert.equal(mapped.standardJobCode, 'OCC-CS-001');
  assert.equal(mapped.standardJobName, '售后客服专员');
  assert.deepEqual(mapped.salaryRange, { min: 5000, max: 8000, months: 13 });

  const legacyMapped = mapPrismaJobRowToJobPostingRecord({
    ...createData,
    id: 'job-prisma-legacy-range',
    salaryMonths: null,
    latitude: 30.123456,
    longitude: 120.123456,
    createdAt: now,
    updatedAt: now,
    submittedAt: now,
    reviewedAt: null,
    publishedAt: now,
    offlineAt: null,
    deletedAt: null,
    archivedAt: null,
  });
  assert.equal(legacyMapped.salaryMonths, 12);
  assert.deepEqual(legacyMapped.salaryRange, { min: 5000, max: 8000, months: 12 });
}

async function runPrismaRepositorySeamContract() {
  const prisma = createPrismaDouble();
  const repository = createJobPostingPrismaRepositoryProviderForMode(prisma, {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
    DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
  });

  assert.equal(repository instanceof JobPostingPrismaRepository, true);
  assert.equal(repository?.productionReady, false);
  assert.equal(repository?.auditTrailMode, 'seam');
  const auditPage = await repository!.listAuditTasksPage({ status: JobStatus.PendingAudit, page: 2, pageSize: 20 });
  assert.equal(auditPage.total, 1);
  assert.equal(auditPage.items.length, 1);
  assert.deepEqual(prisma.auditTaskQueryArgs[0], {
    where: { auditType: 'job_posting', status: JobStatus.PendingAudit },
    orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }],
    skip: 20,
    take: 20,
  });
  assert.deepEqual(prisma.auditTaskQueryArgs[1], {
    where: { auditType: 'job_posting', status: JobStatus.PendingAudit },
  });
  const emptyPage = await repository!.listAuditTasksPage({ page: 3, pageSize: 20 });
  assert.equal(emptyPage.items.length, 0);
  assert.equal(emptyPage.total, 1);

  assert.equal(
    createJobPostingPrismaRepositoryProviderForMode(prisma, {
      NUNYI_API_PERSISTENCE_MODE: 'auto',
    }),
    null,
  );
  assert.throws(
    () =>
      createJobPostingPrismaRepositoryProviderForMode(undefined, {
        NUNYI_API_PERSISTENCE_MODE: 'prisma',
        DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
      }),
    /Job posting Prisma delegates are incomplete/,
  );

  const saved = await repository?.save({
    ...baseInput,
    status: JobStatus.Draft,
    rejectReason: null,
    publisherAccountId: baseInput.accountId,
    createdAt: '2026-07-01T10:00:00.000Z',
    updatedAt: '2026-07-01T10:00:00.000Z',
    latestUpdatedAt: '2026-07-01T10:00:00.000Z',
  });
  assert.equal(saved?.jobId, 'job-prisma-seam');
  assert.equal(saved?.title, baseInput.title);
  assert.equal(saved?.companyId, baseInput.companyId);
  assert.equal(saved?.status, JobStatus.Published);
  assert.equal(saved?.standardJobCode, 'OCC-CS-001');
  assert.equal(saved?.standardJobName, '售后客服专员');
  assert.deepEqual(saved?.salaryRange, { min: 5000, max: 8000, months: 13 });

  await repository?.update(saved as JobPostingRecord);
  const found = await repository?.findById('job-prisma-seam');
  assert.equal(found?.standardJobCode, 'OCC-CS-001');
  assert.equal(found?.standardJobName, '售后客服专员');
  const companyJobs = await repository?.listByCompany(baseInput.companyId);
  assert.equal(companyJobs?.[0]?.standardJobCode, 'OCC-CS-001');
  assert.equal(companyJobs?.[0]?.standardJobName, '售后客服专员');
  const publishedJobs = await repository?.listPublished();
  assert.equal(publishedJobs?.[0]?.standardJobCode, 'OCC-CS-001');
  assert.equal(publishedJobs?.[0]?.standardJobName, '售后客服专员');
  await repository?.createAuditTask(saved as JobPostingRecord);
  await repository?.appendAuditHistory({
    auditTaskId: 'job-posting-audit-prisma-seam',
    jobId: 'job-prisma-seam',
    fromStatus: JobStatus.Approved,
    toStatus: JobStatus.Published,
    operation: '企业上架职位',
    operatorId: baseInput.accountId,
    remark: null,
    time: '2026-07-01T10:00:00.000Z',
  });
  const histories = await repository?.listAuditHistoryByJobId('job-prisma-seam');
  assert.equal(histories?.[0]?.operation, '企业上架职位');

  assert.deepEqual(
    prisma.calls.filter((call) => call.endsWith(':true')),
    [],
    'job Prisma seam must not pass route keys or permission internals into persistence calls',
  );
  assert.equal(prisma.calls.includes('transaction'), true);
}

function runJobPostingPersistenceDecisionContract() {
  const memoryDecision = createJobPostingPersistenceDecision(undefined, {
    NUNYI_API_PERSISTENCE_MODE: 'memory',
  });
  assert.equal(memoryDecision.runtimeRepository instanceof JobPostingRepository, true);
  assert.equal(memoryDecision.prismaRepository, null);
  assert.deepEqual(memoryDecision.diagnostic, {
    mode: 'memory',
    databaseUrlConfigured: false,
    runtimeProvider: 'memory',
    devFilePersistenceEnabled: false,
    prismaSeamProvider: 'none',
    productionReady: false,
    reason: 'persistence mode forces memory',
  });

  const devFileDecision = createJobPostingPersistenceDecision(undefined, {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
  });
  assert.equal(devFileDecision.prismaRepository, null);
  assert.equal(devFileDecision.diagnostic.runtimeProvider, 'devFile');
  assert.equal(devFileDecision.diagnostic.devFilePersistenceEnabled, true);
  assert.equal(devFileDecision.diagnostic.productionReady, false);
  assert.equal(
    devFileDecision.diagnostic.reason,
    'DATABASE_URL is not configured; using local dev file persistence',
  );

  const prismaDecision = createJobPostingPersistenceDecision(createPrismaDouble(), {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
    DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
  });
  assert.equal(prismaDecision.runtimeRepository instanceof JobPostingRepository, true);
  assert.equal(prismaDecision.prismaRepository instanceof JobPostingPrismaRepository, true);
  assert.equal(prismaDecision.diagnostic.databaseUrlConfigured, true);
  assert.equal(prismaDecision.diagnostic.runtimeProvider, 'prisma');
  assert.equal(prismaDecision.diagnostic.devFilePersistenceEnabled, false);
  assert.equal(prismaDecision.diagnostic.prismaSeamProvider, 'prisma');
  assert.equal(prismaDecision.diagnostic.productionReady, false);
  assert.equal(
    prismaDecision.diagnostic.reason,
    'Prisma job runtime UOW is enabled; production readiness still requires full auth, audit, and operational hardening',
  );
  assert.equal(JSON.stringify(prismaDecision.diagnostic).includes('routeKey'), false);
  assert.equal(String(JOB_POSTING_PRISMA_REPOSITORY).includes('permission'), false);
}

void (async () => {
  runJobPostingReviewFlow();
  runRejectedFlow();
  runSalaryModeValidation();
  runCompanyAuthGuard();
  runCompanyAuthHeaderBoundary();
  runLegacyNegotiablePayloadCompatibility();
  runEnterpriseSalaryRangePayloadBoundary();
  runEncodedCompanyNameHeaderCompatibility();
  runSaveDraftWithJobIdUpdatesCurrentJob();
  runEnterpriseJobBoundaryValidation();
  runApprovedJobEditGuard();
  runCurrentAuditTaskAndJobLogAggregation();
  runStaleAuditTaskReviewGuard();
  runDeleteRules();
  runMiniappPublicJobs();
  runEnterprisePublishedJobVisibleToMiniappApplicationService();
  runRepositoryFilePersistenceReloadContract();
  runMiniappPublicJobsCanonicalRanking();
  runRepositoryPortRegression();
  runPrismaMapperRegression();
  runPrismaSalaryMonthsMapperRegression();
  await runPrismaRepositorySeamContract();
  runJobPostingPersistenceDecisionContract();

  console.log('job posting flow regression passed');
})();
