import {
  ApplicationStatus,
  CancelEnterpriseApplicationRequestDto,
  DeliveryLeadStatus,
  EnterpriseApplicationActionCode,
  EnterpriseApplicationQueryDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  InterviewStatus,
  isEnterpriseApplicationActionAvailable,
  MarkEnterpriseApplicationViewedRequestDto,
  JobStatus,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MiniappApplicationPrecheckBlockReason,
} from '@nuanyi/shared-kernel';
import { BadRequestException } from '@nestjs/common';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
  ApplicationInterviewRecord,
  ApplicationJobRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  CandidateScope,
  EnterpriseApplicationScope,
  ResumeLeadRepositoryPort,
  ResumeRecord,
} from './resume-lead.contracts';
import { MiniappApplicationDomainError, MiniappApplicationErrorCode } from './resume-lead.errors';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

export type EnterpriseApplicationQuery = EnterpriseApplicationQueryDto;

export interface RuntimeMiniappApplicationEligibility {
  resume: ResumeRecord | null;
  hasApprovedDisabilityCertification: boolean;
}

export class ResumeLeadApplicationDomainService {
  constructor(
    private readonly repository: ResumeLeadRepositoryPort,
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null,
    private readonly getCurrentResume: (scope: CandidateScope) => ResumeRecord,
  ) {}

  precheckMiniappApplication(scope: CandidateScope, input: { jobId: string }) {
    const userId = this.requireUserScope(scope);
    const jobId = this.requireJobId(input.jobId);
    const resume = this.getCurrentResume({ userId });
    const job = this.repository.getApplicationJobById(jobId);
    const existing = this.repository.findApplicationByUserAndJob(userId, jobId);
    const blockReasons: MiniappApplicationPrecheckBlockReason[] = [];

    if (!job) {
      blockReasons.push('job_not_found');
    } else if (job.status !== JobStatus.Published) {
      blockReasons.push('job_not_published');
    }

    if (!hasRealname(resume)) {
      blockReasons.push('realname_required');
    }

    if (!hasApprovedDisabilityCertification(resume)) {
      blockReasons.push('disability_certification_required');
    }

    if (existing) {
      blockReasons.push('duplicate_application');
    }

    return {
      canApply: blockReasons.length === 0,
      job,
      resume,
      existingApplication: existing,
      blockReasons,
    };
  }

  async precheckMiniappApplicationRuntime(
    scope: CandidateScope,
    input: { jobId: string },
    readPublishedJob: (jobId: string) => Promise<ApplicationJobRecord | null>,
    readCandidateEligibility: (userId: string) => Promise<RuntimeMiniappApplicationEligibility>,
    readExistingApplication: (userId: string, jobId: string) => Promise<ApplicationRecord | null>,
  ) {
    const userId = this.requireUserScope(scope);
    const jobId = this.requireJobId(input.jobId);
    const [job, eligibility, existingApplication] = await Promise.all([
      readPublishedJob(jobId),
      readCandidateEligibility(userId),
      readExistingApplication(userId, jobId),
    ]);
    const resume = eligibility.resume ?? createEmptyRuntimeResume(userId);
    const blockReasons: MiniappApplicationPrecheckBlockReason[] = [];

    if (!job) blockReasons.push('job_not_found');
    if (!hasRealname(resume)) blockReasons.push('realname_required');
    if (!eligibility.hasApprovedDisabilityCertification) blockReasons.push('disability_certification_required');
    if (existingApplication) blockReasons.push('duplicate_application');

    return {
      canApply: blockReasons.length === 0,
      job,
      resume,
      existingApplication,
      blockReasons,
    };
  }

  async createMiniappApplication(
    scope: CandidateScope,
    input: { jobId: string },
    afterPersist?: (result: { application: ApplicationRecord; lead: ApplicationLeadRecord }) => void,
  ) {
    const { application, lead } = this.prepareMiniappApplication(scope, input);

    if (this.writeRepository) {
      return this.writeRepository.createApplicationWithLead({ application, lead, afterPersist });
    }

    const result = { application, lead };
    afterPersist?.(result);

    return {
      application: this.repository.saveApplication(application),
      lead: this.repository.saveLead(lead),
    };
  }

