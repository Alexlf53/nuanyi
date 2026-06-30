import { Inject, Injectable } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';
import {
  JobPostingAuditLogsResult,
  JOB_POSTING_REPOSITORY,
  JobPostingLogOperations,
  JobPostingRecord,
  JobPostingRepositoryPort,
  JobPostingScope,
  ReviewJobPostingInput,
  SubmitJobPostingInput,
} from './job-posting.contracts';
import { JobPostingDomainError, JobPostingErrorCode } from './job-posting.errors';

const JOB_SALARY_MAX = 999999;

@Injectable()
export class JobPostingDomainService {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly repository: JobPostingRepositoryPort,
  ) {}

  saveDraft(input: SubmitJobPostingInput): JobPostingRecord {
    this.validateCompanyApproved(input.companyAuthStatus);
    this.validateSubmission(input);

    const now = new Date().toISOString();
    const payload = this.toJobPayload(input);

    if (input.jobId) {
      const current = this.getOwnedJob(input.jobId, input);

      if (current.status === JobStatus.PendingAudit || current.status === JobStatus.Published) {
        throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '当前职位状态不能保存草稿');
      }

      const updated = this.repository.update({
        ...current,
        ...payload,
        status: JobStatus.Draft,
        rejectReason: null,
        reviewedAt: undefined,
        updatedAt: now,
        latestUpdatedAt: now,
        publisherAccountId: input.accountId,
      });

      return updated;
    }

    const job = this.repository.save({
      ...payload,
      status: JobStatus.Draft,
      rejectReason: null,
      createdAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
      publisherAccountId: input.accountId,
    });

    return job;
  }

  submitForAudit(jobId: string, scope: JobPostingScope): JobPostingRecord {
    const job = this.getOwnedJob(jobId, scope);

    if (![JobStatus.Draft, JobStatus.AuditRejected, JobStatus.Offline].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '当前职位状态不能提交审核');
    }

    const now = new Date().toISOString();
    const pending = this.repository.createAuditTask({
      ...job,
      status: JobStatus.PendingAudit,
      rejectReason: null,
      submittedAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
      publisherAccountId: scope.accountId,
    });
    this.appendHistory(pending, JobPostingLogOperations.SubmitAudit, job.status, JobStatus.PendingAudit, scope.accountId, null, now);

    return pending;
  }

  review(input: ReviewJobPostingInput): JobPostingRecord {
    const job = this.repository.findCurrentByAuditTaskId(input.auditTaskId);

    if (!job) {
      throw new JobPostingDomainError(JobPostingErrorCode.AuditTaskNotFound, '职位审核任务不存在');
    }

    if (job.status !== JobStatus.PendingAudit) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '当前职位状态不能审核');
    }

    const rejectReason = input.rejectReason?.trim();
    if (input.result === 'rejected' && !rejectReason) {
      throw new JobPostingDomainError(JobPostingErrorCode.RejectReasonRequired, '驳回原因必填');
    }
    if (input.result === 'rejected' && rejectReason && rejectReason.length > 100) {
      throw new JobPostingDomainError(JobPostingErrorCode.RejectReasonRequired, '驳回原因需在 100 字以内');
    }

    const now = new Date().toISOString();
    const nextStatus = input.result === 'approved' ? JobStatus.Approved : JobStatus.AuditRejected;
    const reviewed = this.repository.update({
      ...job,
      status: nextStatus,
      rejectReason: input.result === 'rejected' ? rejectReason ?? null : null,
      reviewedAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
    });
    this.appendHistory(
      reviewed,
      nextStatus === JobStatus.Approved ? JobPostingLogOperations.Approve : JobPostingLogOperations.Reject,
      job.status,
      nextStatus,
      input.reviewerId,
      reviewed.rejectReason ?? null,
      now,
    );

    return reviewed;
  }

  publish(jobId: string, scope: JobPostingScope): JobPostingRecord {
    const job = this.getOwnedJob(jobId, scope);

    if (![JobStatus.Approved, JobStatus.Offline].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '仅审核通过和已下架职位可上架');
    }

    const now = new Date().toISOString();
    const published = this.repository.update({
      ...job,
      status: JobStatus.Published,
      publishedAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
    });
    this.appendHistory(published, JobPostingLogOperations.Publish, job.status, JobStatus.Published, scope.accountId, null, now);

    return published;
  }

  offline(jobId: string, scope: JobPostingScope): JobPostingRecord {
    const job = this.getOwnedJob(jobId, scope);

    if (job.status !== JobStatus.Published) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '仅已上架职位可下架');
    }

    const now = new Date().toISOString();
    const offline = this.repository.update({
      ...job,
      status: JobStatus.Offline,
      offlineAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
    });
    this.appendHistory(offline, JobPostingLogOperations.Offline, job.status, JobStatus.Offline, scope.accountId, null, now);

    return offline;
  }

  delete(jobId: string, scope: JobPostingScope): void {
    const job = this.getOwnedJob(jobId, scope);

    if (![JobStatus.Draft, JobStatus.AuditRejected, JobStatus.Offline].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '仅草稿、审核驳回和已下架职位可删除');
    }

    this.repository.delete(job.jobId);
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    return this.repository.listByCompany(companyId);
  }

  listPublished(): JobPostingRecord[] {
    return this.repository.listPublished();
  }

  getById(jobId: string): JobPostingRecord {
    const job = this.repository.findById(jobId);

    if (!job) {
      throw new JobPostingDomainError(JobPostingErrorCode.JobNotFound, '职位不存在');
    }

    return job;
  }

  getByAuditTaskId(auditTaskId: string): JobPostingRecord {
    const job = this.repository.findByAuditTaskId(auditTaskId);

    if (!job) {
      throw new JobPostingDomainError(JobPostingErrorCode.AuditTaskNotFound, '职位审核任务不存在');
    }

    return job;
  }

  listAuditTasks(query: { status?: JobStatus }) {
    const status = query.status;
    const auditStatuses = [JobStatus.PendingAudit, JobStatus.AuditRejected, JobStatus.Approved];

    return {
      items: this.repository
        .listAuditTasks(status)
        .filter((task) => auditStatuses.includes(task.status)),
    };
  }

  getLogs(auditTaskId: string, query: { page: number; pageSize: number }): JobPostingAuditLogsResult {
    const job = this.getByAuditTaskId(auditTaskId);

    const allLogs = this.repository.listAuditHistoryByJobId(job.jobId).map((entry) => ({
      operation: entry.operation,
      time: entry.time,
      remark: entry.remark ?? null,
    }));
    const start = (query.page - 1) * query.pageSize;

    return {
      profile: {
        jobId: job.jobId,
        jobGroupId: job.jobGroupId,
        companyId: job.companyId,
        companyName: job.companyName,
        title: job.title,
      },
      logs: allLogs.slice(start, start + query.pageSize),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems: allLogs.length,
        totalPages: Math.ceil(allLogs.length / query.pageSize),
      },
    };
  }

  private getOwnedJob(jobId: string, scope: JobPostingScope): JobPostingRecord {
    const job = this.getById(jobId);

    if (job.companyId !== scope.companyId) {
      throw new JobPostingDomainError(JobPostingErrorCode.JobNotFound, '职位不存在');
    }

    return job;
  }

  private appendHistory(
    job: JobPostingRecord,
    operation: (typeof JobPostingLogOperations)[keyof typeof JobPostingLogOperations],
    fromStatus: JobStatus | null,
    toStatus: JobStatus,
    operatorId: string | null,
    remark: string | null,
    time: string,
  ): void {
    if (!job.auditTaskId) {
      return;
    }

    this.repository.appendAuditHistory({
      auditTaskId: job.auditTaskId,
      jobId: job.jobId,
      operation,
      fromStatus,
      toStatus,
      operatorId,
      remark,
      time,
    });
  }

  private validateCompanyApproved(status: SubmitJobPostingInput['companyAuthStatus']): void {
    if (status !== 'approved') {
      throw new JobPostingDomainError(JobPostingErrorCode.CompanyNotApproved, '企业入驻审核通过后才能发布职位');
    }
  }

  private validateSubmission(input: SubmitJobPostingInput): void {
    if (!this.hasText(input.title)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位标题必填');
    }
    const salary = this.normalizeSalary(input);
    if (
      salary.salaryMode === 'range' &&
      (salary.salaryMin < 0 || salary.salaryMax < salary.salaryMin || salary.salaryMax > JOB_SALARY_MAX)
    ) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '薪资范围不合法');
    }
    if (input.headcount <= 0) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '招聘人数必须为正整数');
    }
    if (!this.hasText(input.description) || !this.hasText(input.address)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位详情和工作地址必填');
    }
  }

  private toJobPayload(input: SubmitJobPostingInput): Omit<
    JobPostingRecord,
    | 'jobId'
    | 'jobGroupId'
    | 'status'
    | 'rejectReason'
    | 'createdAt'
    | 'updatedAt'
    | 'latestUpdatedAt'
    | 'publisherAccountId'
  > {
    const salary = this.normalizeSalary(input);

    return {
      companyId: input.companyId,
      companyName: input.companyName,
      title: input.title.trim(),
      salaryMode: salary.salaryMode,
      salaryMin: salary.salaryMin,
      salaryMax: salary.salaryMax,
      headcount: input.headcount,
      experienceRequirement: input.experienceRequirement,
      educationRequirement: input.educationRequirement,
      tags: input.tags ?? [],
      accessibilityTags: input.accessibilityTags ?? [],
      description: input.description.trim(),
      workTime: input.workTime,
      benefits: input.benefits ?? [],
      province: input.province,
      city: input.city,
      district: input.district,
      address: input.address.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
    };
  }

  private normalizeSalary(input: SubmitJobPostingInput):
    | { salaryMode: 'range'; salaryMin: number; salaryMax: number }
    | { salaryMode: 'negotiable'; salaryMin: null; salaryMax: null } {
    if (input.salaryMode === 'negotiable') {
      return {
        salaryMode: 'negotiable',
        salaryMin: null,
        salaryMax: null,
      };
    }

    if (
      typeof input.salaryMin !== 'number' ||
      Number.isNaN(input.salaryMin) ||
      typeof input.salaryMax !== 'number' ||
      Number.isNaN(input.salaryMax)
    ) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '薪资范围不合法');
    }

    return {
      salaryMode: 'range',
      salaryMin: input.salaryMin,
      salaryMax: input.salaryMax,
    };
  }

  private hasText(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
  }
}
