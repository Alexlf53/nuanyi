import {
  AdminInterviewQueryDto,
  ApplicationStatus,
  CancelEnterpriseApplicationRequestDto,
  EnterpriseCandidateQueryDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  EnterpriseApplicationQueryDto,
  MarkEnterpriseApplicationViewedRequestDto,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
  TransitionInterviewRequestDto,
  EnterpriseInterviewQueryDto,
  MiniappInterviewQueryDto,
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
} from './resume-lead.contracts';
import { ResumeLeadApplicationDomainService } from './resume-lead.application-domain-service';
import { ResumeLeadInterviewDomainService } from './resume-lead.interview-domain-service';
import { ResumeLeadProfileDomainService } from './resume-lead.profile-domain-service';
import { ResumeLeadAdminLeadDomainService } from './resume-lead.admin-lead-domain-service';
import { ResumeLeadStatsDomainService } from './resume-lead.stats-domain-service';
import { ResumeLeadRepository } from './resume-lead.repository';
import { CandidateProfilePrismaRepository } from './candidate-profile.prisma-repository';
import { ResumeLeadPrismaReadRepositoryPort } from './resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

export type EnterpriseApplicationQuery = EnterpriseApplicationQueryDto;
export type { AdminLeadQuery } from './resume-lead.admin-lead-domain-service';
import type { AdminLeadQuery } from './resume-lead.admin-lead-domain-service';
export type EnterpriseInterviewQuery = EnterpriseInterviewQueryDto;
export type MiniappInterviewQuery = MiniappInterviewQueryDto;
export type AdminInterviewQuery = AdminInterviewQueryDto;
export type EnterpriseCandidateQuery = EnterpriseCandidateQueryDto;

@Injectable()
export class ResumeLeadDomainService {
  private readonly applicationService: ResumeLeadApplicationDomainService;
  private readonly interviewService: ResumeLeadInterviewDomainService;
  private readonly profileService: ResumeLeadProfileDomainService;
  private readonly adminLeadService: ResumeLeadAdminLeadDomainService;
  private readonly statsService: ResumeLeadStatsDomainService;

  constructor(
    private readonly repository: ResumeLeadRepositoryPort = new ResumeLeadRepository(),
    private readonly readRepository: ResumeLeadPrismaReadRepositoryPort | null = null,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null = null,
    private readonly candidateProfiles: CandidateProfilePrismaRepository | null = null,
    @Inject(AUDIT_LOG_WRITER)
    auditLogWriter?: AuditLogWriterPort,
  ) {
    this.profileService = new ResumeLeadProfileDomainService(repository, writeRepository, candidateProfiles, auditLogWriter);
    this.applicationService = new ResumeLeadApplicationDomainService(
      repository,
      readRepository,
      writeRepository,
      (scope) => this.profileService.getCurrentResume(scope),
    );
    this.interviewService = new ResumeLeadInterviewDomainService(
      repository,
      readRepository,
      writeRepository,
      this.applicationService,
    );
    this.adminLeadService = new ResumeLeadAdminLeadDomainService(
      repository,
      readRepository,
      writeRepository,
      this.applicationService,
      this.interviewService,
    );
    this.statsService = new ResumeLeadStatsDomainService(repository, readRepository);
  }

  getRuntimeCandidateApplicationEligibility(userId: string) {
    return this.candidateProfiles
      ? this.candidateProfiles.getApplicationEligibility(userId)
      : Promise.resolve({ resume: null, hasApprovedDisabilityCertification: false });
  }

  findRuntimeCandidateApplication(userId: string, jobId: string) {
    return this.readRepository
      ? this.readRepository.findCandidateApplicationForJob(userId, jobId)
      : Promise.resolve(this.repository.findApplicationByUserAndJob(userId, jobId));
  }

  listJobExpectations(scope: CandidateScope) {
    return this.profileService.listJobExpectations(scope);
  }

  async createJobExpectation(
    scope: CandidateScope,
    input: { title: string; cities: string[]; salaryExpectation?: string; industries?: string[] },
  ) {
    return this.profileService.createJobExpectation(scope, input);
  }

  async updateJobExpectation(
    scope: CandidateScope,
    expectationId: string,
    input: { title: string; cities: string[]; salaryExpectation?: string; industries?: string[] },
  ) {
    return this.profileService.updateJobExpectation(scope, expectationId, input);
  }

