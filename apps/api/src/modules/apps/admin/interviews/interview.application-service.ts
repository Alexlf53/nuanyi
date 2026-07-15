import { Inject, Injectable } from '@nestjs/common';
import { InterviewStatus, PageResponseDto, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AdminLeadScope } from '../../../domain/applications/resume-lead.contracts';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../../../foundation/auth/authorization-policy';
import { RequestContext } from '../../../foundation/auth/request-context';
import { toAdminInterviewDetail, toAdminInterviewListItem, toInterviewActionResult } from '../../resume-lead.mapper';
import {
  AdminInterviewDetailDto,
  AdminInterviewListItemDto,
  AdminInterviewQueryDto,
  AdminInterviewResultRequestDto,
  FollowAdminInterviewRequestDto,
} from './interview.dto';
import { mapAdminInterviewError } from './interview-error.mapper';

@Injectable()
export class AdminInterviewApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService = new AdminSessionService(),
    @Inject(AuthorizationPolicyService)
    private readonly authorizationPolicy: AuthorizationPolicyService = new AuthorizationPolicyService(),
  ) {}

  async list(
    scope: { accountId: string | undefined },
    query: AdminInterviewQueryDto,
  ): Promise<PageResponseDto<AdminInterviewListItemDto>> {
    try {
      const page = await this.domainService.listAdminInterviews(scope, query);
      return {
        items: page.items.map(toAdminInterviewListItem),
        pagination: page.pagination,
      };
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  async getDetail(scope: { accountId: string | undefined }, interviewId: string): Promise<AdminInterviewDetailDto> {
    try {
      return toAdminInterviewDetail(await this.domainService.getAdminInterview(scope, interviewId));
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  async follow(
    requestContext: RequestContext,
    interviewId: string,
    body: FollowAdminInterviewRequestDto,
  ): Promise<AdminInterviewDetailDto> {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow');
      return toAdminInterviewDetail(
        await this.domainService.followAdminInterview(toAdminLeadScope(requestContext), interviewId, { note: body.note }),
      );
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  async markPassed(
    requestContext: RequestContext,
    interviewId: string,
    body: AdminInterviewResultRequestDto,
  ) {
    return this.transition(requestContext, interviewId, InterviewStatus.Passed, body);
  }

  async markNotPassed(
    requestContext: RequestContext,
    interviewId: string,
    body: AdminInterviewResultRequestDto,
  ) {
    return this.transition(requestContext, interviewId, InterviewStatus.NotPassed, body);
  }

  async setStatus(
    requestContext: RequestContext,
    interviewId: string,
    body: AdminInterviewResultRequestDto & { status?: InterviewStatus },
  ) {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      if (!body.status) {
        throw new Error('平台改状态目标不能为空');
      }
      requireOverrideReason(body.remark);
      return toInterviewActionResult(
        await this.domainService.transitionAdminInterview(toAdminLeadScope(requestContext), interviewId, {
          status: body.status,
          remark: body.remark,
        }),
      );
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  private async transition(
    requestContext: RequestContext,
    interviewId: string,
    status: InterviewStatus.Passed | InterviewStatus.NotPassed,
    body: AdminInterviewResultRequestDto,
  ) {
    try {
      const session = this.adminSessionService.fromRequestContext(requestContext);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      requireOverrideReason(body.remark);
      return toInterviewActionResult(
        await this.domainService.transitionAdminInterview(toAdminLeadScope(requestContext), interviewId, {
          status,
          remark: body.remark,
        }),
      );
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }
}

function toAdminLeadScope(requestContext: RequestContext): AdminLeadScope {
  return {
    accountId: requestContext.actor.accountId,
    roleCode: requestContext.roles.includes(PlatformRoleCode.ServiceStaff)
      ? PlatformRoleCode.ServiceStaff
      : undefined,
  };
}

function requireOverrideReason(remark: string | undefined) {
  const normalized = remark?.trim();
  if (!normalized) {
    throw new Error('Interview override reason is required');
  }
  return normalized;
}
