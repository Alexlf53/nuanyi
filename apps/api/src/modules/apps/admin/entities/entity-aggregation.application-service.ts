import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminCompanyEntityDetailDto,
  AdminCompanyEntityListItemDto,
  AdminDisabledPersonEntityDetailDto,
  AdminDisabledPersonEntityListItemDto,
  AdminEntityAggregationQueryDto,
  AdminJobEntityDetailDto,
  AdminJobEntityListItemDto,
  JobStatus,
  PageResponseDto,
} from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { CompanyOnboardingDomainService } from '../../../domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingAuditTask } from '../../../domain/company-onboarding/company-onboarding.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { JobPostingRecord } from '../../../domain/jobs/job-posting.contracts';
import { ApplicationLeadRecord } from '../../../domain/applications/resume-lead.contracts';
import { CandidateProfilePrismaRepository } from '../../../domain/applications/candidate-profile.prisma-repository';
import { maskMobile } from '../../resume-lead.mapper';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';

@Injectable()
export class AdminEntityAggregationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService) private readonly resumeLeadDomain: ResumeLeadDomainService,
    @Inject(CompanyOnboardingDomainService) private readonly companyOnboardingDomain: CompanyOnboardingDomainService,
    @Inject(DisabilityCertificationDomainService) private readonly disabilityDomain: DisabilityCertificationDomainService,
    @Inject(JobPostingDomainService) private readonly jobDomain: JobPostingDomainService,
    @Inject(AdminSessionService) private readonly adminSession: AdminSessionService,
    @Inject(CandidateProfilePrismaRepository) private readonly candidateProfiles: CandidateProfilePrismaRepository,
  ) {}

  async listDisabledPersons(query: AdminEntityAggregationQueryDto, requestContext: RequestContext): Promise<PageResponseDto<AdminDisabledPersonEntityListItemDto>> {
    const { page, pageSize } = normalizePage(query);
    const keyword = normalizeKeyword(query.keyword);
    const leads = this.listLeads(requestContext);
    const tasks = await this.disabilityDomain.list({
      keyword,
      status: query.status,
      page: 1,
      pageSize: 200,
    });
    const items = tasks.items.map((task) => this.toDisabledPersonListItem(task, leads));

    return toPageResponse(items, page, pageSize);
  }

  async getDisabledPerson(userId: string, requestContext: RequestContext): Promise<AdminDisabledPersonEntityDetailDto> {
    const task = await this.disabilityDomain.getCurrentByUserId(userId);
    if (!task) {
      throw new NotFoundException('残疾人档案不存在');
    }
    const leads = this.listLeads(requestContext).filter((lead) => lead.userId === task.applicant.userId);

    const resume = await this.candidateProfiles.get(userId);

    return {
      ...this.toDisabledPersonListItem(task, leads),
      contact: {
        mobile: resume?.basicInfo.mobile,
        wechat: resume?.basicInfo.wechat,
      },
      latestCertification: {
        auditTaskId: task.auditTaskId,
        applicationId: task.applicationId,
        status: task.status,
        submittedAt: task.submittedAt,
        reviewedAt: task.reviewedAt,
        reviewerId: task.reviewerId,
        rejectReason: task.rejectReason,
      },
      applications: leads.map((lead) => ({
        applicationId: lead.applicationId,
        leadId: lead.leadId,
        companyId: lead.companyId,
        companyName: lead.companyName,
        jobId: lead.jobId,
        jobTitle: lead.jobTitle,
        applicationStatus: lead.applicationStatus,
        leadStatus: lead.leadStatus,
        latestUpdatedAt: lead.updatedAt,
      })),
    };
  }

  async listCompanies(query: AdminEntityAggregationQueryDto, requestContext: RequestContext): Promise<PageResponseDto<AdminCompanyEntityListItemDto>> {
    const { page, pageSize } = normalizePage(query);
    const keyword = normalizeKeyword(query.keyword);
    const leadCounts = await this.resumeLeadDomain.countAdminLeadsByCompany(this.scope(requestContext));
    const jobs = this.listJobsForAdmin();
    const tasks = this.companyOnboardingDomain
      .list(query.status)
      .filter((task) => matchesKeyword(keyword, [
        task.company.companyId,
        task.company.companyName,
        task.company.companyShortName,
        task.company.unifiedSocialCreditCode,
        task.company.recruitmentContactMobile,
      ]))
      .map((task) => this.toCompanyListItem(task, jobs, leadCounts));

    return toPageResponse(tasks, page, pageSize);
  }

  getCompany(companyId: string, requestContext: RequestContext): AdminCompanyEntityDetailDto {
    const task = this.companyOnboardingDomain.getLatestByCompanyId(companyId);
    if (!task) {
      throw new NotFoundException('企业档案不存在');
    }
    const leads = this.listLeads(requestContext);
    const jobs = this.listJobsForAdmin().filter((job) => job.companyId === task.company.companyId);

    return {
      ...this.toCompanyListItem(task, jobs, countLeads(leads, 'companyId')),
      latestAudit: {
        auditTaskId: task.auditTaskId,
        status: task.status,
        submittedAt: task.submittedAt,
        reviewedAt: task.reviewedAt,
        reviewerId: task.reviewerId,
        rejectReason: task.rejectReason,
      },
      contact: {
        recruitmentContactName: task.company.recruitmentContactName,
        recruitmentContactMobile: task.company.recruitmentContactMobile,
        adminMobile: task.company.adminMobile,
      },
      jobs: jobs.map((job) => ({
        jobId: job.jobId,
        auditTaskId: job.auditTaskId,
        title: job.title,
        status: job.status,
        latestUpdatedAt: job.latestUpdatedAt,
      })),
    };
  }

  async listJobs(query: AdminEntityAggregationQueryDto, requestContext: RequestContext): Promise<PageResponseDto<AdminJobEntityListItemDto>> {
    const { page, pageSize } = normalizePage(query);
    const keyword = normalizeKeyword(query.keyword);
    const status = query.status as JobStatus | undefined;
    const leadCounts = await this.resumeLeadDomain.countAdminLeadsByJob(this.scope(requestContext));
    const jobs = this.listJobsForAdmin()
      .filter((job) => !status || job.status === status)
      .filter((job) => matchesKeyword(keyword, [job.jobId, job.title, job.companyId, job.companyName, job.city]))
      .map((job) => this.toJobListItem(job, leadCounts));

    return toPageResponse(jobs, page, pageSize);
  }

  getJob(jobId: string, requestContext: RequestContext): AdminJobEntityDetailDto {
    const job = this.jobDomain.getById(jobId);
    const leads = this.listLeads(requestContext).filter((lead) => lead.jobId === job.jobId);

    return {
      ...this.toJobListItem(job, countLeads(leads, 'jobId')),
      latestAudit: {
        auditTaskId: job.auditTaskId,
        status: job.status,
        submittedAt: job.submittedAt,
        reviewedAt: job.reviewedAt,
        rejectReason: job.rejectReason,
      },
      company: {
        companyId: job.companyId,
        companyName: job.companyName,
      },
      applications: leads.map((lead) => ({
        applicationId: lead.applicationId,
        leadId: lead.leadId,
        candidateName: lead.candidateName,
        applicationStatus: lead.applicationStatus,
        leadStatus: lead.leadStatus,
        latestUpdatedAt: lead.updatedAt,
      })),
    };
  }

  private toDisabledPersonListItem(
    task: DisabilityCertificationAuditTask,
    leads: ApplicationLeadRecord[],
  ): AdminDisabledPersonEntityListItemDto {
    const applicationCount = leads.filter((lead) => lead.userId === task.applicant.userId).length;
    return {
      userId: task.applicant.userId,
      name: task.applicant.name,
      mobileMasked: task.applicant.mobileMasked || maskMobile(task.applicant.mobile),
      disabilityType: task.disabilityType,
      disabilityLevel: task.disabilityLevel,
      certificationStatus: task.status,
      latestAuditTaskId: task.auditTaskId,
      applicationCount,
      latestUpdatedAt: task.latestUpdatedAt,
    };
  }

  private toCompanyListItem(
    task: CompanyOnboardingAuditTask,
    jobs: JobPostingRecord[],
    leadCounts: Record<string, number>,
  ): AdminCompanyEntityListItemDto {
    return {
      companyId: task.company.companyId,
      companyName: task.company.companyName,
      companyShortName: task.company.companyShortName,
      unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
      authStatus: task.authStatus,
      latestAuditTaskId: task.auditTaskId,
      jobCount: jobs.filter((job) => job.companyId === task.company.companyId).length,
      applicationCount: leadCounts[task.company.companyId] ?? 0,
      latestUpdatedAt: task.latestUpdatedAt,
    };
  }

  private toJobListItem(job: JobPostingRecord, leadCounts: Record<string, number>): AdminJobEntityListItemDto {
    return {
      jobId: job.jobId,
      auditTaskId: job.auditTaskId,
      title: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      status: job.status,
      city: job.city,
      applicationCount: leadCounts[job.jobId] ?? 0,
      latestUpdatedAt: job.latestUpdatedAt,
    };
  }

  private listLeads(requestContext: RequestContext): ApplicationLeadRecord[] {
    return this.resumeLeadDomain.listAdminLeads(this.scope(requestContext), { page: 1, pageSize: 200 }).items;
  }
  private scope(requestContext: RequestContext) { return { accountId: this.adminSession.fromRequestContext(requestContext).accountId }; }

  private listJobsForAdmin(): JobPostingRecord[] {
    return this.jobDomain.listAuditTasks({}).items.map((item) => this.jobDomain.getById(item.jobId));
  }
}

function normalizePage(query: AdminEntityAggregationQueryDto) {
  return {
    page: Number(query.page ?? 1),
    pageSize: Number(query.pageSize ?? 20),
  };
}

function normalizeKeyword(keyword: string | undefined) {
  return keyword?.trim().toLowerCase();
}

function matchesKeyword(keyword: string | undefined, values: Array<string | undefined | null>) {
  return !keyword || values.some((value) => value?.toLowerCase().includes(keyword));
}

function toPageResponse<T>(items: T[], page: number, pageSize: number): PageResponseDto<T> {
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    pagination: toPageMeta(page, pageSize, items.length),
  };
}

function countLeads(leads: ApplicationLeadRecord[], key: 'companyId' | 'jobId'): Record<string, number> {
  return leads.reduce<Record<string, number>>((counts, lead) => {
    const value = lead[key];
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}
