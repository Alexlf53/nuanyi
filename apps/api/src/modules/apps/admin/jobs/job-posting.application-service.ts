import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { JobPostingDomainError, JobPostingErrorCode } from '../../../domain/jobs/job-posting.errors';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import {
  AdminJobPostingAuditTaskDto,
  BatchApproveAdminJobPostingAuditRequestDto,
  BatchApproveAdminJobPostingAuditResponseDto,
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

      const reviewed = this.reviewOne(auditTaskId, session.accountId, body);
      return reviewed instanceof Promise
        ? reviewed.catch((error) => mapJobPostingDomainError(error))
        : reviewed;
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  async batchApprove(
    body: BatchApproveAdminJobPostingAuditRequestDto,
    requestContext: RequestContext,
  ): Promise<BatchApproveAdminJobPostingAuditResponseDto> {
    const taskIds = this.normalizeBatchTaskIds(body.taskIds);
    const session = this.adminSessionService.fromRequestContext(requestContext);
    const items: BatchApproveAdminJobPostingAuditResponseDto['items'] = [];

    for (const taskId of taskIds) {
      try {
        await this.reviewOne(taskId, session.accountId, { result: 'approved' });
        items.push({ taskId, success: true });
      } catch (error) {
        if (!(error instanceof JobPostingDomainError)) {
          throw error;
        }
        items.push({ taskId, success: false, error: this.toBatchError(error) });
      }
    }

    return { items };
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

  private reviewOne(
    auditTaskId: string,
    reviewerId: string,
    body: Pick<ReviewAdminJobPostingRequestDto, 'result' | 'rejectReason'>,
  ): AdminJobPostingDetailDto | Promise<AdminJobPostingDetailDto> {
    const input = { auditTaskId, result: body.result, rejectReason: body.rejectReason, reviewerId };
    return this.domainService.usesPrismaRuntime()
      ? this.domainService.reviewRuntime(input)
      : this.domainService.review(input);
  }

  private normalizeBatchTaskIds(taskIds: unknown): string[] {
    if (!Array.isArray(taskIds) || taskIds.length === 0) {
      throw new BadRequestException('taskIds 必须是非空数组');
    }
    const normalized = taskIds.map((taskId) => {
      if (typeof taskId !== 'string' || !taskId.trim()) {
        throw new BadRequestException('taskIds 包含非法任务标识');
      }
      return taskId.trim();
    });
    if (new Set(normalized).size !== normalized.length) {
      throw new BadRequestException('taskIds 不能重复');
    }
    return normalized;
  }

  private toBatchError(error: JobPostingDomainError): { code: string; message: string } {
    return error.code === JobPostingErrorCode.ScopeMismatch
      ? { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' }
      : { code: error.code, message: error.message };
  }
}
