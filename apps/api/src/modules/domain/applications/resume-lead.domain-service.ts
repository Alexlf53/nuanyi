import { Injectable } from '@nestjs/common';
import { toPageMeta } from '../../../common/dto/pagination.dto';
import {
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

export interface ResumeLeadPageQuery {
  page?: number | string;
  pageSize?: number | string;
}

export interface EnterpriseApplicationQuery extends ResumeLeadPageQuery {
  keyword?: string;
  candidateName?: string;
  jobTitle?: string;
  status?: string;
  experience?: string;
  resumeExperience?: string;
  education?: string;
  resumeEducation?: string;
}

export interface AdminLeadQuery extends ResumeLeadPageQuery {
  keyword?: string;
  candidateNameOrMobile?: string;
  companyName?: string;
  jobTitle?: string;
  status?: string;
  city?: string;
  submittedFrom?: string;
  submittedTo?: string;
}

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
