import { BadRequestException, HttpException, Inject, Injectable } from '@nestjs/common';
import { DisabilityCertificationAuditMaterialDto } from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { mapDisabilityCertificationDomainError } from '../../disability-certification-error.mapper';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import {
  DisabilityCertificationDomainError,
  DisabilityCertificationErrorCode,
} from '../../../domain/disability-certification/disability-certification.errors';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../../../foundation/auth/authorization-policy';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import { SessionHeaderInput } from '../../../foundation/auth/session-adapter';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { RequestContext } from '../../../foundation/auth/request-context';
import {
  AdminDisabilityCertificationAuditActionResultDto,
  BatchApproveAdminDisabilityCertificationAuditRequestDto,
  BatchApproveAdminDisabilityCertificationAuditResponseDto,
  AdminDisabilityCertificationAuditDetailDto,
  AdminDisabilityCertificationAuditListItemDto,
  AdminDisabilityCertificationAuditListResponseDto,
  AdminDisabilityCertificationAuditLogsDto,
  AdminDisabilityCertificationAuditQueryDto,
  AdminDisabilityCertificationAuditStatusHistoryDto,
  ReviewAdminDisabilityCertificationAuditRequestDto,
} from './disability-certification.dto';

const MAX_ADMIN_DISABILITY_CERTIFICATION_PAGE_SIZE = 100;
type AdminSessionInput = RequestContext | SessionHeaderInput;

@Injectable()
export class AdminDisabilityCertificationApplicationService {
  constructor(
    @Inject(DisabilityCertificationDomainService)
    private readonly domainService: DisabilityCertificationDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
    @Inject(AuthorizationPolicyService)
    private readonly authorizationPolicy: AuthorizationPolicyService = new AuthorizationPolicyService(),
  ) {}

