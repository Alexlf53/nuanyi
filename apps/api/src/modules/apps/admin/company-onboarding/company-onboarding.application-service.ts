import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { AdminCompanyOnboardingAuditStatusDto } from '@nuanyi/shared-kernel';
import { CompanyOnboardingAuditTask } from '../../../domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingDomainService } from '../../../domain/company-onboarding/company-onboarding.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import {
  AdminCompanyOnboardingListQueryDto,
  AdminCompanyOnboardingListResponseDto,
  AdminAuditTaskDetailDto,
  AdminAuditTaskListItemDto,
  AdminAuditTaskLogsDto,
  AuditReviewResultDto,
  ReviewAuditTaskRequestDto
} from './company-onboarding.dto';
import { mapCompanyOnboardingDomainError } from '../../company-onboarding-error.mapper';

@Injectable()
export class AdminCompanyOnboardingApplicationService {
  constructor(
    @Inject(CompanyOnboardingDomainService)
    private readonly domainService: CompanyOnboardingDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService
  ) {}

  async list(
    query: AdminCompanyOnboardingListQueryDto & { auditType?: string; type?: string },
  ): Promise<AdminCompanyOnboardingListResponseDto> {
    const page = this.normalizePositiveInteger(query.page, 1, 'page');
    const pageSize = this.normalizePositiveInteger(query.pageSize, 20, 'pageSize', 100);
    this.normalizeAuditType(query.auditType ?? query.type);
    const submittedAtFrom = this.normalizeDateBoundary(query.dateFrom, 'dateFrom', 'start');
    const submittedAtTo = this.normalizeDateBoundary(query.dateTo, 'dateTo', 'end');
    if (submittedAtFrom && submittedAtTo && submittedAtFrom > submittedAtTo) {
      throw new BadRequestException('企业入驻审核日期范围无效');
    }
    const result = await this.domainService.listForAdmin({
      keyword: this.normalizeKeyword(query.keyword),
      status: this.normalizeStatus(query.status),
      submittedAtFrom,
      submittedAtTo,
      page,
      pageSize,
    });

    return {
      items: result.items.map((item) => this.toListItem(item.task, item)),
      pagination: {
        ...toPageMeta(page, pageSize, result.totalItems),
        hasMore: page * pageSize < result.totalItems,
      },
      statusCounts: result.statusCounts,
    };
  }

  private normalizeAuditType(auditType?: string): void {
    if (!auditType || auditType === 'company_onboarding') {
      return;
    }

    throw new BadRequestException('企业入驻审核类型无效');
  }