  async createMiniappApplicationRuntime(
    scope: CandidateScope,
    input: { jobId: string },
    readPublishedJob: (jobId: string) => Promise<ApplicationJobRecord | null>,
    readCandidateEligibility: (userId: string) => Promise<RuntimeMiniappApplicationEligibility>,
    readExistingApplication: (userId: string, jobId: string) => Promise<ApplicationRecord | null>,
  ) {
    const precheck = await this.precheckMiniappApplicationRuntime(
      scope,
      input,
      readPublishedJob,
      readCandidateEligibility,
      readExistingApplication,
    );
    const blockingReason = precheck.blockReasons[0];
    if (blockingReason) throw new MiniappApplicationDomainError(toMiniappApplicationErrorCode(blockingReason), toApplicationCreateErrorMessage(blockingReason));
    const { application, lead } = this.buildMiniappApplication(precheck.job as ApplicationJobRecord, precheck.resume);
    if (this.writeRepository) return this.writeRepository.createApplicationWithLead({ application, lead });
    return { application: this.repository.saveApplication(application), lead: this.repository.saveLead(lead) };
  }

  listEnterpriseApplications(scope: EnterpriseApplicationScope, query: EnterpriseApplicationQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const all = this.repository
      .listApplications()
      .filter((application) => application.companyId === companyId)
      .filter((application) => matchesEnterpriseApplicationQuery(application, query))
      .map((application) => this.withLatestInterview(application));

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
    };
  }

  async listEnterpriseApplicationsRead(scope: EnterpriseApplicationScope, query: EnterpriseApplicationQuery) {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const page = normalizePage(query.page);
      const pageSize = normalizePageSize(query.pageSize);
      const items = await this.readRepository.listEnterpriseApplicationReadModels(companyId, query);

      return {
        items: pageItems(items, page, pageSize),
        pagination: toPageMeta(page, pageSize, items.length),
      };
    }

    return this.listEnterpriseApplications(scope, query);
  }

  getEnterpriseApplication(scope: EnterpriseApplicationScope, applicationId: string): ApplicationRecord {
    const companyId = this.requireEnterpriseScope(scope);
    const application = this.repository.getApplicationById(applicationId);

    if (!application || application.companyId !== companyId) {
      throw new Error('Application not found');
    }

    return this.withLatestInterview(application);
  }

  async getEnterpriseApplicationRead(scope: EnterpriseApplicationScope, applicationId: string): Promise<ApplicationRecord> {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const application = await this.readRepository.getEnterpriseApplicationReadModel(companyId, applicationId);

      if (!application) {
        throw new Error('Application not found');
      }

      return application;
    }

    return this.getEnterpriseApplication(scope, applicationId);
  }

  listCandidateApplications(scope: CandidateScope) {
    const userId = this.requireUserScope(scope);

    return this.repository
      .listApplications()
      .filter((application) => application.userId === userId);
  }

  async listCandidateApplicationsRead(scope: CandidateScope): Promise<ApplicationRecord[]> {
    const userId = this.requireUserScope(scope);

    if (this.readRepository) {
      return this.readRepository.listCandidateApplicationReadModels(userId);
    }

    return this.listCandidateApplications(scope);
  }

  async listCandidateApplicationsReadPage(scope: CandidateScope, pagination: { page: number; pageSize: number }, dateRange: { startDate?: string; endDate?: string } = {}) {
    const userId = this.requireUserScope(scope);

    if (this.readRepository) {
      const result = await this.readRepository.listCandidateApplicationReadPage(userId, pagination, dateRange);

      return {
        items: result.items,
        pagination: toPageMeta(pagination.page, pagination.pageSize, result.total),
      };
    }

    const items = this.listCandidateApplications(scope).filter((item) => matchesDateRange(item.submittedAt, dateRange)).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    return {
      items: pageItems(items, pagination.page, pagination.pageSize),
      pagination: toPageMeta(pagination.page, pagination.pageSize, items.length),
    };
  }

  getCandidateApplication(scope: CandidateScope, applicationId: string): ApplicationRecord {
    const userId = this.requireUserScope(scope);
    const application = this.repository.getApplicationById(applicationId);

    if (!application || application.userId !== userId) {
      throw new Error('Application not found');
    }

    return application;
  }

  async getCandidateApplicationRead(scope: CandidateScope, applicationId: string): Promise<ApplicationRecord> {
    const userId = this.requireUserScope(scope);

    if (this.readRepository) {
      const application = await this.readRepository.getCandidateApplicationReadModel(userId, applicationId);

      if (!application) {
        throw new Error('Application not found');
      }

      return application;
    }

    return this.getCandidateApplication(scope, applicationId);
  }

  private withLatestInterview(application: ApplicationRecord): ApplicationRecord {
    const latestInterview = this.repository
      .listInterviewsByApplicationId(application.applicationId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))[0];

    return latestInterview ? { ...application, latestInterview } : application;
  }

  async cancelCandidateApplication(
    scope: CandidateScope,
    applicationId: string,
    input: { reason?: string },
  ): Promise<ApplicationRecord> {
    const userId = this.requireUserScope(scope);
    const application = this.readRepository
      ? await this.readRepository.getCandidateApplicationReadModel(userId, applicationId)
      : this.repository.getApplicationById(applicationId);

    if (!application) {
      if (await this.hasApplicationRead(applicationId)) {
        throw new MiniappApplicationDomainError(MiniappApplicationErrorCode.ScopeDenied, '无权操作当前数据');
      }
      throw new MiniappApplicationDomainError(MiniappApplicationErrorCode.ApplicationNotFound, '投递不存在');
    }

    if (application.userId !== userId) {
      throw new MiniappApplicationDomainError(MiniappApplicationErrorCode.ScopeDenied, '无权操作当前数据');
    }

    if (!isEnterpriseApplicationActionAvailable(application.status, 'cancel')) {
      throw new Error('Application action is not available');
    }

    const now = new Date().toISOString();
    const updated: ApplicationRecord = {
      ...application,
      status: ApplicationStatus.Cancelled,
      statusSource: 'system',
      sourceOperator: userId,
      updatedAt: now,
      statusHistory: [
        ...application.statusHistory,
        {
          historyId: `application-history-${safeIdPart(application.applicationId)}-${Date.parse(now)}`,
          fromStatus: application.status,
          toStatus: ApplicationStatus.Cancelled,
          sourceType: 'system',
          operatorId: userId,
          remark: input.reason?.trim() || '求职者取消投递',
          createdAt: now,
        },
      ],
    };

    if (this.writeRepository) {
      return this.writeRepository.updateApplicationStatus({ application: updated });
    }

    const saved = this.repository.saveApplication(updated);
    this.syncLeadApplicationStatus(saved);
    return saved;
  }

  async hasApplicationRead(applicationId: string): Promise<boolean> {
    if (this.readRepository) {
      return this.readRepository.hasApplicationReadModel(applicationId);
    }

    return this.repository.getApplicationById(applicationId) !== null;
  }
  async markEnterpriseApplicationNotSuitable(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationNotSuitableRequestDto,
    afterPersist?: (result: { application: ApplicationRecord }) => void,
  ): Promise<ApplicationRecord> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'mark_not_suitable');

    return this.transitionEnterpriseApplication(
      application,
      ApplicationStatus.NotSuitable,
      operatorId,
      {
        remark: input.reason ?? input.remark ?? '企业标记候选人不合适',
      },
      afterPersist,
    );
  }

  async markEnterpriseApplicationViewed(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationViewedRequestDto,
    afterPersist?: (result: { application: ApplicationRecord }) => void,
  ): Promise<ApplicationRecord> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'mark_viewed');

    return this.transitionEnterpriseApplication(
      application,
      ApplicationStatus.Viewed,
      operatorId,
      {
        remark: input.remark ?? '企业已查看候选人简历',
        viewedAt: new Date().toISOString(),
      },
      afterPersist,
    );
  }

  async cancelEnterpriseApplication(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: CancelEnterpriseApplicationRequestDto,
    afterPersist?: (result: { application: ApplicationRecord }) => void,
  ): Promise<ApplicationRecord> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'cancel');

    return this.transitionEnterpriseApplication(
      application,
      ApplicationStatus.Cancelled,
      operatorId,
      {
        remark: input.reason ?? input.remark ?? '企业取消本次投递处理',
      },
      afterPersist,
    );
  }

  async inviteEnterpriseApplicationInterview(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: InviteEnterpriseApplicationInterviewRequestDto,
    afterPersist?: (result: { application: ApplicationRecord; interview: ApplicationInterviewRecord }) => void,
  ): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }> {
    const operatorId = this.requireEnterpriseOperator(scope);
    validateEnterpriseInterviewInviteInput(input);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'invite_interview');

    const updated = this.buildEnterpriseApplicationTransition(application, ApplicationStatus.InterviewInvited, operatorId, {
      remark: input.remark ?? '企业发起面试邀约',
    });
    const now = updated.updatedAt;
    const interviewSequence = this.repository.listInterviewsByApplicationId(updated.applicationId).length + 1;
    const interview = buildPendingConfirmationInterview({
      applicationId: updated.applicationId,
      defaultRemark: '企业发起面试邀约',
      input,
      now,
      operatorId,
      sequence: interviewSequence,
    });

    if (this.writeRepository) {
      return this.writeRepository.inviteEnterpriseApplicationInterview({ application: updated, interview, afterPersist });
    }

    afterPersist?.({ application: updated, interview });
    const savedApplication = this.repository.saveApplication(updated);
    this.syncLeadApplicationStatus(savedApplication);
    const savedInterview = this.repository.saveInterview(interview);

    return { application: savedApplication, interview: savedInterview };
  }

  buildInterviewInvitedApplication(
    application: ApplicationRecord,
    operatorId: string,
    remark: string | undefined,
  ): ApplicationRecord {
    return this.buildEnterpriseApplicationTransition(application, ApplicationStatus.InterviewInvited, operatorId, {
      remark: remark ?? '企业发起面试邀约',
    });
  }

  buildPlatformOverrideApplication(
    application: ApplicationRecord,
    operatorId: string,
    status:
      | ApplicationStatus.Viewed
      | ApplicationStatus.NotSuitable
      | ApplicationStatus.Cancelled
      | ApplicationStatus.InterviewInvited,
    remark: string,
  ): ApplicationRecord {
    const updated = this.buildEnterpriseApplicationTransition(application, status, operatorId, {
      remark,
      ...(status === ApplicationStatus.Viewed ? { viewedAt: new Date().toISOString() } : {}),
    });
    const latestHistory = updated.statusHistory.at(-1);

    if (!latestHistory) {
      throw new Error('Application status history is required');
    }

    return {
      ...updated,
      statusSource: 'platform',
      statusHistory: [
        ...updated.statusHistory.slice(0, -1),
        {
          ...latestHistory,
          sourceType: 'platform',
        },
      ],
    };
  }

  async updateApplicationStatus(application: ApplicationRecord): Promise<ApplicationRecord> {
    if (this.writeRepository) {
      return this.writeRepository.updateApplicationStatus({ application });
    }

    const saved = this.repository.saveApplication(application);
    this.syncLeadApplicationStatus(saved);
    return saved;
  }

  private prepareMiniappApplication(scope: CandidateScope, input: { jobId: string }) {
    const precheck = this.precheckMiniappApplication(scope, input);
    const blockingReason = precheck.blockReasons[0];

    if (blockingReason) {
      throw new MiniappApplicationDomainError(
        toMiniappApplicationErrorCode(blockingReason),
        toApplicationCreateErrorMessage(blockingReason),
      );
    }

    return this.buildMiniappApplication(precheck.job as ApplicationJobRecord, precheck.resume);
  }

  private buildMiniappApplication(job: ApplicationJobRecord, resume: ResumeRecord) {
    const resumeSnapshot = cloneResume(resume);
    const now = new Date().toISOString();
    const applicationId = createApplicationId(resumeSnapshot.userId, job.jobId, now);
    const application: ApplicationRecord = {
      applicationId,
      userId: resumeSnapshot.userId,
      companyId: job.companyId,
      companyName: job.companyName,
      jobId: job.jobId,
      jobGroupId: job.jobGroupId,
      jobTitle: job.title,
      jobSnapshot: job.snapshot,
      resumeSnapshotId: `resume-snapshot-${applicationId}`,
      resumeSnapshot,
      status: ApplicationStatus.Submitted,
      statusSource: 'system',
      sourceOperator: 'system',
      submittedAt: now,
      updatedAt: now,
      statusHistory: [
        {
          historyId: `application-history-${applicationId}`,
          toStatus: ApplicationStatus.Submitted,
          sourceType: 'system',
          operatorId: 'system',
          remark: '求职者投递职位',
          createdAt: now,
        },
      ],
    };
    const lead: ApplicationLeadRecord = {
      leadId: createLeadId(application.applicationId),
      applicationId: application.applicationId,
      source: 'candidate_apply',
      userId: application.userId,
      candidateName: application.resumeSnapshot.basicInfo.name,
      candidateMobileMasked: maskMobile(application.resumeSnapshot.basicInfo.mobile),
      companyId: application.companyId,
      companyName: application.companyName,
      jobId: application.jobId,
      jobTitle: application.jobTitle,
      applicationStatus: application.status,
      leadStatus: DeliveryLeadStatus.PendingAssignment,
      statusStartedAt: now,
      priority: 'normal',
      latestRemark: '求职者自主投递，待平台分配',
      createdAt: now,
      updatedAt: now,
      followRecords: [],
    };

    return {
      application,
      lead,
    };
  }

  private requireUserScope(scope: CandidateScope): string {
    const userId = scope.userId?.trim();

    if (!userId) {
      throw new Error('Candidate scope is required');
    }

    return userId;
  }

  private requireEnterpriseScope(scope: EnterpriseApplicationScope): string {
    const companyId = scope.companyId?.trim();
    const accountId = scope.accountId?.trim();

    if (!companyId || !accountId) {
      throw new Error('Enterprise scope is required');
    }

    return companyId;
  }

  private requireEnterpriseOperator(scope: EnterpriseApplicationScope): string {
    this.requireEnterpriseScope(scope);

    return scope.accountId?.trim() as string;
  }

  private requireJobId(jobId: string | undefined): string {
    const normalizedJobId = jobId?.trim();

    if (!normalizedJobId) {
      throw new Error('Job id is required');
    }

    return normalizedJobId;
  }

  private assertEnterpriseApplicationActionAvailable(
    application: ApplicationRecord,
    action: EnterpriseApplicationActionCode,
  ): void {
    if (!isEnterpriseApplicationActionAvailable(application.status, action)) {
      throw new Error('Application action is not available');
    }
  }

  private async getEnterpriseApplicationForWrite(
    scope: EnterpriseApplicationScope,
    applicationId: string,
  ): Promise<ApplicationRecord> {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const application = await this.readRepository.getEnterpriseApplicationReadModel(companyId, applicationId);

      if (!application) {
        throw new Error('Application not found');
      }

      return application;
    }

    return this.getEnterpriseApplication(scope, applicationId);
  }

  private async transitionEnterpriseApplication(
    application: ApplicationRecord,
    status:
      | ApplicationStatus.Viewed
      | ApplicationStatus.NotSuitable
      | ApplicationStatus.Cancelled
      | ApplicationStatus.InterviewInvited,
    operatorId: string,
    input: { remark: string; viewedAt?: string },
    afterPersist?: (result: { application: ApplicationRecord }) => void,
  ): Promise<ApplicationRecord> {
    const updated = this.buildEnterpriseApplicationTransition(application, status, operatorId, input);

    if (this.writeRepository) {
      return this.writeRepository.updateApplicationStatus({ application: updated, afterPersist });
    }

    afterPersist?.({ application: updated });
    const saved = this.repository.saveApplication(updated);

    this.syncLeadApplicationStatus(saved);

    return saved;
  }

  private buildEnterpriseApplicationTransition(
    application: ApplicationRecord,
    status:
      | ApplicationStatus.Viewed
      | ApplicationStatus.NotSuitable
      | ApplicationStatus.Cancelled
      | ApplicationStatus.InterviewInvited,
    operatorId: string,
    input: { remark: string; viewedAt?: string },
  ): ApplicationRecord {
    const now = new Date().toISOString();

    return {
      ...application,
      status,
      statusSource: 'enterprise',
      sourceOperator: operatorId,
      viewedAt: input.viewedAt ?? application.viewedAt,
      updatedAt: now,
      statusHistory: [
        ...application.statusHistory,
        {
          historyId: `application-history-${safeIdPart(application.applicationId)}-${Date.parse(now)}`,
          fromStatus: application.status,
          toStatus: status,
          sourceType: 'enterprise',
          operatorId,
          remark: input.remark,
          createdAt: now,
        },
      ],
    };
  }

  private syncLeadApplicationStatus(application: ApplicationRecord): void {
    const lead = this.repository.listLeads().find((item) => item.applicationId === application.applicationId);

    if (!lead) {
      return;
    }

    this.repository.saveLead({
      ...lead,
      applicationStatus: application.status,
      statusStartedAt: application.statusHistory.at(-1)?.createdAt ?? application.updatedAt,
      latestRemark: application.statusHistory.at(-1)?.remark ?? lead.latestRemark,
      updatedAt: application.updatedAt,
    });
  }
}

