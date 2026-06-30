import { Inject, Injectable } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import {
  AdminJobPostingAuditTaskDto,
  AdminJobPostingDetailDto,
  AdminJobPostingLogsDto,
  ReviewAdminJobPostingRequestDto,
} from './job-posting.dto';

@Injectable()
export class AdminJobPostingApplicationService {
  constructor(
    @Inject(JobPostingDomainService)
    private readonly domainService: JobPostingDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
  ) {}

  list(query: { auditType?: string; type?: string; status?: string; page?: string; pageSize?: string }): PageResponseDto<AdminJobPostingAuditTaskDto> {
    const page = Number(query.page ?? 1);
    const pageSize = Number(query.pageSize ?? 20);
    const auditType = query.auditType ?? query.type;
    const status = Object.values(JobStatus).includes(query.status as JobStatus) ? (query.status as JobStatus) : undefined;
    const items = auditType && auditType !== 'job_posting' ? [] : this.domainService.listAuditTasks({ status }).items;
    const start = (page - 1) * pageSize;

    return {
      items: items.slice(start, start + pageSize),
      pagination: toPageMeta(page, pageSize, items.length),
    };
  }

  get(auditTaskId: string): AdminJobPostingDetailDto {
    try {
      return this.domainService.getByAuditTaskId(auditTaskId);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  review(
    auditTaskId: string,
    headers: { accountId?: string },
    body: ReviewAdminJobPostingRequestDto,
  ): AdminJobPostingDetailDto {
    try {
      const session = this.adminSessionService.resolve(headers);
      this.adminSessionService.assertReviewerScope(session, body.reviewerId);

      return this.domainService.review({
        auditTaskId,
        result: body.result,
        rejectReason: body.rejectReason,
        reviewerId: session.accountId,
      });
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  getLogs(auditTaskId: string, query: { page?: string; pageSize?: string }): AdminJobPostingLogsDto {
    try {
      return this.domainService.getLogs(auditTaskId, {
        page: Number(query.page ?? 1),
        pageSize: Number(query.pageSize ?? 10),
      });
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }
}
