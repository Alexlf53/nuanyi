import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import {
  AdminJobPostingAuditTaskDto,
  AdminJobPostingAuditTaskListDto,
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

  list(query: { auditType?: string; type?: string; status?: string; keyword?: string; page?: string; pageSize?: string }): AdminJobPostingAuditTaskListDto | Promise<AdminJobPostingAuditTaskListDto> {
    const page = this.normalizePositiveInteger(query.page, 1, 'page');
    const pageSize = this.normalizePositiveInteger(query.pageSize, 20, 'pageSize');
    this.normalizeAuditType(query.auditType ?? query.type);
    const status = this.normalizeStatus(query.status);
    const toPage = (result: { items: AdminJobPostingAuditTaskDto[]; statusCounts: AdminJobPostingAuditTaskListDto['statusCounts'] }) => {
      const start = (page - 1) * pageSize;

      return {
        items: result.items.slice(start, start + pageSize),
        pagination: toPageMeta(page, pageSize, result.items.length),
        statusCounts: result.statusCounts,
      };
    };

    const keyword = query.keyword?.trim() || undefined;
    return this.domainService.usesPrismaRuntime()
      ? this.domainService.listAuditTasksPageRuntime({ status, keyword, page, pageSize }).then((result) => result ? { items: result.items, pagination: toPageMeta(page, pageSize, result.total), statusCounts: result.statusCounts } : toPage(this.domainService.listAuditTasks({ status, keyword })))
      : toPage(this.domainService.listAuditTasks({ status, keyword }));
  }

  private normalizeAuditType(auditType?: string): void {
    if (!auditType || auditType === 'job_posting') {
      return;
    }

    throw new BadRequestException('职位审核类型无效');
  }

  private normalizeStatus(status?: string): JobStatus | undefined {
    if (!status) {
      return undefined;
    }

    if (Object.values(JobStatus).includes(status as JobStatus)) {
      return status as JobStatus;
    }

    throw new BadRequestException('职位审核状态无效');
  }

  private normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize'): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }

    throw new BadRequestException(`职位审核分页参数 ${field} 不合法`);
  }

  get(auditTaskId: string): AdminJobPostingDetailDto | Promise<AdminJobPostingDetailDto> {
    try {
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.getByAuditTaskIdRuntime(auditTaskId).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.getByAuditTaskId(auditTaskId);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  review(
    auditTaskId: string,
    requestContext: RequestContext,
    body: ReviewAdminJobPostingRequestDto,
  ): AdminJobPostingDetailDto | Promise<AdminJobPostingDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.adminSessionService.assertReviewerScope(session, body.reviewerId);

      const input = {
        auditTaskId,
        result: body.result,
        rejectReason: body.rejectReason,
        reviewerId: session.accountId,
      };
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.reviewRuntime(input).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.review(input);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  getLogs(auditTaskId: string, query: { page?: string; pageSize?: string }): AdminJobPostingLogsDto | Promise<AdminJobPostingLogsDto> {
    try {
      const page = this.normalizePositiveInteger(query.page, 1, 'page');
      const pageSize = this.normalizePositiveInteger(query.pageSize, 10, 'pageSize');

      const input = {
        page,
        pageSize,
      };
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.getLogsRuntime(auditTaskId, input).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.getLogs(auditTaskId, input);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }
}
