import { BadRequestException, HttpException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminLeadQuery, ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../../../foundation/auth/authorization-policy';
import { assertPlatformLeadReadScope, assertPlatformLeadWriteScope } from '../../../foundation/auth/data-scope-policy';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import { toAdminLeadDetail, toAdminLeadListItem } from '../../resume-lead.mapper';
import {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListItemDto,
  AssignApplicationLeadRequestDto,
  CompleteApplicationLeadRequestDto,
  FollowApplicationLeadRequestDto,
  OverrideApplicationLeadStatusRequestDto,
} from './application-lead.dto';

@Injectable()
export class AdminApplicationLeadApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService = new AdminSessionService(),
    @Inject(AuthorizationPolicyService)
    private readonly authorizationPolicy: AuthorizationPolicyService = new AuthorizationPolicyService(),
  ) {}

  list(
    scope: { accountId: string | undefined; roleCode?: string },
    query: AdminLeadQuery,
  ): Promise<PageResponseDto<AdminApplicationLeadListItemDto>> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { accountId: string | undefined; roleCode?: string },
    query: AdminLeadQuery,
  ): Promise<PageResponseDto<AdminApplicationLeadListItemDto>> {
    try {
      const page = await this.domainService.listAdminLeadsRead(scope, query);

      return {
        items: page.items.map(toAdminLeadListItem),
        pagination: page.pagination,
      };
    } catch (error) {
      mapAdminLeadReadError(error);
    }
  }

  getDetail(scope: { accountId: string | undefined; roleCode?: string }, leadId: string): Promise<AdminApplicationLeadDetailDto> {
    return this.getDetailRead(scope, leadId);
  }

  async getDetailRead(scope: { accountId: string | undefined; roleCode?: string }, leadId: string): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.resolve(scope);
      const { lead, application } = await this.domainService.getAdminLeadRead(scope, leadId);
      assertPlatformLeadReadScope(session, lead);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadReadError(error);
    }
  }

  async assign(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: AssignApplicationLeadRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign');
      const { lead, application } = await this.domainService.assignAdminLead(scope, leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async follow(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: FollowApplicationLeadRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow');
      const current = await this.domainService.getAdminLeadRead(scope, leadId);
      assertPlatformLeadWriteScope(session, current.lead);
      const { lead, application } = await this.domainService.followAdminLead(scope, leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async complete(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: CompleteApplicationLeadRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      const current = await this.domainService.getAdminLeadRead(scope, leadId);
      assertPlatformLeadWriteScope(session, current.lead);
      const { lead, application } = await this.domainService.completeAdminLead(scope, leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async overrideStatus(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: OverrideApplicationLeadStatusRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      const reason = requireText(body.reason ?? body.note, '代录原因必填');
      const operatorName = body.operatorName?.trim() || session.accountId;
      const targetStatus = (body.targetStatus ?? body.applicationStatus)?.trim();
      if (!targetStatus) {
        throw new BadRequestException('代录目标状态必填');
      }

      await this.domainService.overrideAdminApplicationStatus(scope, leadId, {
        targetStatus,
        reason,
        operatorName,
        contactTarget: body.contactTarget,
        interviewStatus: body.interviewStatus,
        interviewInfo: {
          interviewTime: body.interviewInfo?.interviewTime ?? body.interviewAt,
          interviewMethod: body.interviewInfo?.interviewMethod ?? body.interviewMode,
          interviewAddress: body.interviewInfo?.interviewAddress ?? body.interviewLocation,
          contactName: body.interviewInfo?.contactName,
          contactMobile: body.interviewInfo?.contactMobile,
          remark: body.interviewInfo?.remark ?? reason,
        },
      });

      const detail = await this.domainService.getAdminLeadRead(scope, leadId);
      await this.stationMessageService.push({
        userId: detail.application.userId,
        type: targetStatus.includes('interview') ? 'interview' : 'delivery_progress',
        title: '投递状态已更新',
        summary: `${operatorName} 已代录您的投递状态：${targetStatus}`,
        relatedType: 'application',
        relatedId: detail.application.applicationId,
      });
      await this.auditLogWriter.write({
        category: 'leadWriteActions',
        actorKind: 'admin',
        resourceKind: 'lead',
        action: 'update',
        outcome: 'accepted',
        correlationId: `${scope.accountId}:${leadId}:${targetStatus}`,
      });
      return toAdminLeadDetail(detail.lead, detail.application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }
}

function requireText(value: string | undefined, message: string) {
  const normalized = value?.trim();
  if (!normalized) {
    throw new BadRequestException(message);
  }
  return normalized;
}

function mapAdminLeadReadError(error: unknown): never {
  if (error instanceof HttpException) {
    throw error;
  }

  const message = error instanceof Error ? error.message : 'Application lead read failed';

  if (message === 'Lead not found' || message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}

function mapAdminLeadWriteError(error: unknown): never {
  if (error instanceof HttpException) {
    throw error;
  }

  const message = error instanceof Error ? error.message : 'Application lead write failed';

  if (message === 'Lead not found' || message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
