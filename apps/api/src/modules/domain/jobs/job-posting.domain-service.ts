import { Inject, Injectable } from '@nestjs/common';
import {
  DEFAULT_COORDINATE_SYSTEM,
  JOB_SALARY_MONTHS_DEFAULT,
  JOB_SALARY_MONTHS_MAX,
  JOB_SALARY_MONTHS_MIN,
  JobStatus,
  type JobPostingAuditStatusCountsDto,
} from '@nuanyi/shared-kernel';
import {
  JobPostingAuditTask,
  JobPostingAuditLogsResult,
  JOB_POSTING_REPOSITORY,
  JobPostingLogOperations,
  JobPostingRecord,
  JobPostingRepositoryPort,
  PublishedJobPageInput,
  JobPostingScope,
  ReviewJobPostingInput,
  SubmitJobPostingInput,
} from './job-posting.contracts';
import { JobPostingDomainError, JobPostingErrorCode } from './job-posting.errors';
import { JobPostingPrismaRepositoryPort } from './job-posting.prisma-repository';

const JOB_SALARY_MAX = 999999;
type NormalizedSalary =
  | {
      salaryMode: 'range';
      salaryRange: { min: number; max: number; months: number };
      salaryMin: number;
      salaryMax: number;
      salaryMonths: number;
    }
  | {
      salaryMode: 'negotiable';
      salaryRange: null;
      salaryMin: null;
      salaryMax: null;
      salaryMonths: null;
    };
type JobPostingAuditListStatus = JobPostingAuditTask['status'] | JobStatus.Published;

