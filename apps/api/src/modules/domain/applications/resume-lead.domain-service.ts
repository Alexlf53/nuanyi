import {
  AdminApplicationLeadQueryDto,
  ApplicationStatus,
  canReinviteFromInterviewStatus,
  canTransitionInterviewStatus,
  EnterpriseApplicationActionCode,
  DeliveryLeadStatus,
  InviteEnterpriseApplicationInterviewRequestDto,
  InterviewStatus,
  EnterpriseApplicationQueryDto,
  isEnterpriseApplicationActionAvailable,
  JobStatus,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
  MiniappApplicationPrecheckBlockReason,
  TransitionInterviewRequestDto,
  EnterpriseInterviewQueryDto,
  MiniappInterviewQueryDto,
} from '@nuanyi/shared-kernel';
import { Injectable } from '@nestjs/common';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
  ApplicationJobRecord,
  AdminLeadScope,
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  CandidateScope,
  EnterpriseApplicationScope,
  ResumeLeadRepositoryPort,
  ResumeRecord,
  SaveResumeInput,
  InterviewReadFilter,
} from './resume-lead.contracts';
import { ResumeLeadRepository } from './resume-lead.repository';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

export type EnterpriseApplicationQuery = EnterpriseApplicationQueryDto;
export type AdminLeadQuery = AdminApplicationLeadQueryDto;
export type EnterpriseInterviewQuery = EnterpriseInterviewQueryDto;
export type MiniappInterviewQuery = MiniappInterviewQueryDto;

@Injectable()
export class ResumeLeadDomainService {
  constructor(
    private readonly repository: ResumeLeadRepositoryPort = new ResumeLeadRepository(),
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null = null,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null = null,
  ) {}

  getCurrentResume(scope: CandidateScope): ResumeRecord {
    const userId = this.requireUserScope(scope);
    const existing = this.repository.getResumeByUserId(userId);

    return existing ?? this.repository.saveResume(createEmptyResume(userId));
  }

  saveCurrentResume(scope: CandidateScope, input: SaveResumeInput): ResumeRecord {
    const current = this.getCurrentResume(scope);
    const updated: ResumeRecord = {
      ...current,
      basicInfo: {
        ...current.basicInfo,
        ...input.basicInfo,
      },
      disabilityInfo: {
        ...current.disabilityInfo,
        ...input.disabilityInfo,
      },
      jobExpectations: input.jobExpectations ?? current.jobExpectations,
      experienceSummary: {
        educationExperiences: input.educationExperiences ?? current.experienceSummary.educationExperiences,
        workExperiences: input.workExperiences ?? current.experienceSummary.workExperiences,
        skills: input.skills ?? current.experienceSummary.skills,
      },
      accessibilityTags: input.accessibilityTags ?? current.accessibilityTags,
      updatedAt: new Date().toISOString(),
    };
    const completeness = calculateCompleteness(updated);

    return this.repository.saveResume({
      ...updated,
      completenessScore: completeness.score,
      missingRequiredFields: completeness.missingRequiredFields,
    });
  }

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

    if (resume.missingRequiredFields.length > 0) {
      blockReasons.push('resume_incomplete');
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

  createMiniappApplication(scope: CandidateScope, input: { jobId: string }) {
    const { application, lead } = this.prepareMiniappApplication(scope, input);

    if (this.writeRepository) {
      return this.writeRepository.createApplicationWithLead({ application, lead });
    }

    return {
      application: this.repository.saveApplication(application),
      lead: this.repository.saveLead(lead),
    };
  }

  private prepareMiniappApplication(scope: CandidateScope, input: { jobId: string }) {
    const precheck = this.precheckMiniappApplication(scope, input);
    const blockingReason = precheck.blockReasons[0];

    if (blockingReason) {
      throw new Error(toApplicationCreateErrorMessage(blockingReason));
    }

    const job = precheck.job as ApplicationJobRecord;
    const resumeSnapshot = cloneResume(precheck.resume);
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

  listEnterpriseApplications(scope: EnterpriseApplicationScope, query: EnterpriseApplicationQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const all = this.repository
      .listApplications()
      .filter((application) => application.companyId === companyId)
      .filter((application) => matchesEnterpriseApplicationQuery(application, query));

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

    return application;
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

  async markEnterpriseApplicationSuitable(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationSuitableRequestDto,
  ): Promise<ApplicationRecord> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'mark_suitable');

    return this.transitionEnterpriseApplication(application, ApplicationStatus.SuitablePendingInvite, operatorId, {
      remark: input.remark ?? '企业标记候选人合适，待邀约面试',
    });
  }

  async markEnterpriseApplicationNotSuitable(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationNotSuitableRequestDto,
  ): Promise<ApplicationRecord> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'mark_not_suitable');

