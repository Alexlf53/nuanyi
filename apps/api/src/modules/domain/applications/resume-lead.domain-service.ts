import {
  ApplicationStatus,
  AdminInterviewQueryDto,
  AdminApplicationLeadQueryDto,
  CancelEnterpriseApplicationRequestDto,
  EnterpriseCandidateQueryDto,
  DeliveryLeadStatus,
  InterviewStatus,
  InviteEnterpriseApplicationInterviewRequestDto,
  EnterpriseApplicationQueryDto,
  MarkEnterpriseApplicationViewedRequestDto,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
  TransitionInterviewRequestDto,
  EnterpriseInterviewQueryDto,
  MiniappInterviewQueryDto,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';
import { Injectable } from '@nestjs/common';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../foundation/audit-log/audit-log-writer';
import { Inject } from '@nestjs/common';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
  AdminLeadScope,
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  CandidateScope,
  EnterpriseApplicationScope,
  ResumeLeadRepositoryPort,
  ResumeRecord,
  SaveResumeAttachmentInput,
  SaveResumeInput,
} from './resume-lead.contracts';
import { ResumeLeadApplicationDomainService } from './resume-lead.application-domain-service';
import { ResumeLeadInterviewDomainService } from './resume-lead.interview-domain-service';
import { ResumeLeadRepository } from './resume-lead.repository';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

export type EnterpriseApplicationQuery = EnterpriseApplicationQueryDto;
export type AdminLeadQuery = AdminApplicationLeadQueryDto;
export type EnterpriseInterviewQuery = EnterpriseInterviewQueryDto;
export type MiniappInterviewQuery = MiniappInterviewQueryDto;
export type AdminInterviewQuery = AdminInterviewQueryDto;
export type EnterpriseCandidateQuery = EnterpriseCandidateQueryDto;

@Injectable()
export class ResumeLeadDomainService {
  private readonly applicationService: ResumeLeadApplicationDomainService;
  private readonly interviewService: ResumeLeadInterviewDomainService;

  constructor(
    private readonly repository: ResumeLeadRepositoryPort = new ResumeLeadRepository(),
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null = null,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null = null,
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter?: AuditLogWriterPort,
  ) {
    this.applicationService = new ResumeLeadApplicationDomainService(
      repository,
      readRepository,
      writeRepository,
      (scope) => this.getCurrentResume(scope),
    );
    this.interviewService = new ResumeLeadInterviewDomainService(
      repository,
      readRepository,
      writeRepository,
      this.applicationService,
    );
  }

