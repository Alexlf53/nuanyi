import { Inject, Injectable } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { JobPostingDomainError, JobPostingErrorCode } from '../../../domain/jobs/job-posting.errors';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import { EnterpriseJobPostingDto, SaveEnterpriseJobDraftRequestDto } from './job-posting.dto';

@Injectable()
export class EnterpriseJobPostingApplicationService {
  constructor(
    @Inject(JobPostingDomainService)
    private readonly domainService: JobPostingDomainService,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
  ) {}

  saveDraft(
    headers: { companyId?: string; accountId?: string; companyName?: string; companyAuthStatus?: string },
    body: SaveEnterpriseJobDraftRequestDto,
  ): EnterpriseJobPostingDto {
    try {
      const session = this.enterpriseSessionService.resolve(headers);

      return this.domainService.saveDraft({
        ...body,
        companyId: session.companyId,
        companyName: headers.companyName?.trim() || session.companyId,
        accountId: session.accountId ?? '',
        companyAuthStatus: headers.companyAuthStatus === 'approved' ? 'approved' : 'platform_pending',
      });
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  submit(jobId: string, headers: { companyId?: string; accountId?: string }): EnterpriseJobPostingDto {
    try {
      const session = this.enterpriseSessionService.resolve(headers);
      return this.domainService.submitForAudit(jobId, {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      });
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  list(
    headers: { companyId?: string; accountId?: string },
    query: { page?: string; pageSize?: string; status?: string },
  ): PageResponseDto<EnterpriseJobPostingDto> {
    const session = this.enterpriseSessionService.resolve(headers);
    const page = Number(query.page ?? 1);
    const pageSize = Number(query.pageSize ?? 20);
    const jobs = this.domainService
      .listByCompany(session.companyId)
      .filter((job) => !query.status || job.status === query.status);
    const start = (page - 1) * pageSize;

    return {
      items: jobs.slice(start, start + pageSize),
      pagination: toPageMeta(page, pageSize, jobs.length),
    };
  }

  get(jobId: string, headers: { companyId?: string; accountId?: string }): EnterpriseJobPostingDto {
    try {
      const session = this.enterpriseSessionService.resolve(headers);
      const job = this.domainService.getById(jobId);
      if (job.companyId !== session.companyId) {
        throw new JobPostingDomainError(JobPostingErrorCode.ScopeMismatch, 'Enterprise job scope mismatch');
      }

      return job;
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  publish(jobId: string, headers: { companyId?: string; accountId?: string }): EnterpriseJobPostingDto {
    try {
      const session = this.enterpriseSessionService.resolve(headers);
      return this.domainService.publish(jobId, {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      });
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  offline(jobId: string, headers: { companyId?: string; accountId?: string }): EnterpriseJobPostingDto {
    try {
      const session = this.enterpriseSessionService.resolve(headers);
      return this.domainService.offline(jobId, {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      });
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  readonly statuses = JobStatus;
}