  async deleteJobExpectation(scope: CandidateScope, expectationId: string) {
    return this.profileService.deleteJobExpectation(scope, expectationId);
  }

  async setCurrentJobExpectation(scope: CandidateScope, expectationId: string) {
    return this.profileService.setCurrentJobExpectation(scope, expectationId);
  }

  getCurrentAddress(scope: CandidateScope) {
    return this.profileService.getCurrentAddress(scope);
  }

  async getCurrentAddressRead(scope: CandidateScope) {
    return this.profileService.getCurrentAddress(scope);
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
      coordinateSystem?: 'BD-09';
    },
  ) {
    return this.profileService.saveCurrentAddress(scope, input);
  }

  getCurrentResume(scope: CandidateScope) {
    return this.profileService.getCurrentResume(scope);
  }

  getCurrentResumeRuntime(scope: CandidateScope) {
    return this.profileService.getCurrentResumeRuntime(scope);
  }

  saveCurrentResume(scope: CandidateScope, input: Parameters<ResumeLeadProfileDomainService['saveCurrentResume']>[1]) {
    return this.profileService.saveCurrentResume(scope, input);
  }

  saveCurrentResumeRuntime(scope: CandidateScope, input: Parameters<ResumeLeadProfileDomainService['saveCurrentResume']>[1]) {
    return this.profileService.saveCurrentResumeRuntime(scope, input);
  }

  saveCurrentResumeAttachment(
    scope: CandidateScope,
    input: Parameters<ResumeLeadProfileDomainService['saveCurrentResumeAttachment']>[1],
  ) {
    return this.profileService.saveCurrentResumeAttachment(scope, input);
  }

  precheckMiniappApplication(scope: CandidateScope, input: { jobId: string }) {
    return this.applicationService.precheckMiniappApplication(scope, input);
  }

  precheckMiniappApplicationRuntime(
    scope: CandidateScope,
    input: { jobId: string },
    readPublishedJob: Parameters<ResumeLeadApplicationDomainService['precheckMiniappApplicationRuntime']>[2],
    readCandidateEligibility: Parameters<ResumeLeadApplicationDomainService['precheckMiniappApplicationRuntime']>[3],
    readExistingApplication: Parameters<ResumeLeadApplicationDomainService['precheckMiniappApplicationRuntime']>[4],
  ) {
    return this.applicationService.precheckMiniappApplicationRuntime(scope, input, readPublishedJob, readCandidateEligibility, readExistingApplication);
  }

  createMiniappApplication(
    scope: CandidateScope,
    input: { jobId: string },
    afterPersist?: Parameters<ResumeLeadApplicationDomainService['createMiniappApplication']>[2],
  ) {
    return this.applicationService.createMiniappApplication(scope, input, afterPersist);
  }

  createMiniappApplicationRuntime(
    scope: CandidateScope,
    input: { jobId: string },
    readPublishedJob: Parameters<ResumeLeadApplicationDomainService['createMiniappApplicationRuntime']>[2],
    readCandidateEligibility: Parameters<ResumeLeadApplicationDomainService['createMiniappApplicationRuntime']>[3],
    readExistingApplication: Parameters<ResumeLeadApplicationDomainService['createMiniappApplicationRuntime']>[4],
  ) {
    return this.applicationService.createMiniappApplicationRuntime(scope, input, readPublishedJob, readCandidateEligibility, readExistingApplication);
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

  async listCandidateApplicationsReadPage(
    scope: CandidateScope,
    pagination: { page: number; pageSize: number },
    dateRange: { startDate?: string; endDate?: string } = {},
  ) {
    return this.applicationService.listCandidateApplicationsReadPage(scope, pagination, dateRange);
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
    return this.listEnterpriseCandidateResumes(companyId, query.keyword);
  }

  async listEnterpriseCandidatesRead(scope: EnterpriseApplicationScope, query: EnterpriseCandidateQuery) {
    const companyId = this.requireEnterpriseScope(scope);
    const page = normalizePage(query.page);
    const pageSize = normalizePageSize(query.pageSize);

    if (this.readRepository) {
      const result = await this.readRepository.listEnterpriseCandidateReadPage(companyId, query, { page, pageSize });
      return {
        items: result.items.map((application) => application.resumeSnapshot),
        pagination: toPageMeta(page, pageSize, result.total),
      };
    }

    const items = this.listEnterpriseCandidateResumes(companyId, query.keyword);
    return {
      items: pageItems(items, page, pageSize),
      pagination: toPageMeta(page, pageSize, items.length),
    };
  }

  private listEnterpriseCandidateResumes(companyId: string, keywordValue: string | undefined) {
    const keyword = normalizeKeyword(keywordValue);
    const seen = new Set<string>();
    return this.repository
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

  async getEnterpriseCandidateRead(scope: EnterpriseApplicationScope, candidateId: string): Promise<ResumeRecord> {
    if (!this.readRepository) {
      return this.getEnterpriseCandidate(scope, candidateId);
    }

    const companyId = this.requireEnterpriseScope(scope);
    const application = await this.readRepository.getEnterpriseCandidateReadModel(companyId, candidateId);
    if (application) {
      return application.resumeSnapshot;
    }

    if (await this.readRepository.hasCandidateReadModel(candidateId)) {
      throw new Error('Candidate access denied');
    }

    throw new Error('Candidate not found');
  }

  listAdminLeads(scope: AdminLeadScope, query: AdminLeadQuery) {
    return this.adminLeadService.listAdminLeads(scope, query);
  }

  async listAdminLeadsRead(scope: AdminLeadScope, query: AdminLeadQuery) {
    return this.adminLeadService.listAdminLeadsRead(scope, query);
  }

  async countAdminLeadStatuses(scope: AdminLeadScope): Promise<Record<string, number>> {
    return this.statsService.countAdminLeadStatuses(scope);
  }

  async countAdminInterviewStatuses(scope: AdminLeadScope): Promise<Record<string, number>> {
    return this.statsService.countAdminInterviewStatuses(scope);
  }

  async countEnterpriseApplicationStatuses(scope: EnterpriseApplicationScope): Promise<Record<string, number>> {
    return this.statsService.countEnterpriseApplicationStatuses(scope);
  }

  async countEnterpriseInterviewStatuses(scope: EnterpriseApplicationScope): Promise<Record<string, number>> {
    return this.statsService.countEnterpriseInterviewStatuses(scope);
  }

  async countEnterpriseInterviewsToday(scope: EnterpriseApplicationScope, start: Date, end: Date): Promise<number> {
    return this.statsService.countEnterpriseInterviewsToday(scope, start, end);
  }

  async countEnterprisePlatformOverrides(scope: EnterpriseApplicationScope): Promise<number> {
    return this.statsService.countEnterprisePlatformOverrides(scope);
  }

  async countAdminLeadsByCompany(scope: AdminLeadScope): Promise<Record<string, number>> {
    return this.statsService.countAdminLeadsByCompany(scope);
  }

  async countAdminLeadsByJob(scope: AdminLeadScope): Promise<Record<string, number>> {
    return this.statsService.countAdminLeadsByJob(scope);
  }

  getAdminLead(scope: AdminLeadScope, leadId: string): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
    return this.adminLeadService.getAdminLead(scope, leadId);
  }

  async getAdminLeadRead(
    scope: AdminLeadScope,
    leadId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    return this.adminLeadService.getAdminLeadRead(scope, leadId);
  }

  async getAdminLeadReadByApplicationId(
    scope: AdminLeadScope,
    applicationId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    return this.adminLeadService.getAdminLeadReadByApplicationId(scope, applicationId);
  }

  async assignAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { assignedTo: string | undefined },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    return this.adminLeadService.assignAdminLead(scope, leadId, input);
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
    return this.adminLeadService.followAdminLead(scope, leadId, input);
  }

  async unifiedFollowupAdminLead(
    scope: AdminLeadScope,
    applicationId: string,
    input: {
      contactTarget: 'candidate' | 'enterprise';
      note?: string;
      applicationStatus?: ApplicationStatus;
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
    return this.adminLeadService.unifiedFollowupAdminLead(scope, applicationId, input);
  }

  async completeAdminLead(
    scope: AdminLeadScope,
    leadId: string,
    input: { completionReason: string | undefined },
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord }> {
    return this.adminLeadService.completeAdminLead(scope, leadId, input);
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
    return this.adminLeadService.overrideAdminApplicationStatus(scope, leadId, input);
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

function normalizeKeyword(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? '';
}

function matchesAny(keyword: string, values: Array<string | undefined>): boolean {
  return !keyword || values.some((value) => value?.toLowerCase().includes(keyword));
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