  async list(
    query: AdminDisabilityCertificationAuditQueryDto,
    headers: AdminSessionInput = {},
  ): Promise<AdminDisabilityCertificationAuditListResponseDto> {
    try {
      const session = this.resolveSession(headers);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.tasks.list');
      const { page, pageSize } = this.normalizePageQuery(query);
      const result = await this.domainService.list({
        ...query,
        page,
        pageSize,
        reviewerAccountId: session.accountId,
      });

      return {
        items: result.items.map((task) => this.toListItem(task)),
        pagination: toPageMeta(page, pageSize, result.total),
        statusCounts: result.statusCounts,
      };
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async get(
    auditTaskId: string,
    headers: AdminSessionInput = {},
  ): Promise<AdminDisabilityCertificationAuditDetailDto> {
    try {
      const session = this.resolveSession(headers);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.tasks.detail');

      return this.toDetail(await this.getScopedTask(auditTaskId, session.accountId));
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async review(
    auditTaskId: string,
    headers: AdminSessionInput,
    body: ReviewAdminDisabilityCertificationAuditRequestDto,
  ): Promise<AdminDisabilityCertificationAuditActionResultDto> {
    try {
      const session = this.resolveSession(headers);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.review');
      this.adminSessionService.assertReviewerScope(session, body.reviewerId);

      return this.reviewOne(auditTaskId, session.accountId, body);
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async batchApprove(
    body: BatchApproveAdminDisabilityCertificationAuditRequestDto,
    headers: AdminSessionInput,
  ): Promise<BatchApproveAdminDisabilityCertificationAuditResponseDto> {
    const taskIds = this.normalizeBatchTaskIds(body.taskIds);
    const session = this.resolveSession(headers);
    this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.review');
    const items: BatchApproveAdminDisabilityCertificationAuditResponseDto['items'] = [];

    for (const taskId of taskIds) {
      try {
        await this.reviewOne(taskId, session.accountId, { result: 'approved' });
        items.push({ taskId, success: true });
      } catch (error) {
        if (error instanceof DisabilityCertificationDomainError) {
          items.push({ taskId, success: false, error: { code: error.code, message: error.message } });
          continue;
        }
        if (error instanceof HttpException && error.getStatus() === 403) {
          items.push({ taskId, success: false, error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' } });
          continue;
        }
        throw error;
      }
    }

    return { items };
  }

  async getLogs(
    auditTaskId: string,
    query: { page?: string | number; pageSize?: string | number },
    headers: AdminSessionInput = {},
  ): Promise<AdminDisabilityCertificationAuditLogsDto> {
    try {
      const session = this.resolveSession(headers);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.logs');
      await this.getScopedTask(auditTaskId, session.accountId);
      const result = await this.domainService.getLogs(auditTaskId);
      const page = Number(query.page ?? 1);
      const pageSize = Number(query.pageSize ?? 10);
      const start = (page - 1) * pageSize;

      return {
        ...result,
        logs: result.logs.slice(start, start + pageSize),
        pagination: toPageMeta(page, pageSize, result.logs.length),
      };
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async getStatusHistory(
    auditTaskId: string,
    headers: AdminSessionInput = {},
  ): Promise<AdminDisabilityCertificationAuditStatusHistoryDto[]> {
    try {
      const session = this.resolveSession(headers);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.statusHistory');
      await this.getScopedTask(auditTaskId, session.accountId);

      return this.domainService.getStatusHistory(auditTaskId);
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  private async getScopedTask(
    auditTaskId: string,
    reviewerAccountId: string,
  ): Promise<DisabilityCertificationAuditTask> {
    const task = await this.domainService.getById(auditTaskId);

    if (task.reviewerId !== null && task.reviewerId !== reviewerAccountId) {
      throw createDataScopeDeniedException();
    }

    return task;
  }

  private async reviewOne(
    auditTaskId: string,
    reviewerId: string,
    body: Pick<ReviewAdminDisabilityCertificationAuditRequestDto, 'result' | 'rejectReason'>,
  ): Promise<AdminDisabilityCertificationAuditActionResultDto> {
    await this.getScopedTask(auditTaskId, reviewerId);
    const auditTask = await this.domainService.review({
      auditTaskId, result: body.result, rejectReason: body.rejectReason, reviewerId,
    });
    await this.stationMessageService.push({
      userId: auditTask.applicant.userId, type: 'system',
      title: body.result === 'approved' ? '残疾证审核已通过' : '残疾证审核未通过',
      summary: body.result === 'approved' ? '您的残疾证认证审核已通过。' : `您的残疾证认证未通过：${body.rejectReason ?? '请补充材料后重试。'}`,
      relatedType: 'disability_certification', relatedId: auditTask.auditTaskId,
    });
    return { auditTask: await this.toDetail(auditTask) };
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

  private resolveSession(input: AdminSessionInput) {
    return isRequestContext(input)
      ? this.adminSessionService.fromRequestContext(input)
      : this.adminSessionService.resolve(input);
  }

  private toListItem(task: DisabilityCertificationAuditTask): AdminDisabilityCertificationAuditListItemDto {
    return {
      auditTaskId: task.auditTaskId,
      auditType: task.auditType,
      applicationId: task.applicationId,
      userId: task.applicant.userId,
      applicant: this.toApplicant(task),
      disabilityType: task.disabilityType,
      disabilityLevel: task.disabilityLevel,
      certificateNumberMasked: task.certificateNumberMasked,
      status: task.status,
      submittedAt: task.submittedAt,
      latestUpdatedAt: task.latestUpdatedAt,
      reviewedAt: task.reviewedAt,
      reviewerId: task.reviewerId,
      rejectReason: task.rejectReason,
      riskResult: task.riskResult,
      materialCount: task.materials.length,
      materials: task.materials.map(toAuditMaterial),
    };
  }

  private async toDetail(task: DisabilityCertificationAuditTask): Promise<AdminDisabilityCertificationAuditDetailDto> {
    return {
      ...this.toListItem(task),
      applicant: {
        ...this.toApplicant(task),
        mobile: task.applicant.mobile,
      },
      certificateValidFrom: task.certificateValidFrom,
      certificateValidTo: task.certificateValidTo,
      statusHistory: await this.domainService.getStatusHistory(task.auditTaskId),
    };
  }

  private toApplicant(task: DisabilityCertificationAuditTask) {
    return {
      userId: task.applicant.userId,
      name: task.applicant.name,
      mobileMasked: task.applicant.mobileMasked,
      realName: task.applicant.realName,
    };
  }

  private normalizePageQuery(query: { page?: string | number; pageSize?: string | number }): {
    page: number;
    pageSize: number;
  } {
    const page = this.normalizePositiveInteger(query.page ?? 1, 'page');
    const pageSize = this.normalizePositiveInteger(query.pageSize ?? 20, 'pageSize');

    if (pageSize > MAX_ADMIN_DISABILITY_CERTIFICATION_PAGE_SIZE) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidQuery,
        `残疾证审核每页数量不能超过 ${MAX_ADMIN_DISABILITY_CERTIFICATION_PAGE_SIZE}`,
      );
    }

    return { page, pageSize };
  }

  private normalizePositiveInteger(value: string | number, field: 'page' | 'pageSize'): number {
    const numberValue = typeof value === 'string' ? Number(value.trim()) : value;

    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidQuery,
        `残疾证审核分页参数 ${field} 不合法`,
      );
    }

    return numberValue;
  }
}

function isRequestContext(input: AdminSessionInput): input is RequestContext {
  return 'actor' in input && 'source' in input && 'roles' in input && 'permissions' in input;
}

function toAuditMaterial(
  material: DisabilityCertificationAuditTask['materials'][number],
): DisabilityCertificationAuditMaterialDto {
  return {
    fileId: material.materialId,
    materialType: material.materialType,
    fileName: material.fileName,
    mimeType: material.mimeType,
    fileSize: material.fileSize,
    uploadedAt: material.uploadedAt,
  };
}