function toApplicationCreateErrorMessage(reason: MiniappApplicationPrecheckBlockReason): string {
  const messageByReason = {
    job_not_found: 'Job not found',
    job_not_published: 'Job is not published',
    realname_required: 'Realname is required',
    disability_certification_required: 'Disability certification is required',
    resume_incomplete: 'Resume is incomplete',
    duplicate_application: 'Duplicate application',
  } satisfies Record<MiniappApplicationPrecheckBlockReason, string>;

  return messageByReason[reason];
}

function toMiniappApplicationErrorCode(reason: MiniappApplicationPrecheckBlockReason): MiniappApplicationErrorCode {
  const codeByReason = {
    job_not_found: MiniappApplicationErrorCode.JobNotFound,
    job_not_published: MiniappApplicationErrorCode.JobNotPublished,
    realname_required: MiniappApplicationErrorCode.RealnameRequired,
    disability_certification_required: MiniappApplicationErrorCode.DisabilityCertificationRequired,
    resume_incomplete: MiniappApplicationErrorCode.ResumeIncomplete,
    duplicate_application: MiniappApplicationErrorCode.DuplicateApplication,
  } satisfies Record<MiniappApplicationPrecheckBlockReason, MiniappApplicationErrorCode>;

  return codeByReason[reason];
}