  listJobExpectations(scope: CandidateScope) {
    const resume = this.getCurrentResume(scope);
    return resume.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async createJobExpectation(
    scope: CandidateScope,
    input: { title: string; cities: string[]; salaryExpectation?: string; industries?: string[] },
  ) {
    const resume = this.getCurrentResume(scope);
    if (resume.jobExpectations.length >= 3) {
      throw new Error('求职期望最多 3 条');
    }
    const next = {
      expectationId: `expectation-${Date.now()}`,
      title: input.title,
      cities: input.cities,
      salaryExpectation: input.salaryExpectation,
      industries: input.industries,
    };
    const saved = this.saveCurrentResume(scope, {
      jobExpectations: [...resume.jobExpectations, next],
    });
    await this.auditLogWriter?.write({
      category: 'leadWriteActions',
      actorKind: 'miniapp',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${saved.userId}:job-expectation:create`,
    });
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async updateJobExpectation(
    scope: CandidateScope,
    expectationId: string,
    input: { title: string; cities: string[]; salaryExpectation?: string; industries?: string[] },
  ) {
    const resume = this.getCurrentResume(scope);
    const jobExpectations = resume.jobExpectations.map((item) =>
      item.expectationId === expectationId ? { ...item, ...input } : item,
    );
    const saved = this.saveCurrentResume(scope, { jobExpectations });
    await this.auditLogWriter?.write({
      category: 'leadWriteActions',
      actorKind: 'miniapp',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${saved.userId}:job-expectation:update`,
    });
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async deleteJobExpectation(scope: CandidateScope, expectationId: string) {
    const resume = this.getCurrentResume(scope);
    if (resume.jobExpectations.length <= 1) {
      throw new Error('至少保留 1 条求职期望');
    }
    const next = resume.jobExpectations.filter((item) => item.expectationId !== expectationId);
    const saved = this.saveCurrentResume(scope, { jobExpectations: next });
    await this.auditLogWriter?.write({
      category: 'leadWriteActions',
      actorKind: 'miniapp',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${saved.userId}:job-expectation:delete`,
    });
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async setCurrentJobExpectation(scope: CandidateScope, expectationId: string) {
    const resume = this.getCurrentResume(scope);
    const current = resume.jobExpectations.find((item) => item.expectationId === expectationId);
    if (!current) {
      throw new Error('求职期望不存在');
    }
    const next = [current, ...resume.jobExpectations.filter((item) => item.expectationId !== expectationId)];
    const saved = this.saveCurrentResume(scope, { jobExpectations: next });
    await this.auditLogWriter?.write({
      category: 'leadWriteActions',
      actorKind: 'miniapp',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${saved.userId}:job-expectation:current`,
    });
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  getCurrentAddress(scope: CandidateScope) {
    const resume = this.getCurrentResume(scope);
    return resume.currentAddress ?? { address: '', longitude: 0, latitude: 0 };
  }

  async saveCurrentAddress(
    scope: CandidateScope,
    input: {
      province?: string;
      city?: string;
      district?: string;
      detailAddress?: string;
      address: string;
      longitude: number;
      latitude: number;
    },
  ) {
    const resume = this.getCurrentResume(scope);
    const saved = this.repository.saveResume({
      ...resume,
      currentAddress: input,
      updatedAt: new Date().toISOString(),
    });
    await this.auditLogWriter?.write({
      category: 'leadWriteActions',
      actorKind: 'miniapp',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${saved.userId}:address:update`,
    });
    return saved.currentAddress!;
  }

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

  async saveCurrentResumeAttachment(scope: CandidateScope, input: SaveResumeAttachmentInput): Promise<ResumeRecord> {
    const userId = this.requireUserScope(scope);
    const resume = this.repository.saveResumeAttachment(userId, input);
    const attachment = resume.attachments[0];
    if (attachment && this.writeRepository?.saveResumeAttachment) {
      await this.writeRepository.saveResumeAttachment({
        attachmentId: attachment.attachmentId,
        resumeId: resume.resumeId,
        userId,
        fileName: attachment.fileName,
        fileType: attachment.fileType,
        fileSize: attachment.fileSize,
        fileUrl: attachment.downloadUrl ?? attachment.storageUrl ?? input.fileUrl,
        uploadedAt: attachment.uploadedAt,
      });
    }
    return resume;
  }

  precheckMiniappApplication(scope: CandidateScope, input: { jobId: string }) {
    return this.applicationService.precheckMiniappApplication(scope, input);
  }

  createMiniappApplication(
    scope: CandidateScope,
    input: { jobId: string },
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['createMiniappApplication']>[2],
  ) {
    return this.applicationService.createMiniappApplication(scope, input, afterPersist);
  }

  listEnterpriseApplications(scope: EnterpriseApplicationScope, query: EnterpriseApplicationQuery) {
    return this.applicationService.listEnterpriseApplications(scope, query);
  }

  async listEnterpriseApplicationsRead(scope: EnterpriseApplicationScope, query: EnterpriseApplicationQuery) {
    return this.applicationService.listEnterpriseApplicationsRead(scope, query);
  }

  getEnterpriseApplication(scope: EnterpriseApplicationScope, applicationId: string): ApplicationRecord {
    return this.applicationService.getEnterpriseApplication(scope, applicationId);
  }

  async getEnterpriseApplicationRead(scope: EnterpriseApplicationScope, applicationId: string): Promise<ApplicationRecord> {
    return this.applicationService.getEnterpriseApplicationRead(scope, applicationId);
  }

  listCandidateApplications(scope: CandidateScope) {
    return this.applicationService.listCandidateApplications(scope);
  }

  async listCandidateApplicationsRead(scope: CandidateScope) {
    return this.applicationService.listCandidateApplicationsRead(scope);
  }

  async listCandidateApplicationsReadPage(scope: CandidateScope, pagination: { page: number; pageSize: number }) {
    return this.applicationService.listCandidateApplicationsReadPage(scope, pagination);
  }

  getCandidateApplication(scope: CandidateScope, applicationId: string): ApplicationRecord {
    return this.applicationService.getCandidateApplication(scope, applicationId);
  }

  async getCandidateApplicationRead(scope: CandidateScope, applicationId: string): Promise<ApplicationRecord> {
    return this.applicationService.getCandidateApplicationRead(scope, applicationId);
  }

  async hasApplicationRead(applicationId: string): Promise<boolean> {
    return this.applicationService.hasApplicationRead(applicationId);
  }

  async cancelCandidateApplication(scope: CandidateScope, applicationId: string, input: { reason?: string }) {
    return this.applicationService.cancelCandidateApplication(scope, applicationId, input);
  }
  async markEnterpriseApplicationSuitable(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationSuitableRequestDto,
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['markEnterpriseApplicationSuitable']>[3],
  ): Promise<ApplicationRecord> {
    return this.applicationService.markEnterpriseApplicationSuitable(scope, applicationId, input, afterPersist);
  }

  async markEnterpriseApplicationNotSuitable(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationNotSuitableRequestDto,
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['markEnterpriseApplicationNotSuitable']>[3],
  ): Promise<ApplicationRecord> {
    return this.applicationService.markEnterpriseApplicationNotSuitable(scope, applicationId, input, afterPersist);
  }

  async markEnterpriseApplicationViewed(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: MarkEnterpriseApplicationViewedRequestDto,
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['markEnterpriseApplicationViewed']>[3],
  ): Promise<ApplicationRecord> {
    return this.applicationService.markEnterpriseApplicationViewed(scope, applicationId, input, afterPersist);
  }

  async cancelEnterpriseApplication(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: CancelEnterpriseApplicationRequestDto,
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['cancelEnterpriseApplication']>[3],
  ): Promise<ApplicationRecord> {
    return this.applicationService.cancelEnterpriseApplication(scope, applicationId, input, afterPersist);
  }

  async inviteEnterpriseApplicationInterview(
    scope: EnterpriseApplicationScope,
    applicationId: string,
    input: InviteEnterpriseApplicationInterviewRequestDto,
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['inviteEnterpriseApplicationInterview']>[3],
  ): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }> {
    return this.applicationService.inviteEnterpriseApplicationInterview(scope, applicationId, input, afterPersist);
  }

  transitionInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): Promise<ApplicationInterviewRecord> {
    return this.interviewService.transitionInterview(scope, interviewId, input);
  }

  transitionCandidateInterview(
    scope: CandidateScope,
    interviewId: string,
    input: TransitionInterviewRequestDto,
  ): Promise<ApplicationInterviewRecord> {
    return this.interviewService.transitionCandidateInterview(scope, interviewId, input);
  }

  reinviteEnterpriseApplicationInterview(
    scope: EnterpriseApplicationScope,
    interviewId: string,
    input: InviteEnterpriseApplicationInterviewRequestDto,
  ): Promise<{ previousInterview: ApplicationInterviewRecord; interview: ApplicationInterviewRecord }> {
    return this.interviewService.reinviteEnterpriseApplicationInterview(scope, interviewId, input);
  }

  listEnterpriseInterviews(scope: EnterpriseApplicationScope, query: EnterpriseInterviewQuery) {
    return this.interviewService.listEnterpriseInterviews(scope, query);
  }

  async listEnterpriseInterviewsRead(scope: EnterpriseApplicationScope, query: EnterpriseInterviewQuery) {
    return this.interviewService.listEnterpriseInterviewsRead(scope, query);
  }

  getEnterpriseInterviewDetail(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    return this.interviewService.getEnterpriseInterviewDetail(scope, interviewId);
  }

  async getEnterpriseInterviewDetailRead(
    scope: EnterpriseApplicationScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    return this.interviewService.getEnterpriseInterviewDetailRead(scope, interviewId);
  }

  listCandidateInterviews(scope: CandidateScope, query: MiniappInterviewQuery) {
    return this.interviewService.listCandidateInterviews(scope, query);
  }

  async listCandidateInterviewsRead(scope: CandidateScope, query: MiniappInterviewQuery) {
    return this.interviewService.listCandidateInterviewsRead(scope, query);
  }

  getCandidateInterviewDetail(
    scope: CandidateScope,
    interviewId: string,
  ): { interview: ApplicationInterviewRecord; application: ApplicationRecord } {
    return this.interviewService.getCandidateInterviewDetail(scope, interviewId);
  }

  async getCandidateInterviewDetailRead(
    scope: CandidateScope,
    interviewId: string,
  ): Promise<{ interview: ApplicationInterviewRecord; application: ApplicationRecord }> {
    return this.interviewService.getCandidateInterviewDetailRead(scope, interviewId);
  }

  async hasInterviewRead(interviewId: string): Promise<boolean> {
    return this.interviewService.hasInterviewRead(interviewId);
  }

  listAdminInterviews(scope: AdminLeadScope, query: AdminInterviewQuery) {
    this.requireAdminScope(scope);
    return this.readRepository
      ? this.interviewService.listAdminInterviewsRead(query)
      : this.interviewService.listAdminInterviews(query);
  }

  getAdminInterview(scope: AdminLeadScope, interviewId: string) {
    this.requireAdminScope(scope);
    return this.readRepository
      ? this.interviewService.getAdminInterviewDetailRead(interviewId)
      : this.interviewService.getAdminInterviewDetail(interviewId);
  }

  followAdminInterview(scope: AdminLeadScope, interviewId: string, input: { note: string | undefined }) {
    return this.interviewService.followAdminInterview(scope, interviewId, input);
  }

  transitionAdminInterview(scope: AdminLeadScope, interviewId: string, input: TransitionInterviewRequestDto) {
    return this.interviewService.transitionAdminInterview(scope, interviewId, input);
  }

  listEnterpriseCandidates(scope: EnterpriseApplicationScope, query: EnterpriseCandidateQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const keyword = normalizeKeyword(query.keyword);
    const seen = new Set<string>();
    const items = this.repository
      .listApplications()
      .filter((application) => application.companyId === companyId)
      .map((application) => application.resumeSnapshot)
      .filter((resume) => {
        if (seen.has(resume.userId)) {
          return false;
        }
        seen.add(resume.userId);
        return matchesEnterpriseCandidateQuery(resume, keyword);
      });

    return items;
  }

  getEnterpriseCandidate(scope: EnterpriseApplicationScope, candidateId: string) {
    const companyId = this.requireEnterpriseScope(scope);
    const resume = this.repository.getResumeByUserId(candidateId);
    if (!resume) {
      throw new Error('Candidate not found');
    }
    const isVisibleToCompany = this.repository
      .listApplications()
      .some((application) => application.userId === candidateId && application.companyId === companyId);
    if (!isVisibleToCompany) {
      throw new Error('Candidate access denied');
    }
    return resume;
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
      .filter((lead) => isLeadInAdminScope(lead, scope))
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
      const all = (await this.readRepository.listAdminLeadReadModels(query))
        .filter(({ lead }) => isLeadInAdminScope(lead, scope));

      return {
        items: pageItems(all.map(({ lead }) => lead), page, pageSize),
        pagination: toPageMeta(page, pageSize, all.length),
      };
    }

    return this.listAdminLeads(scope, query);
  }

  async countAdminLeadStatuses(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) return this.readRepository.countAdminLeadStatuses();
    return countBy(this.repository.listLeads().filter((lead) => isLeadInAdminScope(lead, scope)), (lead) => lead.leadStatus);
  }

  async countAdminInterviewStatuses(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) return this.readRepository.countAdminInterviewStatuses();
    return countBy(this.repository.listInterviews(), (interview) => interview.status);
  }

  async countEnterpriseApplicationStatuses(scope: EnterpriseApplicationScope): Promise<Record<string, number>> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterpriseApplicationStatuses(companyId);
    return countBy(this.repository.listApplications().filter((application) => application.companyId === companyId), (application) => application.status);
  }

  async countEnterpriseInterviewStatuses(scope: EnterpriseApplicationScope): Promise<Record<string, number>> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterpriseInterviewStatuses(companyId);
    return countBy(this.repository.listInterviews().filter((interview) => this.repository.getApplicationById(interview.applicationId)?.companyId === companyId), (interview) => interview.status);
  }

  async countEnterpriseInterviewsToday(scope: EnterpriseApplicationScope, start: Date, end: Date): Promise<number> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterpriseInterviewsToday(companyId, start, end);
    return this.repository.listInterviews().filter((interview) => {
      const application = this.repository.getApplicationById(interview.applicationId);
      const time = interview.interviewTime ? new Date(interview.interviewTime) : null;
      return application?.companyId === companyId && time !== null && time >= start && time < end;
    }).length;
  }

  async countEnterprisePlatformOverrides(scope: EnterpriseApplicationScope): Promise<number> {
    const companyId = this.requireEnterpriseScope(scope);
    if (this.readRepository) return this.readRepository.countEnterprisePlatformOverrides(companyId);
    return this.repository.listApplications().filter((application) => application.companyId === companyId && (application.statusSource === 'platform' || application.statusHistory.some((history) => history.sourceType === 'platform'))).length;
  }

  async countAdminLeadsByCompany(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) {
      return this.readRepository.countAdminLeadsByCompany();
    }
    return this.repository.listLeads()
      .filter((lead) => isLeadInAdminScope(lead, scope))
      .reduce<Record<string, number>>((counts, lead) => {
        counts[lead.companyId] = (counts[lead.companyId] ?? 0) + 1;
        return counts;
      }, {});
  }

  async countAdminLeadsByJob(scope: AdminLeadScope): Promise<Record<string, number>> {
    this.requireAdminScope(scope);
    if (this.readRepository) {
      return this.readRepository.countAdminLeadsByJob();
    }
    return this.repository.listLeads()
      .filter((lead) => isLeadInAdminScope(lead, scope))
      .reduce<Record<string, number>>((counts, lead) => {
        counts[lead.jobId] = (counts[lead.jobId] ?? 0) + 1;
        return counts;
      }, {});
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

  async assignAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { assignedTo: string | undefined },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);
    const assignedTo = this.requireAssignedTo(input.assignedTo);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);

    if (lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be assigned');
    }

    const now = new Date().toISOString();
    const updated = {
      ...lead,
      leadStatus: DeliveryLeadStatus.PendingFollow,
      statusStartedAt: now,
      assignedTo,
      assignedStaffId: assignedTo,
      latestRemark: '线索已分配，待客服跟进',
      updatedAt: now,
    };

    return this.persistAdminLeadUpdate({ lead: updated, application });
  }

  async followAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: {
      contactTarget: 'candidate' | 'enterprise';
      note: string | undefined;
      demandTags?: string[];
      nextFollowAt?: string;
    },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    const operatorId = this.requireAdminScope(scope);
    const note = this.requireFollowNote(input.note);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);

    if (lead.leadStatus === DeliveryLeadStatus.PendingAssignment) {
      throw new Error('Lead must be assigned before follow-up');
    }

    if (lead.leadStatus === DeliveryLeadStatus.Completed) {
      throw new Error('Completed lead cannot be followed');
    }

    const now = new Date().toISOString();
    const enteringFollowing = lead.leadStatus !== DeliveryLeadStatus.Following;
    const followRecord = {
      followId: `follow-${safeIdPart(lead.leadId)}-${Date.parse(now)}`,
      contactTarget: input.contactTarget,
      contactResult: 'follow_recorded',
      note,
      demandTags: input.demandTags ?? [],
      nextFollowAt: input.nextFollowAt,
      operatorId,
      createdAt: now,
    };
    const updated = {
      ...lead,
      leadStatus: DeliveryLeadStatus.Following,
      statusStartedAt: enteringFollowing ? now : lead.statusStartedAt,
      latestRemark: note,
      nextFollowAt: input.nextFollowAt,
      updatedAt: now,
      followRecords: [
        ...lead.followRecords,
        followRecord,
      ],
    };

    return this.persistAdminLeadUpdate({ lead: updated, application, followRecord });
  }

  async completeAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { completionReason: string | undefined },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    this.requireAdminScope(scope);
    const completionReason = this.requireCompletionReason(input.completionReason);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);

    if (lead.leadStatus !== DeliveryLeadStatus.Following) {
      throw new Error('Lead must be following before completion');
    }

    const now = new Date().toISOString();
    const updated = {
      ...lead,
      leadStatus: DeliveryLeadStatus.Completed,
      statusStartedAt: now,
      completionReason,
      latestRemark: `完单原因：${completionReason}`,
      updatedAt: now,
    };

    return this.persistAdminLeadUpdate({ lead: updated, application });
  }

  async overrideAdminApplicationStatus(
    scope: AdminLeadScope,
    leadId: string,
    input: {
      targetStatus: string;
      reason: string;
      operatorName: string;
      contactTarget?: 'candidate' | 'enterprise';
      interviewStatus?: string;
      interviewInfo?: {
        interviewTime?: string;
        interviewMethod?: string;
        interviewAddress?: string;
        contactName?: string;
        contactMobile?: string;
        remark?: string;
      };
    },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord; interview?: ApplicationInterviewRecord }> {
    const operatorId = this.requireAdminScope(scope);
    const { lead, application } = await this.getAdminLeadForWrite(scope, leadId);
    const remark = `${input.operatorName}：${input.reason}`;

    if (input.targetStatus === ApplicationStatus.InterviewInvited) {
      const invited = await this.applicationService.inviteEnterpriseApplicationInterview(
        { companyId: application.companyId, accountId: operatorId },
        application.applicationId,
        {
          interviewTime: input.interviewInfo?.interviewTime,
          interviewMethod: input.interviewInfo?.interviewMethod,
          interviewAddress: input.interviewInfo?.interviewAddress,
          contactName: input.interviewInfo?.contactName,
          contactMobile: input.interviewInfo?.contactMobile,
          remark: input.interviewInfo?.remark ?? remark,
        },
      );
      const updatedLead = await this.appendOverrideFollowRecord({
        leadId,
        lead,
        application: invited.application,
        operatorId,
        remark,
        contactTarget: input.contactTarget,
      });
      return {
        lead: updatedLead,
        application: invited.application,
        interview: invited.interview,
      };
    }

    const targetInterviewStatus = resolveOverrideInterviewStatus(input.targetStatus, input.interviewStatus);
    if (targetInterviewStatus) {
      const interviewPage = await this.listAdminInterviews(scope, { page: 1, pageSize: 50 });
      const interviewModel = interviewPage.items.find(
        (item) => item.application.applicationId === application.applicationId,
      );
      if (!interviewModel) {
        throw new Error('当前投递暂无可代录的面试记录');
      }
      const interview = await this.interviewService.transitionAdminInterview(scope, interviewModel.interview.interviewId, {
        status: targetInterviewStatus,
        remark,
      });
      const currentApplication = this.repository.getApplicationById(application.applicationId) ?? application;
      const updatedLead = await this.appendOverrideFollowRecord({
        leadId,
        lead,
        application: currentApplication,
        operatorId,
        remark,
        contactTarget: input.contactTarget,
      });
      return {
        lead: updatedLead,
        application: currentApplication,
        interview,
      };
    }

    const now = new Date().toISOString();
    const updatedApplication: ApplicationRecord = {
      ...application,
      status: input.targetStatus as ApplicationStatus,
      statusSource: 'platform',
      sourceOperator: operatorId,
      updatedAt: now,
      statusHistory: [
        ...application.statusHistory,
        {
          historyId: `application-history-${safeIdPart(application.applicationId)}-${Date.parse(now)}`,
          fromStatus: application.status,
          toStatus: input.targetStatus as ApplicationStatus,
          sourceType: 'platform',
          operatorId,
          remark,
          createdAt: now,
        },
      ],
    };

    const persistedApplication = await this.applicationService.updateApplicationStatus(updatedApplication);
    const updatedLead = await this.appendOverrideFollowRecord({
      leadId,
      lead,
      application: persistedApplication,
      operatorId,
      remark,
      contactTarget: input.contactTarget,
    });
    return {
      lead: updatedLead,
      application: persistedApplication,
    };
  }

  private async appendOverrideFollowRecord(input: {
    leadId: string;
    lead: ApplicationLeadRecord;
    application: ApplicationRecord;
    operatorId: string;
    remark: string;
    contactTarget?: 'candidate' | 'enterprise';
  }): Promise<ApplicationLeadRecord> {
    const now = new Date().toISOString();
    const currentLead = this.repository.getLeadById(input.leadId) ?? input.lead;
    const enteringFollowing = currentLead.leadStatus !== DeliveryLeadStatus.Following;
    const followRecord = {
      followId: `lead-follow-${safeIdPart(currentLead.leadId)}-${Date.parse(now)}`,
      contactTarget: input.contactTarget ?? 'candidate',
      contactResult: 'platform_override',
      note: input.remark,
      demandTags: [],
      operatorId: input.operatorId,
      createdAt: now,
    };
    const updatedLead = {
      ...currentLead,
      applicationStatus: input.application.status,
      leadStatus: DeliveryLeadStatus.Following,
      statusStartedAt: enteringFollowing ? now : currentLead.statusStartedAt,
      latestRemark: input.remark,
      updatedAt: now,
      followRecords: [...currentLead.followRecords, followRecord],
    };

    return (await this.persistAdminLeadUpdate({
      lead: updatedLead,
      application: input.application,
      followRecord,
    })).lead;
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

  private async getAdminLeadForWrite(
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

  private async persistAdminLeadUpdate(input: {
    lead: ApplicationLeadRecord;
    application: ApplicationRecord;
    followRecord?: ApplicationLeadRecord['followRecords'][number];
  }): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    if (this.writeRepository) {
      await this.writeRepository.updateAdminLead({
        lead: input.lead,
        followRecord: input.followRecord,
      });

      return {
        lead: input.lead,
        application: input.application,
      };
    }

    return {
      lead: this.repository.saveLead(input.lead),
      application: input.application,
    };
  }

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

function safeIdPart(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
}

function resolveOverrideInterviewStatus(targetStatus: string, interviewStatus: string | undefined): InterviewStatus | null {
  const status = (interviewStatus ?? targetStatus).trim();

  if (status === InterviewStatus.Passed || status === 'interview_passed') {
    return InterviewStatus.Passed;
  }

  if (status === InterviewStatus.NotPassed || status === 'interview_not_passed' || status === 'interview_failed') {
    return InterviewStatus.NotPassed;
  }

  if (Object.values(InterviewStatus).includes(status as InterviewStatus)) {
    return status as InterviewStatus;
  }

  return null;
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

function countBy<T>(items: T[], key: (item: T) => string): Record<string, number> {
  return items.reduce<Record<string, number>>((counts, item) => {
    const value = key(item);
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}

function normalizePageSize(value: number | string | undefined): number {
  const pageSize = Number(value ?? 20);
  return Number.isFinite(pageSize) && pageSize > 0 ? Math.min(100, Math.floor(pageSize)) : 20;
}

function pageItems<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

function isLeadInAdminScope(lead: ApplicationLeadRecord, scope: AdminLeadScope): boolean {
  return scope.roleCode !== PlatformRoleCode.ServiceStaff || lead.assignedStaffId === scope.accountId;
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

function matchesEnterpriseCandidateQuery(resume: ResumeRecord, keyword: string): boolean {
  return matchesAny(keyword, [
    resume.basicInfo.name,
    resume.basicInfo.mobile,
    resume.basicInfo.highestEducation,
    resume.basicInfo.workYears,
    ...resume.jobExpectations.flatMap((expectation) => [expectation.title, ...expectation.cities]),
  ]);
}
