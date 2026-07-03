import { Inject, Injectable } from '@nestjs/common';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { mapDisabilityCertificationDomainError } from '../../disability-certification-error.mapper';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import {
  AdminDisabilityCertificationAuditActionResultDto,
  AdminDisabilityCertificationAuditDetailDto,
  AdminDisabilityCertificationAuditListItemDto,
  AdminDisabilityCertificationAuditListResponseDto,
  AdminDisabilityCertificationAuditLogsDto,
  AdminDisabilityCertificationAuditQueryDto,
  AdminDisabilityCertificationAuditStatusHistoryDto,
  ReviewAdminDisabilityCertificationAuditRequestDto,
} from './disability-certification.dto';

@Injectable()
export class AdminDisabilityCertificationApplicationService {
  constructor(
    @Inject(DisabilityCertificationDomainService)
    private readonly domainService: DisabilityCertificationDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
  ) {}

  async list(
    query: AdminDisabilityCertificationAuditQueryDto,
  ): Promise<AdminDisabilityCertificationAuditListResponseDto> {
    try {
      const page = Number(query.page ?? 1);
      const pageSize = Number(query.pageSize ?? 20);
      const result = await this.domainService.list(query);
      const start = (page - 1) * pageSize;

      return {
        items: result.items.slice(start, start + pageSize).map((task) => this.toListItem(task)),
        pagination: toPageMeta(page, pageSize, result.items.length),
        statusCounts: result.statusCounts,
      };
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async get(auditTaskId: string): Promise<AdminDisabilityCertificationAuditDetailDto> {
    try {
      return this.toDetail(await this.domainService.getById(auditTaskId));
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async review(
    auditTaskId: string,
    headers: { accountId?: string },
    body: ReviewAdminDisabilityCertificationAuditRequestDto,
  ): Promise<AdminDisabilityCertificationAuditActionResultDto> {
    try {
      const session = this.adminSessionService.resolve(headers);
      this.adminSessionService.assertReviewerScope(session, body.reviewerId);

      const auditTask = await this.domainService.review({
        auditTaskId,
        result: body.result,
        rejectReason: body.rejectReason,
        reviewerId: session.accountId,
      });

      return { auditTask: await this.toDetail(auditTask) };
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async getLogs(
    auditTaskId: string,
    query: { page?: string | number; pageSize?: string | number },
  ): Promise<AdminDisabilityCertificationAuditLogsDto> {
    try {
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

  async getStatusHistory(auditTaskId: string): Promise<AdminDisabilityCertificationAuditStatusHistoryDto[]> {
    try {
      return this.domainService.getStatusHistory(auditTaskId);
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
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
    };
  }

  private async toDetail(task: DisabilityCertificationAuditTask): Promise<AdminDisabilityCertificationAuditDetailDto> {
    return {
      ...this.toListItem(task),
      certificateValidFrom: task.certificateValidFrom,
      certificateValidTo: task.certificateValidTo,
      materials: task.materials,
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
}