function cloneResume(resume: ResumeRecord): ResumeRecord {
  return {
    ...resume,
    basicInfo: { ...resume.basicInfo },
    disabilityInfo: { ...resume.disabilityInfo },
    jobExpectations: resume.jobExpectations.map((expectation) => ({
      ...expectation,
      cities: [...expectation.cities],
      industries: expectation.industries ? [...expectation.industries] : undefined,
    })),
    experienceSummary: {
      educationExperiences: resume.experienceSummary.educationExperiences.map((experience) => ({ ...experience })),
      workExperiences: resume.experienceSummary.workExperiences.map((experience) => ({ ...experience })),
      skills: [...resume.experienceSummary.skills],
    },
    accessibilityTags: [...resume.accessibilityTags],
    attachments: resume.attachments.map((attachment) => ({ ...attachment })),
    missingRequiredFields: [...resume.missingRequiredFields],
  };
}

function hasRealname(resume: ResumeRecord): boolean {
  return Boolean(resume.basicInfo.name?.trim());
}

function hasApprovedDisabilityCertification(resume: ResumeRecord): boolean {
  return resume.disabilityInfo.disabilityAuthStatus === 'approved';
}

function createEmptyRuntimeResume(userId: string): ResumeRecord {
  const now = new Date().toISOString();

  return {
    resumeId: `resume-${userId}`,
    userId,
    basicInfo: {},
    disabilityInfo: {},
    jobExpectations: [],
    experienceSummary: {
      educationExperiences: [],
      workExperiences: [],
      skills: [],
    },
    accessibilityTags: [],
    attachments: [],
    completenessScore: 0,
    missingRequiredFields: ['name', 'mobile', 'jobExpectations', 'workCity', 'disabilityInfo', 'workExperienceOrEducation'],
    updatedAt: now,
  };
}

