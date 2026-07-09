import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CompanyOnboardingAuditTask } from '../../../domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingDomainService } from '../../../domain/company-onboarding/company-onboarding.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import {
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

  list(query: { auditType?: string; type?: string; status?: string; page?: string; pageSize?: string }): PageResponseDto<AdminAuditTaskListItemDto> {
    const page = this.normalizePositiveInteger(query.page, 1, 'page');
    const pageSize = this.normalizePositiveInteger(query.pageSize, 20, 'pageSize');
    this.normalizeAuditType(query.auditType ?? query.type);
    const companyOnboardingTasks = this.domainService.list(query.status);
    const start = (page - 1) * pageSize;
    const items = companyOnboardingTasks.slice(start, start + pageSize).map((task) => this.toListItem(task));

    return {
      items,
      pagination: toPageMeta(page, pageSize, companyOnboardingTasks.length)
    };
  }

  private normalizeAuditType(auditType?: string): void {
    if (!auditType || auditType === 'company_onboarding') {
      return;
    }

    throw new BadRequestException('企业入驻审核类型无效');
  }

  private normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize'): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }

    throw new BadRequestException(`企业入驻审核分页参数 ${field} 不合法`);
  }

  get(auditTaskId: string): AdminAuditTaskDetailDto {
    try {
      return this.toDetail(this.domainService.getById(auditTaskId));
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  getLogs(auditTaskId: string, query: { page?: string; pageSize?: string }): AdminAuditTaskLogsDto {
    try {
      const result = this.domainService.getLogsByAuditTaskId(auditTaskId);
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
    sessionHeaders: { accountId?: string },
    body: ReviewAuditTaskRequestDto
  ): Promise<AuditReviewResultDto> {
    const reviewedTask = await (async () => {
      try {
        const session = this.adminSessionService.resolve(sessionHeaders);
        this.adminSessionService.assertReviewerScope(session, body.reviewerId);

        return await this.domainService.review({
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
      auditHistoryCount: this.domainService.countAuditHistory(reviewedTask.auditTaskId),
      operationLogCount: this.domainService.countOperationLogs(reviewedTask.auditTaskId)
    };
  }

  private toListItem(task: CompanyOnboardingAuditTask): AdminAuditTaskListItemDto {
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
      submittedAt: task.submittedAt,
      latestUpdatedAt: task.latestUpdatedAt,
      auditHistoryCount: this.domainService.countAuditHistory(task.auditTaskId),
      operationLogCount: this.domainService.countOperationLogs(task.auditTaskId)
    };
  }

  private toDetail(task: CompanyOnboardingAuditTask): AdminAuditTaskDetailDto {
    return {
      ...this.toListItem(task),
      authStatus: task.authStatus,
      rejectReason: task.rejectReason,
      reviewedAt: task.reviewedAt,
      reviewerId: task.reviewerId,
      company: task.company,
      auditHistoryCount: this.domainService.countAuditHistory(task.auditTaskId),
      operationLogCount: this.domainService.countOperationLogs(task.auditTaskId)
    };
  }
}
