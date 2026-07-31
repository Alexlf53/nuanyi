import { BadRequestException, HttpException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AdminLeadScope } from '../../../domain/applications/resume-lead.contracts';
import { AdminLeadQuery, ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../../../foundation/auth/authorization-policy';
import { assertPlatformLeadReadScope, assertPlatformLeadWriteScope } from '../../../foundation/auth/data-scope-policy';
import { RequestContext } from '../../../foundation/auth/request-context';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import { toAdminLeadDetail, toAdminLeadListItem } from '../../resume-lead.mapper';
import {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListResponseDto,
  AdminApplicationLeadUnifiedFollowupRequestDto,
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
    requestContext: RequestContext,
    query: AdminLeadQuery,
  ): Promise<AdminApplicationLeadListResponseDto> {
    return this.listRead(requestContext, query);
  }

  async listRead(
    requestContext: RequestContext,
    query: AdminLeadQuery,
  ): Promise<AdminApplicationLeadListResponseDto> {
    try {
      const page = await this.domainService.listAdminLeadsRead(toAdminLeadScope(requestContext), query);

      return {
        items: page.items.map(toAdminLeadListItem),
        pagination: page.pagination,
        statusCounts: page.statusCounts,
      };
    } catch (error) {
      mapAdminLeadReadError(error);
    }
  }

  getDetail(requestContext: RequestContext, leadId: string): Promise<AdminApplicationLeadDetailDto> {
    return this.getDetailRead(requestContext, leadId);
  }

  async getDetailRead(requestContext: RequestContext, leadId: string): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      const { lead, application } = await this.domainService.getAdminLeadRead(toAdminLeadScope(requestContext), leadId);
      assertPlatformLeadReadScope(session, lead);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadReadError(error);
    }
  }

  async assign(
    requestContext: RequestContext,
    leadId: string,
    body: AssignApplicationLeadRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign');
      const current = await this.domainService.getAdminLeadRead(toAdminLeadScope(requestContext), leadId);
      assertPlatformLeadWriteScope(session, current.lead);
      const { lead, application } = await this.domainService.assignAdminLead(toAdminLeadScope(requestContext), leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async follow(
    requestContext: RequestContext,
    leadId: string,
    body: FollowApplicationLeadRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow');
      const leadScope = toAdminLeadScope(requestContext);
      const current = await this.domainService.getAdminLeadRead(leadScope, leadId);
      assertPlatformLeadWriteScope(session, current.lead);
      const { lead, application } = await this.domainService.followAdminLead(leadScope, leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async unifiedFollowup(
    requestContext: RequestContext,
    applicationId: string,
    body: AdminApplicationLeadUnifiedFollowupRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow');
      const leadScope = toAdminLeadScope(requestContext);
      const current = await this.domainService.getAdminLeadReadByApplicationId(leadScope, applicationId);
      assertPlatformLeadWriteScope(session, current.lead);
      const contactTarget = requireLeadContactTarget(body.contactTarget);
      const detail = await this.domainService.unifiedFollowupAdminLead(leadScope, applicationId, {
        ...body,
        contactTarget,
      });
      await this.auditLogWriter.write({
        category: 'leadWriteActions',
        actorKind: 'admin',
        resourceKind: 'lead',
        action: 'follow',
        outcome: 'accepted',
        module: 'admin.application-leads',
        correlationId: `${applicationId}:unified-followup`,
        beforeStatus: current.application.status,
        afterStatus: detail.application.status,
        targetObject: current.lead.leadId,
      });

      return toAdminLeadDetail(detail.lead, {
        ...detail.application,
        latestInterview: detail.interview ?? detail.application.latestInterview,
      });
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async complete(
    requestContext: RequestContext,
    leadId: string,
    body: CompleteApplicationLeadRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      const leadScope = toAdminLeadScope(requestContext);
      const current = await this.domainService.getAdminLeadRead(leadScope, leadId);
      assertPlatformLeadWriteScope(session, current.lead);
      const { lead, application } = await this.domainService.completeAdminLead(leadScope, leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }

  async overrideStatus(
    requestContext: RequestContext,
    leadId: string,
    body: OverrideApplicationLeadStatusRequestDto,
  ): Promise<AdminApplicationLeadDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      const leadScope = toAdminLeadScope(requestContext);
      const current = await this.domainService.getAdminLeadRead(leadScope, leadId);
      assertPlatformLeadWriteScope(session, current.lead);
      const reason = requireText(body.reason ?? body.note, '代录原因必填');
      const operatorName = body.operatorName?.trim() || session.accountId;
      const targetStatus = (body.targetStatus ?? body.applicationStatus)?.trim();
      if (!targetStatus) {
        throw new BadRequestException('代录目标状态必填');
      }

      await this.domainService.overrideAdminApplicationStatus(leadScope, leadId, {
        targetStatus,
        reason,
        operatorName,
        contactTarget: body.contactTarget,
        interviewStatus: body.interviewStatus,
        interviewInfo: {
          interviewTime: body.interviewInfo?.interviewTime ?? body.interviewAt,
          interviewMethod: body.interviewInfo?.interviewMethod ?? body.interviewMode,
          interviewLink: body.interviewInfo?.interviewLink,
          interviewLocation: body.interviewInfo?.interviewLocation,
          contactName: body.interviewInfo?.contactName,
          contactMobile: body.interviewInfo?.contactMobile,
          remark: body.interviewInfo?.remark ?? reason,
        },
      });

      const detail = await this.domainService.getAdminLeadRead(leadScope, leadId);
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
        correlationId: `${session.accountId}:${leadId}:${targetStatus}`,
      });
      return toAdminLeadDetail(detail.lead, detail.application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }
}

function toAdminLeadScope(requestContext: RequestContext): AdminLeadScope {
  return {
    accountId: requestContext.actor.accountId,
    isServiceStaff: requestContext.roles.includes(PlatformRoleCode.ServiceStaff),
  };
}

function requireText(value: string | undefined, message: string) {
  const normalized = value?.trim();
  if (!normalized) {
    throw new BadRequestException(message);
  }
  return normalized;
}

function requireLeadContactTarget(value: string | undefined): 'candidate' | 'enterprise' {
  if (value !== 'candidate' && value !== 'enterprise') {
    throw new BadRequestException('contactTarget 仅支持 candidate 或 enterprise');
  }

  return value;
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