function createApplicationId(userId: string, jobId: string, submittedAt: string): string {
  return `application-${safeIdPart(userId)}-${safeIdPart(jobId)}-${Date.parse(submittedAt)}`;
}

function matchesDateRange(value: string, range: { startDate?: string; endDate?: string }): boolean {
  const day = value.slice(0, 10);
  return (!range.startDate || day >= range.startDate) && (!range.endDate || day <= range.endDate);
}

function createLeadId(applicationId: string): string {
  return `lead-${applicationId}`;
}

function createInterviewId(applicationId: string, createdAt: string, sequence: number): string {
  return `interview-${safeIdPart(applicationId)}-${Date.parse(createdAt)}-${sequence}`;
}

function createInterviewHistoryId(
  applicationId: string,
  status: InterviewStatus,
  createdAt: string,
  sequence: number,
): string {
  return `interview-history-${safeIdPart(applicationId)}-${status}-${Date.parse(createdAt)}-${sequence}`;
}

function buildPendingConfirmationInterview(params: {
  applicationId: string;
  defaultRemark: string;
  input: InviteEnterpriseApplicationInterviewRequestDto;
  now: string;
  operatorId: string;
  sequence: number;
}): ApplicationInterviewRecord {
  return {
    interviewId: createInterviewId(params.applicationId, params.now, params.sequence),
    applicationId: params.applicationId,
    status: InterviewStatus.PendingConfirmation,
    interviewTime: params.input.interviewTime,
    interviewMethod: params.input.interviewMethod,
    interviewLink: params.input.interviewLink,
    interviewLocation: params.input.interviewLocation,
    contactName: params.input.contactName,
    contactMobile: params.input.contactMobile,
    remark: params.input.remark,
    statusHistory: [
      {
        historyId: createInterviewHistoryId(params.applicationId, InterviewStatus.PendingConfirmation, params.now, 1),
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'enterprise',
        operatorId: params.operatorId,
        remark: params.input.remark ?? params.defaultRemark,
        createdAt: params.now,
      },
    ],
    createdAt: params.now,
    updatedAt: params.now,
  };
}

