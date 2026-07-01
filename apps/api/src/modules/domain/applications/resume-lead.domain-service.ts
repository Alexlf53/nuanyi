import {
  AdminApplicationLeadQueryDto,
  ApplicationStatus,
  DeliveryLeadStatus,
  EnterpriseApplicationQueryDto,
  JobStatus,
  MiniappApplicationPrecheckBlockReason,
} from '@nuanyi/shared-kernel';
import { Injectable } from '@nestjs/common';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
  ApplicationJobRecord,
  AdminLeadScope,
  ApplicationLeadRecord,
  ApplicationRecord,
  CandidateScope,
  EnterpriseApplicationScope,
  ResumeLeadRepositoryPort,
  ResumeRecord,
  SaveResumeInput,
} from './resume-lead.contracts';
import { ResumeLeadRepository } from './resume-lead.repository';

export type EnterpriseApplicationQuery = EnterpriseApplicationQueryDto;
export type AdminLeadQuery = AdminApplicationLeadQueryDto;

@Injectable()
export class ResumeLeadDomainService {
  constructor(private readonly repository: ResumeLeadRepositoryPort = new ResumeLeadRepository()) {}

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
    const precheck = this.precheckMiniappApplication(scope, input);
    const blockingReason = precheck.blockReasons[0];

    if (blockingReason) {
      throw new Error(toApplicationCreateErrorMessage(blockingReason));
    }

    const job = precheck.job as ApplicationJobRecord;
    const resumeSnapshot = cloneResume(precheck.resume);
    const now = new Date().toISOString();
    const applicationId = createApplicationId(resumeSnapshot.userId, job.jobId, now);
    const application = this.repository.saveApplication({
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
    });
    const lead = this.repository.saveLead({
      leadId: createLeadId(application.applicationId),
      applicationId: application.applicationId,
      userId: application.userId,
      candidateName: application.resumeSnapshot.basicInfo.name,
      candidateMobileMasked: maskMobile(application.resumeSnapshot.basicInfo.mobile),
      companyId: application.companyId,
      companyName: application.companyName,
      jobId: application.jobId,
      jobTitle: application.jobTitle,
      applicationStatus: application.status,
      leadStatus: DeliveryLeadStatus.New,
      priority: 'normal',
      latestRemark: '求职者自主投递，待平台跟进',
      createdAt: now,
      updatedAt: now,
      followRecords: [],
    });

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

  getEnterpriseApplication(scope: EnterpriseApplicationScope, applicationId: string): ApplicationRecord {
    const companyId = this.requireEnterpriseScope(scope);
    const application = this.repository.getApplicationById(applicationId);

    if (!application || application.companyId !== companyId) {
      throw new Error('Application not found');
    }

    return application;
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