  private normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize', max?: number): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0 && (max === undefined || parsed <= max)) {
      return parsed;
    }

    throw new BadRequestException(`企业入驻审核分页参数 ${field} 不合法`);
  }

  private normalizeStatus(value: AdminCompanyOnboardingAuditStatusDto | undefined) {
    if (
      value === undefined ||
      value === 'third_party_pending' ||
      value === 'third_party_failed' ||
      value === 'platform_pending' ||
      value === 'approved' ||
      value === 'rejected'
    ) {
      return value;
    }
    throw new BadRequestException('企业入驻审核状态无效');
  }

  private normalizeKeyword(value: string | undefined): string | undefined {
    if (value === undefined) return undefined;
    const normalized = value.trim();
    if (!normalized || normalized.length > 100) {
      throw new BadRequestException('企业入驻审核关键词无效');
    }
    return normalized;
  }

  private normalizeDateBoundary(
    value: string | undefined,
    field: 'dateFrom' | 'dateTo',
    boundary: 'start' | 'end',
  ): string | undefined {
    if (value === undefined) return undefined;
    const normalized = value.trim();
    if (!normalized) throw new BadRequestException(`企业入驻审核日期参数 ${field} 无效`);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(normalized)
      ? new Date(`${normalized}T${boundary === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`)
      : new Date(normalized);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`企业入驻审核日期参数 ${field} 无效`);
    }
    return date.toISOString();
  }

  async get(auditTaskId: string): Promise<AdminAuditTaskDetailDto> {
    try {
      const task = await this.domainService.getByIdRuntime(auditTaskId);
      return this.toDetail(task, await this.domainService.getAuditTaskCountsRuntime(task.auditTaskId));
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  async getLogs(auditTaskId: string, query: { page?: string; pageSize?: string }): Promise<AdminAuditTaskLogsDto> {
    try {
      const result = await this.domainService.getLogsByAuditTaskIdRuntime(auditTaskId);
      const page = this.normalizePositiveInteger(query.page, 1, 'page');
      const pageSize = this.normalizePositiveInteger(query.pageSize, 10, 'pageSize');
      const start = (page - 1) * pageSize;

      return {
        profile: {
          adminMobile: result.profile.adminMobile,
          unifiedSocialCreditCode: result.profile.unifiedSocialCreditCode,
          companyName: result.profile.companyName,
          companyShortName: result.profile.companyShortName,
          landlinePhone: result.profile.landlinePhone
        },
        logs: result.logs.slice(start, start + pageSize),
        pagination: toPageMeta(page, pageSize, result.logs.length)
      };
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  async review(
    auditTaskId: string,
    requestContext: RequestContext,
    body: ReviewAuditTaskRequestDto
  ): Promise<AuditReviewResultDto> {
    const reviewedTask = await (async () => {
      try {
        const session = this.adminSessionService.fromRequestContext(requestContext);
        this.adminSessionService.assertReviewerScope(session, body.reviewerId);

        return await this.domainService.reviewRuntime({
          auditTaskId,
          result: body.result,
          rejectReason: body.rejectReason,
          reviewerId: session.accountId
        });
      } catch (error) {
        mapCompanyOnboardingDomainError(error);
      }
    })();

    return {
      auditTaskId: reviewedTask.auditTaskId,
      auditType: reviewedTask.auditType,
      result: body.result,
      authStatus: reviewedTask.authStatus,
      rejectReason: reviewedTask.rejectReason,
      reviewedAt: reviewedTask.reviewedAt,
      reviewerId: reviewedTask.reviewerId,
      ...(await this.domainService.getAuditTaskCountsRuntime(reviewedTask.auditTaskId))
    };
  }

  private toListItem(
    task: CompanyOnboardingAuditTask,
    counts: { auditHistoryCount: number; operationLogCount: number },
  ): AdminAuditTaskListItemDto {
    return {
      auditTaskId: task.auditTaskId,
      auditType: task.auditType,
      status: task.status,
      authStatus: task.authStatus,
      uniqueKey: task.uniqueKey,
      companyId: task.company.companyId,
      adminMobile: task.company.adminMobile,
      companyName: task.company.companyName,
      companyShortName: task.company.companyShortName,
      unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
      recruitmentContactName: task.company.recruitmentContactName,
      recruitmentContactMobile: task.company.recruitmentContactMobile,
      landlinePhone: task.company.landlinePhone,
      ...(task.company.logoFile ? {
        logoFile: {
          fileId: task.company.logoFile.fileId,
          fileName: task.company.logoFile.fileName,
          fileUrl: task.company.logoFile.fileUrl,
          mimeType: task.company.logoFile.mimeType,
        },
      } : {}),
      submittedAt: task.submittedAt,
      latestUpdatedAt: task.latestUpdatedAt,
      ...counts
    };
  }

  private toDetail(
    task: CompanyOnboardingAuditTask,
    counts: { auditHistoryCount: number; operationLogCount: number },
  ): AdminAuditTaskDetailDto {
    return {
      ...this.toListItem(task, counts),
      authStatus: task.authStatus,
      rejectReason: task.rejectReason,
      reviewedAt: task.reviewedAt,
      reviewerId: task.reviewerId,
      company: task.company,
      ...counts
    };
  }
}