export function validateEnterpriseInterviewInviteInput(input: InviteEnterpriseApplicationInterviewRequestDto): void {
  const method = input.interviewMethod;
  if (method !== 'online' && method !== 'onsite' && method !== 'phone') {
    throw new BadRequestException('面试方式必须为 online、onsite 或 phone');
  }

  const linkProvided = Object.hasOwn(input, 'interviewLink');
  const locationProvided = Object.hasOwn(input, 'interviewLocation');
  const hasLink = Boolean(input.interviewLink?.trim());
  const hasLocation = Boolean(input.interviewLocation?.trim());

  if (method === 'online' && (!linkProvided || !hasLink || locationProvided)) {
    throw new BadRequestException('线上面试必须仅提交非空 interviewLink');
  }
  if (method === 'onsite' && (!locationProvided || !hasLocation || linkProvided)) {
    throw new BadRequestException('现场面试必须仅提交非空 interviewLocation');
  }
  if (method === 'phone' && (linkProvided || locationProvided)) {
    throw new BadRequestException('电话面试不得提交 interviewLink 或 interviewLocation');
  }
}

function safeIdPart(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
}

function normalizePage(value: number | string | undefined): number {
  const page = Number(value ?? 1);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function normalizePageSize(value: number | string | undefined): number {
  const pageSize = Number(value ?? 20);
  return Number.isFinite(pageSize) && pageSize > 0 ? Math.min(100, Math.floor(pageSize)) : 20;
}

function pageItems<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

function matchesEnterpriseApplicationQuery(application: ApplicationRecord, query: EnterpriseApplicationQuery): boolean {
  const resume = application.resumeSnapshot;
  const keyword = normalizeKeyword(query.keyword);
  const candidateName = normalizeKeyword(query.candidateName);
  const jobTitle = normalizeKeyword(query.jobTitle);
  const status = normalizeKeyword(query.status);
  const experience = normalizeKeyword(query.resumeExperience ?? query.experience);
  const education = normalizeKeyword(query.resumeEducation ?? query.education);

  return (
    matchesAny(keyword, [
      resume.basicInfo.name,
      resume.basicInfo.mobile,
      application.jobTitle,
      application.companyName,
      ...resume.jobExpectations.flatMap((expectation) => [expectation.title, ...expectation.cities]),
    ]) &&
    matchesAny(candidateName, [resume.basicInfo.name]) &&
    matchesAny(jobTitle, [application.jobTitle]) &&
    matchesExact(status, application.status) &&
    matchesAny(experience, [resume.basicInfo.workYears]) &&
    matchesAny(education, [resume.basicInfo.highestEducation])
  );
}

function normalizeKeyword(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? '';
}

function matchesAny(keyword: string, values: Array<string | undefined>): boolean {
  return !keyword || values.some((value) => value?.toLowerCase().includes(keyword));
}

function matchesExact(keyword: string, value: string | undefined): boolean {
  return !keyword || value === keyword;
}

function maskMobile(mobile?: string): string | undefined {
  if (!mobile || mobile.length < 7) {
    return mobile;
  }

  return `${mobile.slice(0, 3)}****${mobile.slice(-4)}`;
}
