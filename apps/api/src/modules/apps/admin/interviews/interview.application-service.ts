import { Inject, Injectable } from '@nestjs/common';
import { InterviewStatus, PageResponseDto } from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../../../foundation/auth/authorization-policy';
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
      const page = this.domainService.listAdminInterviews(scope, query);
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
      return toAdminInterviewDetail(this.domainService.getAdminInterview(scope, interviewId));
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  async follow(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    interviewId: string,
    body: FollowAdminInterviewRequestDto,
  ): Promise<AdminInterviewDetailDto> {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow');
      return toAdminInterviewDetail(this.domainService.followAdminInterview(scope, interviewId, { note: body.note }));
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  async markPassed(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    interviewId: string,
    body: AdminInterviewResultRequestDto,
  ) {
    return this.transition(scope, interviewId, InterviewStatus.Passed, body);
  }

  async markNotPassed(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    interviewId: string,
    body: AdminInterviewResultRequestDto,
  ) {
    return this.transition(scope, interviewId, InterviewStatus.NotPassed, body);
  }

  async setStatus(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    interviewId: string,
    body: AdminInterviewResultRequestDto & { status?: InterviewStatus },
  ) {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      if (!body.status) {
        throw new Error('平台改状态目标不能为空');
      }
      requireOverrideReason(body.remark);
      return toInterviewActionResult(
        await this.domainService.transitionAdminInterview(scope, interviewId, {
          status: body.status,
          remark: body.remark,
        }),
      );
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }

  private async transition(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    interviewId: string,
    status: InterviewStatus.Passed | InterviewStatus.NotPassed,
    body: AdminInterviewResultRequestDto,
  ) {
    try {
      const session = this.adminSessionService.resolve(scope);
      this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
      requireOverrideReason(body.remark);
      return toInterviewActionResult(
        await this.domainService.transitionAdminInterview(scope, interviewId, {
          status,
          remark: body.remark,
        }),
      );
    } catch (error) {
      mapAdminInterviewError(error);
    }
  }
}

function requireOverrideReason(remark: string | undefined) {
  const normalized = remark?.trim();
  if (!normalized) {
    throw new Error('Interview override reason is required');
  }
  return normalized;
}