@Injectable()
export class JobPostingDomainService {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly repository: JobPostingRepositoryPort,
    private readonly prismaRepository: JobPostingPrismaRepositoryPort | null = null,
  ) {}

  usesPrismaRuntime(): boolean {
    return Boolean(this.prismaRepository);
  }

  saveDraft(input: SubmitJobPostingInput): JobPostingRecord {
    this.validateCompanyApproved(input.companyAuthStatus);
    this.validateSubmission(input);

    const now = new Date().toISOString();
    const payload = this.toJobPayload(input);

    if (input.jobId) {
      const current = this.getOwnedJob(input.jobId, input);

      if ([JobStatus.PendingAudit, JobStatus.Approved, JobStatus.Published].includes(current.status)) {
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

  async saveDraftRuntime(input: SubmitJobPostingInput): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.saveDraft(input);
    }

    this.validateCompanyApproved(input.companyAuthStatus);
    this.validateSubmission(input);

    const now = new Date().toISOString();
    const payload = this.toJobPayload(input);

    if (input.jobId) {
      const current = await this.getOwnedJobRuntime(input.jobId, input);

      if ([JobStatus.PendingAudit, JobStatus.Approved, JobStatus.Published].includes(current.status)) {
        throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '当前职位状态不能保存草稿');
      }

      return this.prismaRepository.update({
        ...current,
        ...payload,
        status: JobStatus.Draft,
        rejectReason: null,
        reviewedAt: undefined,
        updatedAt: now,
        latestUpdatedAt: now,
        publisherAccountId: input.accountId,
      });
    }

    return this.prismaRepository.save({
      ...payload,
      status: JobStatus.Draft,
      rejectReason: null,
      createdAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
      publisherAccountId: input.accountId,
    });
  }

  submitForAudit(jobId: string, scope: JobPostingScope): JobPostingRecord {
    const job = this.getOwnedJob(jobId, scope);

    if (![JobStatus.Draft, JobStatus.AuditRejected, JobStatus.Offline].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '当前职位状态不能提交审核');
    }

    const now = new Date().toISOString();
    const pendingInput = {
      ...job,
      status: JobStatus.PendingAudit,
      rejectReason: null,
      submittedAt: now,
      updatedAt: now,
      latestUpdatedAt: now,
      publisherAccountId: scope.accountId,
    };
    const pending = job.auditTaskId
      ? this.repository.update(pendingInput)
      : this.repository.createAuditTask(pendingInput);
    this.appendHistory(pending, JobPostingLogOperations.SubmitAudit, job.status, JobStatus.PendingAudit, scope.accountId, null, now);

    return pending;
  }

  async submitForAuditRuntime(jobId: string, scope: JobPostingScope): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.submitForAudit(jobId, scope);
    }

    const job = await this.getOwnedJobRuntime(jobId, scope);

    if (![JobStatus.Draft, JobStatus.AuditRejected, JobStatus.Offline].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '当前职位状态不能提交审核');
    }

    const now = new Date().toISOString();
    const pendingJob = {
        ...job,
        status: JobStatus.PendingAudit,
        rejectReason: null,
        submittedAt: now,
        updatedAt: now,
        latestUpdatedAt: now,
        publisherAccountId: scope.accountId,
    };
    const history = {
        operation: JobPostingLogOperations.SubmitAudit,
        fromStatus: job.status,
        toStatus: JobStatus.PendingAudit,
        operatorId: scope.accountId,
        remark: null,
        time: now,
    };
    return job.auditTaskId
      ? this.prismaRepository.updateWithHistory({
        job: pendingJob,
        history: { ...history, auditTaskId: job.auditTaskId, jobId: job.jobId },
      })
      : this.prismaRepository.createAuditTaskWithHistory({ job: pendingJob, history });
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

  async reviewRuntime(input: ReviewJobPostingInput): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.review(input);
    }

    const job = await this.prismaRepository.findCurrentByAuditTaskId(input.auditTaskId);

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
    return this.prismaRepository.updateWithHistory({
      job: {
        ...job,
        status: nextStatus,
        rejectReason: input.result === 'rejected' ? rejectReason ?? null : null,
        reviewedAt: now,
        updatedAt: now,
        latestUpdatedAt: now,
      },
      history: {
        auditTaskId: input.auditTaskId,
        jobId: job.jobId,
        operation: nextStatus === JobStatus.Approved ? JobPostingLogOperations.Approve : JobPostingLogOperations.Reject,
        fromStatus: job.status,
        toStatus: nextStatus,
        operatorId: input.reviewerId,
        remark: input.result === 'rejected' ? rejectReason ?? null : null,
        time: now,
      },
    });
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

  async publishRuntime(jobId: string, scope: JobPostingScope): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.publish(jobId, scope);
    }

    const job = await this.getOwnedJobRuntime(jobId, scope);

    if (![JobStatus.Approved, JobStatus.Offline].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '仅审核通过和已下架职位可上架');
    }

    const now = new Date().toISOString();
    return this.prismaRepository.updateWithHistory({
      job: {
        ...job,
        status: JobStatus.Published,
        publishedAt: now,
        updatedAt: now,
        latestUpdatedAt: now,
      },
      history: {
        auditTaskId: job.auditTaskId ?? '',
        jobId: job.jobId,
        operation: JobPostingLogOperations.Publish,
        fromStatus: job.status,
        toStatus: JobStatus.Published,
        operatorId: scope.accountId,
        remark: null,
        time: now,
      },
    });
  }

  offline(jobId: string, scope: JobPostingScope): JobPostingRecord {
    const job = this.getOwnedJob(jobId, scope);

    if (![JobStatus.Approved, JobStatus.Published].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '仅审核通过或已上架职位可下架');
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

  async offlineRuntime(jobId: string, scope: JobPostingScope): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.offline(jobId, scope);
    }

    const job = await this.getOwnedJobRuntime(jobId, scope);

    if (![JobStatus.Approved, JobStatus.Published].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '仅审核通过或已上架职位可下架');
    }

    const now = new Date().toISOString();
    return this.prismaRepository.updateWithHistory({
      job: {
        ...job,
        status: JobStatus.Offline,
        offlineAt: now,
        updatedAt: now,
        latestUpdatedAt: now,
      },
      history: {
        auditTaskId: job.auditTaskId ?? '',
        jobId: job.jobId,
        operation: JobPostingLogOperations.Offline,
        fromStatus: job.status,
        toStatus: JobStatus.Offline,
        operatorId: scope.accountId,
        remark: null,
        time: now,
      },
    });
  }

  delete(jobId: string, scope: JobPostingScope): void {
    const job = this.getOwnedJob(jobId, scope);

    if ([JobStatus.PendingAudit, JobStatus.Published].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '待审核或已上架职位不可删除');
    }

    this.repository.delete(job.jobId);
  }

  async deleteRuntime(jobId: string, scope: JobPostingScope): Promise<void> {
    if (!this.prismaRepository) {
      this.delete(jobId, scope);
      return;
    }

    const job = await this.getOwnedJobRuntime(jobId, scope);

    if ([JobStatus.PendingAudit, JobStatus.Published].includes(job.status)) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidTransition, '待审核或已上架职位不可删除');
    }

    await this.prismaRepository.delete(job.jobId);
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    return this.repository.listByCompany(companyId);
  }

  async listByCompanyRuntime(companyId: string): Promise<JobPostingRecord[]> {
    return this.prismaRepository ? this.prismaRepository.listByCompany(companyId) : this.listByCompany(companyId);
  }

  async listByCompanyPageRuntime(input: {
    companyId: string;
    page: number;
    pageSize: number;
    status?: JobStatus;
    statusGroup?: import('@nuanyi/shared-kernel').EnterpriseJobPostingStatusGroup;
    keyword?: string;
  }) {
    return this.prismaRepository ? this.prismaRepository.listByCompanyPage(input) : null;
  }

  listPublished(): JobPostingRecord[] {
    return this.repository.listPublished();
  }

  async listPublishedRuntime(): Promise<JobPostingRecord[]> {
    return this.prismaRepository ? this.prismaRepository.listPublished() : this.listPublished();
  }

  async listPublishedPage(input: PublishedJobPageInput) {
    return this.prismaRepository
      ? this.listPublishedPageFromPrisma(input)
      : this.listPublishedPageFromMemory(input);
  }

  private listPublishedPageFromPrisma(input: PublishedJobPageInput) {
    return this.prismaRepository!.listPublishedPage(input);
  }

  private listPublishedPageFromMemory(input: PublishedJobPageInput) {
    return this.repository.listPublishedPage(input);
  }

  async getPublishedJob(jobId: string): Promise<JobPostingRecord> {
    const job = await this.getByIdRuntime(jobId);

    if (job.status !== JobStatus.Published || !job.publishedAt) {
      throw new JobPostingDomainError(JobPostingErrorCode.JobNotFound, '职位不存在');
    }

    return job;
  }

  getById(jobId: string): JobPostingRecord {
    const job = this.repository.findById(jobId);

    if (!job) {
      throw new JobPostingDomainError(JobPostingErrorCode.JobNotFound, '职位不存在');
    }

    return job;
  }

  async getByIdRuntime(jobId: string): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.getById(jobId);
    }

    const job = await this.prismaRepository.findById(jobId);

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

  async getByAuditTaskIdRuntime(auditTaskId: string): Promise<JobPostingRecord> {
    if (!this.prismaRepository) {
      return this.getByAuditTaskId(auditTaskId);
    }

    const job = await this.prismaRepository.findByAuditTaskId(auditTaskId);

    if (!job) {
      throw new JobPostingDomainError(JobPostingErrorCode.AuditTaskNotFound, '职位审核任务不存在');
    }

    return job;
  }

  listAuditTasks(query: { status?: JobStatus; keyword?: string }) {
    return this.toAuditTaskList(this.repository.listAuditTasks(), query.status, query.keyword);
  }

  async listAuditTasksRuntime(query: { status?: JobStatus; keyword?: string }) {
    if (!this.prismaRepository) {
      return this.listAuditTasks(query);
    }

    return this.toAuditTaskList(await this.prismaRepository.listAuditTasks(), query.status, query.keyword);
  }

  async listAuditTasksPageRuntime(input: { status?: JobStatus; keyword?: string; page: number; pageSize: number }) {
    return this.prismaRepository ? this.prismaRepository.listAuditTasksPage(input) : null;
  }

  private toAuditTaskList(rawTasksInput: JobPostingAuditTask[], requestedStatus?: JobStatus, keyword?: string) {
    const rawTasks = rawTasksInput as Array<
      JobPostingAuditTask & {
        status: JobStatus;
      }
    >;
    const matchedStatuses =
      requestedStatus === JobStatus.Approved
        ? [JobStatus.Approved, JobStatus.Published]
        : requestedStatus
          ? [requestedStatus]
          : undefined;
    const auditStatuses: JobPostingAuditListStatus[] = [
      JobStatus.PendingAudit,
      JobStatus.AuditRejected,
      JobStatus.Approved,
      JobStatus.Published,
    ];
    const normalizeAuditTaskStatus = (
      status: JobPostingAuditListStatus,
    ): JobPostingAuditTask['status'] =>
      status === JobStatus.Published ? JobStatus.Approved : status;
    const isVisibleAuditTaskStatus = (status: JobStatus): status is JobPostingAuditListStatus =>
      auditStatuses.includes(status as JobPostingAuditListStatus);

    const normalizedKeyword = keyword?.trim().toLowerCase();
    const baseItems = rawTasks
      .filter((task) => isVisibleAuditTaskStatus(task.status))
      .filter((task) => !normalizedKeyword || task.title.toLowerCase().includes(normalizedKeyword) || task.companyName.toLowerCase().includes(normalizedKeyword));
    return {
      items: baseItems
        .filter((task) => !matchedStatuses || matchedStatuses.includes(task.status))
        .map<JobPostingAuditTask>((task) => ({
          ...task,
          status: normalizeAuditTaskStatus(task.status),
        })),
      statusCounts: countAuditTaskStatuses(baseItems),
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

  async getLogsRuntime(auditTaskId: string, query: { page: number; pageSize: number }): Promise<JobPostingAuditLogsResult> {
    if (!this.prismaRepository) {
      return this.getLogs(auditTaskId, query);
    }

    const job = await this.getByAuditTaskIdRuntime(auditTaskId);
    const allLogs = (await this.prismaRepository.listAuditHistoryByJobId(job.jobId)).map((entry) => ({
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
      throw new JobPostingDomainError(JobPostingErrorCode.ScopeMismatch, '无权操作当前企业职位');
    }

    return job;
  }

  private async getOwnedJobRuntime(jobId: string, scope: JobPostingScope): Promise<JobPostingRecord> {
    const job = await this.getByIdRuntime(jobId);

    if (job.companyId !== scope.companyId) {
      throw new JobPostingDomainError(JobPostingErrorCode.ScopeMismatch, '无权操作当前企业职位');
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
      jobCatalogLeafId: input.jobCatalogLeafId?.trim() || undefined,
      standardJobCode: input.standardJobCode?.trim() || undefined,
      standardJobName: input.standardJobName?.trim() || undefined,
      salaryMode: salary.salaryMode,
      salaryRange: salary.salaryRange,
      salaryMin: salary.salaryMin,
      salaryMax: salary.salaryMax,
      salaryMonths: salary.salaryMonths,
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
      coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
    };
  }

  private normalizeSalary(input: SubmitJobPostingInput): NormalizedSalary {
    if (input.salaryMode === 'negotiable') {
      if (input.salaryRange != null || input.salaryMin != null || input.salaryMax != null || input.salaryMonths != null) {
        throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '面议职位不能填写薪资范围');
      }

      return {
        salaryMode: 'negotiable',
        salaryRange: null,
        salaryMin: null,
        salaryMax: null,
        salaryMonths: null,
      };
    }

    const range = input.salaryRange;
    const salaryMin = range == null ? input.salaryMin : range.min;
    const salaryMax = range == null ? input.salaryMax : range.max;
    const salaryMonths = range == null ? input.salaryMonths ?? JOB_SALARY_MONTHS_DEFAULT : range.months;

    if (
      typeof salaryMin !== 'number' ||
      Number.isNaN(salaryMin) ||
      typeof salaryMax !== 'number' ||
      Number.isNaN(salaryMax) ||
      typeof salaryMonths !== 'number' ||
      Number.isNaN(salaryMonths) ||
      !Number.isInteger(salaryMonths)
    ) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '薪资范围不合法');
    }

    if (salaryMonths < JOB_SALARY_MONTHS_MIN || salaryMonths > JOB_SALARY_MONTHS_MAX) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '薪资月数不合法');
    }

    return {
      salaryMode: 'range',
      salaryRange: {
        min: salaryMin,
        max: salaryMax,
        months: salaryMonths,
      },
      salaryMin,
      salaryMax,
      salaryMonths,
    };
  }

  private hasText(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
  }
}

function countAuditTaskStatuses(tasks: Array<Omit<JobPostingAuditTask, 'status'> & { status: JobPostingAuditListStatus }>): JobPostingAuditStatusCountsDto {
  const pendingAudit = tasks.filter((task) => task.status === JobStatus.PendingAudit).length;
  const approved = tasks.filter((task) => task.status === JobStatus.Approved || task.status === JobStatus.Published).length;
  const auditRejected = tasks.filter((task) => task.status === JobStatus.AuditRejected).length;
  return { total: pendingAudit + approved + auditRejected, pending_audit: pendingAudit, approved, audit_rejected: auditRejected };
}