    return this.transitionEnterpriseApplication(application, ApplicationStatus.NotSuitable, operatorId, {
      remark: input.reason ?? input.remark ?? '企业标记候选人不合适',
    });
  }

  async inviteEnterpriseApplicationInterview(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: InviteEnterpriseApplicationInterviewRequestDto,
  ): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }> {
    const operatorId = this.requireEnterpriseOperator(scope);
    const application = await this.getEnterpriseApplicationForWrite(scope, applicationId);

    this.assertEnterpriseApplicationActionAvailable(application, 'invite_interview');

    const updated = this.buildEnterpriseApplicationTransition(application, ApplicationStatus.InterviewInvited, operatorId, {
      remark: input.remark ?? '企业发起面试邀约',
    });
    const now = updated.updatedAt;
    const interviewSequence = this.repository.listInterviewsByApplicationId(updated.applicationId).length + 1;
    const interview: ApplicationInterviewRecord = {
      interviewId: createInterviewId(updated.applicationId, now, interviewSequence),
      applicationId: updated.applicationId,
      status: InterviewStatus.PendingConfirmation,
      interviewTime: input.interviewTime,
      interviewMethod: input.interviewMethod,
      interviewAddress: input.interviewAddress,
      contactName: input.contactName,
      contactMobile: input.contactMobile,
      remark: input.remark,
      statusHistory: [
        {
          historyId: createInterviewHistoryId(updated.applicationId, InterviewStatus.PendingConfirmation, now, 1),
          toStatus: InterviewStatus.PendingConfirmation,
          sourceType: 'enterprise',
          operatorId,
          remark: input.remark ?? '企业发起面试邀约',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    if (this.writeRepository) {
      return this.writeRepository.inviteEnterpriseApplicationInterview({ application: updated, interview });
    }

    const savedApplication = this.repository.saveApplication(updated);
    this.syncLeadApplicationStatus(savedApplication);
    const savedInterview = this.repository.saveInterview(interview);

    return { application: savedApplication, interview: savedInterview };
  }

  transitionInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): ApplicationInterviewRecord {
    const operatorId = this.requireEnterpriseOperator(scope);
    const interview = this.getEnterpriseInterview(scope, interviewId);

    if (!canTransitionInterviewStatus(interview.status, input.status)) {
      throw new Error('Interview transition is not available');
    }

    return this.saveInterviewTransition(interview, input.status, {
      sourceType: 'enterprise',
      operatorId,
      remark: input.remark,
    });
  }

  transitionCandidateInterview(
    scope: CandidateScope,
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): ApplicationInterviewRecord {
    const userId = this.requireUserScope(scope);
    const interview = this.getCandidateInterview(userId, interviewId);

    if (!canTransitionInterviewStatus(interview.status, input.status)) {
      throw new Error('Interview transition is not available');
    }

    return this.saveInterviewTransition(interview, input.status, {
      sourceType: 'candidate',
      operatorId: userId,
      remark: input.remark,
    });
  }

  reinviteEnterpriseApplicationInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
    input: InviteEnterpriseApplicationInterviewRequestDto,
  ): { previousInterview: ApplicationInterviewRecord; interview: ApplicationInterviewRecord } {
    const operatorId = this.requireEnterpriseOperator(scope);
    const previousInterview = this.getEnterpriseInterview(scope, interviewId);

    if (!canReinviteFromInterviewStatus(previousInterview.status)) {
      throw new Error('Interview reinvite is not available');
    }

    const application = this.getEnterpriseApplication(scope, previousInterview.applicationId);
    const now = new Date().toISOString();
    const interviewSequence = this.repository.listInterviewsByApplicationId(application.applicationId).length + 1;
    const interview = this.repository.saveInterview({
      interviewId: createInterviewId(application.applicationId, now, interviewSequence),
      applicationId: application.applicationId,
      status: InterviewStatus.PendingConfirmation,
      interviewTime: input.interviewTime,
      interviewMethod: input.interviewMethod,
      interviewAddress: input.interviewAddress,
      contactName: input.contactName,
      contactMobile: input.contactMobile,
      remark: input.remark,
      statusHistory: [
        {
          historyId: createInterviewHistoryId(application.applicationId, InterviewStatus.PendingConfirmation, now, 1),
          toStatus: InterviewStatus.PendingConfirmation,
          sourceType: 'enterprise',
          operatorId,
          remark: input.remark ?? '企业再次发起面试邀约',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    });

    return {
      previousInterview,
      interview,
    };
  }

  listEnterpriseInterviews(scope: EnterpriseApplicationScope, query: EnterpriseInterviewQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const all = this.repository.listEnterpriseInterviewReadModels(companyId, toInterviewReadFilter(query));

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
    };
  }

  async listEnterpriseInterviewsRead(scope: EnterpriseApplicationScope, query: EnterpriseInterviewQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);

    if (this.readRepository) {
      const all = await this.readRepository.listEnterpriseInterviewReadModels(companyId, toInterviewReadFilter(query));

      return {
        items: pageItems(all, page, pageSize),
        pagination: toPageMeta(page, pageSize, all.length),
      };
    }

    return this.listEnterpriseInterviews(scope, query);
  }

  getEnterpriseInterviewDetail(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    const companyId = this.requireEnterpriseScope(scope);
    const model = this.repository.getEnterpriseInterviewReadModel(companyId, interviewId);

    if (!model) {
      throw new Error('Interview not found');
    }

    return model;
  }

  async getEnterpriseInterviewDetailRead(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    const companyId = this.requireEnterpriseScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getEnterpriseInterviewReadModel(companyId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model;
    }

    return this.getEnterpriseInterviewDetail(scope, interviewId);
  }

  listCandidateInterviews(scope: CandidateScope, query: MiniappInterviewQuery) {
    const userId = this.requireUserScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const all = this.repository.listCandidateInterviewReadModels(userId, toInterviewReadFilter(query));

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
    };
  }

  async listCandidateInterviewsRead(scope: CandidateScope, query: MiniappInterviewQuery) {
    const userId = this.requireUserScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);

    if (this.readRepository) {
      const all = await this.readRepository.listCandidateInterviewReadModels(userId, toInterviewReadFilter(query));

      return {
        items: pageItems(all, page, pageSize),
        pagination: toPageMeta(page, pageSize, all.length),
      };
    }

    return this.listCandidateInterviews(scope, query);
  }

  getCandidateInterviewDetail(
    scope: CandidateScope,
    interviewId: string,
  ): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    const userId = this.requireUserScope(scope);
    const model = this.repository.getCandidateInterviewReadModel(userId, interviewId);

    if (!model) {
      throw new Error('Interview not found');
    }

    return model;
  }

  async getCandidateInterviewDetailRead(
    scope: CandidateScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    const userId = this.requireUserScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getCandidateInterviewReadModel(userId, interviewId);

      if (!model) {
        throw new Error('Interview not found');
      }

      return model;
    }

    return this.getCandidateInterviewDetail(scope, interviewId);
  }

  listAdminLeads(scope: AdminLeadScope, query: AdminLeadQuery) {
    this.requireAdminScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);
    const applications = new Map(
      this.repository.listApplications().map((application) => [application.applicationId, application]),
    );
    const all = this.repository
      .listLeads()
      .filter((lead) => matchesAdminLeadQuery(lead, applications.get(lead.applicationId), query));

    return {
      items: pageItems(all, page, pageSize),
      pagination: toPageMeta(page, pageSize, all.length),
    };
  }

  async listAdminLeadsRead(scope: AdminLeadScope, query: AdminLeadQuery) {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const page = normalizePage(query.page);
      const pageSize = normalizePageSize(query.pageSize);
      const all = await this.readRepository.listAdminLeadReadModels(query);

      return {
        items: pageItems(all.map(({ lead }) => lead), page, pageSize),
        pagination: toPageMeta(page, pageSize, all.length),
      };
    }

    return this.listAdminLeads(scope, query);
  }

  getAdminLead(scope: AdminLeadScope, leadId: string): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
    this.requireAdminScope(scope);
    const lead = this.repository.getLeadById(leadId);

    if (!lead) {
      throw new Error('Lead not found');
    }

    const application = this.repository.getApplicationById(lead.applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    return { lead, application };
  }

  async getAdminLeadRead(
    scope: AdminLeadScope,
    leadId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);

    if (this.readRepository) {
      const model = await this.readRepository.getAdminLeadReadModel(leadId);

      if (!model) {
        throw new Error('Lead not found');
      }

      return model;
    }

    return this.getAdminLead(scope, leadId);
  }

  assignAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { assignedTo: string | undefined },
  ): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
    this.requireAdminScope(scope);
    const assignedTo = this.requireAssignedTo(input.assignedTo);
    const { lead, application } = this.getAdminLead(scope, leadId);

    if (lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be assigned');
    }

    const now = new Date().toISOString();
    const updated = this.repository.saveLead({
      ...lead,
      leadStatus: DeliveryLeadStatus.PendingFollow,
      statusStartedAt: now,
      assignedTo,
      assignedStaffId: assignedTo,
      latestRemark: '线索已分配，待客服跟进',
      updatedAt: now,
    });

    return { lead: updated, application };
  }

  followAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: {
      contactTarget: 'candidate' | 'enterprise';
      note: string | undefined;
      demandTags?: string[];
      nextFollowAt?: string;
    },
  ): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
    const operatorId = this.requireAdminScope(scope);
    const note = this.requireFollowNote(input.note);
    const { lead, application } = this.getAdminLead(scope, leadId);

    if (lead.leadStatus === DeliveryLeadStatus.PendingAssignment) {
      throw new Error('Lead must be assigned before follow-up');
    }

    if (lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be followed');
    }

    const now = new Date().toISOString();
    const enteringFollowing = lead.leadStatus !== DeliveryLeadStatus.Following;
    const updated = this.repository.saveLead({
      ...lead,
      leadStatus: DeliveryLeadStatus.Following,
      statusStartedAt: enteringFollowing ? now : lead.statusStartedAt,
      latestRemark: note,
      nextFollowAt: input.nextFollowAt,
      updatedAt: now,
      followRecords: [
        ...lead.followRecords,
        {
          followId: `follow-${safeIdPart(lead.leadId)}-${Date.parse(now)}`,
          contactTarget: input.contactTarget,
          contactResult: 'follow_recorded',
          note,
          demandTags: input.demandTags ?? [],
          nextFollowAt: input.nextFollowAt,
          operatorId,
          createdAt: now,
        },
      ],
    });

    return { lead: updated, application };
  }

  completeAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { completionReason: string | undefined },
  ): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
    this.requireAdminScope(scope);
    const completionReason = this.requireCompletionReason(input.completionReason);
    const { lead, application } = this.getAdminLead(scope, leadId);

    if (lead.leadStatus !== DeliveryLeadStatus.Following) {
      throw new Error('Lead must be following before completion');
    }

    const now = new Date().toISOString();
    const updated = this.repository.saveLead({
      ...lead,
      leadStatus: DeliveryLeadStatus.Completed,
      statusStartedAt: now,
      completionReason,
      latestRemark: `完单原因：${completionReason}`,
      updatedAt: now,
    });

    return { lead: updated, application };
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

  private requireAdminScope(scope: AdminLeadScope): string {
    const accountId = scope.accountId?.trim();

    if (!accountId) {
      throw new Error('Admin scope is required');
    }

    return accountId;
  }

  private requireJobId(jobId: string | undefined): string {
    const normalizedJobId = jobId?.trim();

    if (!normalizedJobId) {
      throw new Error('Job id is required');
    }

    return normalizedJobId;
  }

  private requireAssignedTo(assignedTo: string | undefined): string {
    const normalized = assignedTo?.trim();

    if (!normalized) {
      throw new Error('Assigned staff is required');
    }

    return normalized;
  }

  private requireFollowNote(note: string | undefined): string {
    const normalized = note?.trim();

    if (!normalized) {
      throw new Error('Follow-up note is required');
    }

    return normalized;
  }

  private requireCompletionReason(completionReason: string | undefined): string {
    const normalized = completionReason?.trim();

    if (!normalized) {
      throw new Error('Completion reason is required');
    }

    return normalized;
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
    status: ApplicationStatus.SuitablePendingInvite | ApplicationStatus.NotSuitable | ApplicationStatus.InterviewInvited,
    operatorId: string,
    input: { remark: string },
  ): Promise<ApplicationRecord> {
    const updated = this.buildEnterpriseApplicationTransition(application, status, operatorId, input);

    if (this.writeRepository) {
      return this.writeRepository.updateApplicationStatus({ application: updated });
    }

    const saved = this.repository.saveApplication(updated);

    this.syncLeadApplicationStatus(saved);

    return saved;
  }

  private buildEnterpriseApplicationTransition(
    application: ApplicationRecord,
    status: ApplicationStatus.SuitablePendingInvite | ApplicationStatus.NotSuitable | ApplicationStatus.InterviewInvited,
    operatorId: string,
    input: { remark: string },
  ): ApplicationRecord {
    const now = new Date().toISOString();

    return {
      ...application,
      status,
      statusSource: 'enterprise',
      sourceOperator: operatorId,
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
      updatedAt: application.updatedAt,
    });
  }

  private getEnterpriseInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): ApplicationInterviewRecord {
    const companyId = this.requireEnterpriseScope(scope);
    const interview = this.repository.getInterviewById(interviewId);

    if (!interview) {
      throw new Error('Interview not found');
    }

    const application = this.repository.getApplicationById(interview.applicationId);
    if (!application || application.companyId !== companyId) {
      throw new Error('Interview not found');
    }

    return interview;
  }

  private getCandidateInterview(userId: string, interviewId: string): ApplicationInterviewRecord {
    const interview = this.repository.getInterviewById(interviewId);

    if (!interview) {
      throw new Error('Interview not found');
    }

    const application = this.repository.getApplicationById(interview.applicationId);
    if (!application || application.userId !== userId) {
      throw new Error('Interview not found');
    }

    return interview;
  }

  private saveInterviewTransition(
    interview: ApplicationInterviewRecord,
    status: InterviewStatus,
    input: {
      sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
      operatorId?: string;
      remark?: string;
    },
  ): ApplicationInterviewRecord {
    const now = new Date().toISOString();

    return this.repository.saveInterview({
      ...interview,
      status,
      updatedAt: now,
      statusHistory: [
        ...interview.statusHistory,
        {
          historyId: createInterviewHistoryId(interview.applicationId, status, now, interview.statusHistory.length + 1),
          fromStatus: interview.status,
          toStatus: status,
          sourceType: input.sourceType,
          operatorId: input.operatorId,
          remark: input.remark,
          createdAt: now,
        },
      ],
    });
  }
}

