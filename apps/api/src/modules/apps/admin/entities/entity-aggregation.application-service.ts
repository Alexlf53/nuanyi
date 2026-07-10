import { Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminCompanyEntityDetailDto,
  AdminCompanyEntityListItemDto,
  AdminDisabledPersonEntityDetailDto,
  AdminDisabledPersonEntityListItemDto,
  AdminEntityAggregationQueryDto,
  AdminJobEntityDetailDto,
  AdminJobEntityListItemDto,
  AuditStatus,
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
import { maskMobile } from '../../resume-lead.mapper';

const ADMIN_ENTITY_SCOPE = { accountId: 'admin-entity-aggregation' };

@Injectable()
export class AdminEntityAggregationApplicationService {
  constructor(
    private readonly resumeLeadDomain: ResumeLeadDomainService,
    private readonly companyOnboardingDomain: CompanyOnboardingDomainService,
    private readonly disabilityDomain: DisabilityCertificationDomainService,
    private readonly jobDomain: JobPostingDomainService,
  ) {}

  async listDisabledPersons(query: AdminEntityAggregationQueryDto): Promise<PageResponseDto<AdminDisabledPersonEntityListItemDto>> {
    const { page, pageSize } = normalizePage(query);
    const keyword = normalizeKeyword(query.keyword);
    const leads = this.listLeads();
    const tasks = await this.disabilityDomain.list({
      keyword,
      status: query.status,
      page: 1,
      pageSize: 1000,
    });
    const items = tasks.items.map((task) => this.toDisabledPersonListItem(task, leads));

    return toPageResponse(items, page, pageSize);
  }

  async getDisabledPerson(userId: string): Promise<AdminDisabledPersonEntityDetailDto> {
    const task = await this.disabilityDomain.getCurrentByUserId(userId);
    if (!task) {
      throw new NotFoundException('残疾人档案不存在');
    }
    const leads = this.listLeads().filter((lead) => lead.userId === task.applicant.userId);

    return {
      ...this.toDisabledPersonListItem(task, leads),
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

  listCompanies(query: AdminEntityAggregationQueryDto): PageResponseDto<AdminCompanyEntityListItemDto> {
    const { page, pageSize } = normalizePage(query);
    const keyword = normalizeKeyword(query.keyword);
    const leads = this.listLeads();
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
      .map((task) => this.toCompanyListItem(task, jobs, leads));

    return toPageResponse(tasks, page, pageSize);
  }

  getCompany(companyId: string): AdminCompanyEntityDetailDto {
    const task = this.companyOnboardingDomain.getLatestByCompanyId(companyId);
    if (!task) {
      throw new NotFoundException('企业档案不存在');
    }
    const leads = this.listLeads();
    const jobs = this.listJobsForAdmin().filter((job) => job.companyId === task.company.companyId);

    return {
      ...this.toCompanyListItem(task, jobs, leads),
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

  listJobs(query: AdminEntityAggregationQueryDto): PageResponseDto<AdminJobEntityListItemDto> {
    const { page, pageSize } = normalizePage(query);
    const keyword = normalizeKeyword(query.keyword);
    const status = query.status as JobStatus | undefined;
    const leads = this.listLeads();
    const jobs = this.listJobsForAdmin()
      .filter((job) => !status || job.status === status)
      .filter((job) => matchesKeyword(keyword, [job.jobId, job.title, job.companyId, job.companyName, job.city]))
      .map((job) => this.toJobListItem(job, leads));

    return toPageResponse(jobs, page, pageSize);
  }

  getJob(jobId: string): AdminJobEntityDetailDto {
    const job = this.jobDomain.getById(jobId);
    const leads = this.listLeads().filter((lead) => lead.jobId === job.jobId);

    return {
      ...this.toJobListItem(job, leads),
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
    leads: ApplicationLeadRecord[],
  ): AdminCompanyEntityListItemDto {
    return {
      companyId: task.company.companyId,
      companyName: task.company.companyName,
      companyShortName: task.company.companyShortName,
      unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
      authStatus: task.authStatus,
      latestAuditTaskId: task.auditTaskId,
      jobCount: jobs.filter((job) => job.companyId === task.company.companyId).length,
      applicationCount: leads.filter((lead) => lead.companyId === task.company.companyId).length,
      latestUpdatedAt: task.latestUpdatedAt,
    };
  }

  private toJobListItem(job: JobPostingRecord, leads: ApplicationLeadRecord[]): AdminJobEntityListItemDto {
    return {
      jobId: job.jobId,
      auditTaskId: job.auditTaskId,
      title: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      status: job.status,
      city: job.city,
      applicationCount: leads.filter((lead) => lead.jobId === job.jobId).length,
      latestUpdatedAt: job.latestUpdatedAt,
    };
  }

  private listLeads(): ApplicationLeadRecord[] {
    return this.resumeLeadDomain.listAdminLeads(ADMIN_ENTITY_SCOPE, { page: 1, pageSize: 1000 }).items;
  }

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