function toApplicationCreateErrorMessage(reason: MiniappApplicationPrecheckBlockReason): string {
  const messageByReason = {
    job_not_found: 'Job not found',
    job_not_published: 'Job is not published',
    resume_incomplete: 'Resume is incomplete',
    duplicate_application: 'Duplicate application',
  } satisfies Record<MiniappApplicationPrecheckBlockReason, string>;

  return messageByReason[reason];
}

function createEmptyResume(userId: string): ResumeRecord {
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

function createApplicationId(userId: string, jobId: string, submittedAt: string): string {
  return `application-${safeIdPart(userId)}-${safeIdPart(jobId)}-${Date.parse(submittedAt)}`;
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

function safeIdPart(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
}

function calculateCompleteness(resume: ResumeRecord): { score: number; missingRequiredFields: string[] } {
  const missingRequiredFields = [
    resume.basicInfo.name ? null : 'name',
    resume.basicInfo.mobile ? null : 'mobile',
    resume.jobExpectations.length > 0 ? null : 'jobExpectations',
    resume.jobExpectations.some((expectation) => expectation.cities.length > 0) ? null : 'workCity',
    resume.disabilityInfo.disabilityType && resume.disabilityInfo.disabilityAuthStatus ? null : 'disabilityInfo',
    resume.experienceSummary.educationExperiences.length > 0 || resume.experienceSummary.workExperiences.length > 0
      ? null
      : 'workExperienceOrEducation',
  ].filter((item): item is string => Boolean(item));

  return {
    missingRequiredFields,
    score: Math.round(((6 - missingRequiredFields.length) / 6) * 100),
  };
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

function matchesAdminLeadQuery(
  lead: ApplicationLeadRecord,
  application: ApplicationRecord | undefined,
  query: AdminLeadQuery,
): boolean {
  const resume = application?.resumeSnapshot;
  const keyword = normalizeKeyword(query.keyword);
  const candidateNameOrMobile = normalizeKeyword(query.candidateNameOrMobile);
  const companyName = normalizeKeyword(query.companyName);
  const jobTitle = normalizeKeyword(query.jobTitle);
  const status = normalizeKeyword(query.status);
  const city = normalizeKeyword(query.city);

  return (
    matchesAny(keyword, [
      lead.candidateName,
      resume?.basicInfo.mobile,
      lead.companyName,
      lead.jobTitle,
      ...(resume?.jobExpectations.flatMap((expectation) => [expectation.title, ...expectation.cities]) ?? []),
    ]) &&
    matchesAny(candidateNameOrMobile, [lead.candidateName, resume?.basicInfo.mobile, lead.candidateMobileMasked]) &&
    matchesAny(companyName, [lead.companyName]) &&
    matchesAny(jobTitle, [lead.jobTitle]) &&
    (matchesExact(status, lead.leadStatus) || matchesExact(status, lead.applicationStatus)) &&
    matchesAny(city, resume?.jobExpectations.flatMap((expectation) => expectation.cities) ?? []) &&
    matchesDateRange(application?.submittedAt, query.submittedFrom, query.submittedTo)
  );
}

function parseInterviewStatusQuery(status: string | undefined): InterviewStatus | undefined {
  const normalized = normalizeKeyword(status);

  if (!normalized) {
    return undefined;
  }

  if (Object.values(InterviewStatus).includes(normalized as InterviewStatus)) {
    return normalized as InterviewStatus;
  }

  throw new Error('Invalid interview status');
}

function toInterviewReadFilter(query: EnterpriseInterviewQuery | MiniappInterviewQuery): InterviewReadFilter {
  return {
    status: parseInterviewStatusQuery(query.status),
    keyword: normalizeKeyword(query.keyword),
  };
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

function matchesDateRange(value: string | undefined, from: string | undefined, to: string | undefined): boolean {
  if (!value) {
    return false;
  }

  return (!from || value >= from) && (!to || value <= to);
}

function maskMobile(mobile?: string): string | undefined {
  if (!mobile || mobile.length < 7) {
    return mobile;
  }

  return `${mobile.slice(0, 3)}****${mobile.slice(-4)}`;
}
