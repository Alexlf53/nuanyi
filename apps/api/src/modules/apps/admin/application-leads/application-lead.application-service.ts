import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminLeadQuery, ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../../../foundation/auth/authorization-policy';
import { toAdminLeadDetail, toAdminLeadListItem } from '../../resume-lead.mapper';
import {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListItemDto,
  AssignApplicationLeadRequestDto,
  CompleteApplicationLeadRequestDto,
  FollowApplicationLeadRequestDto,
} from './application-lead.dto';

@Injectable()
export class AdminApplicationLeadApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService = new AdminSessionService(),
    @Inject(AuthorizationPolicyService)
    private readonly authorizationPolicy: AuthorizationPolicyService = new AuthorizationPolicyService(),
  ) {}

  list(
    scope: { accountId: string | undefined },
    query: AdminLeadQuery,
  ): Promise<PageResponseDto<AdminApplicationLeadListItemDto>> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { accountId: string | undefined },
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

  getDetail(scope: { accountId: string | undefined }, leadId: string): Promise<AdminApplicationLeadDetailDto> {
    return this.getDetailRead(scope, leadId);
  }

  async getDetailRead(scope: { accountId: string | undefined }, leadId: string): Promise<AdminApplicationLeadDetailDto> {
    try {
      const { lead, application } = await this.domainService.getAdminLeadRead(scope, leadId);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadReadError(error);
    }
  }

  assign(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: AssignApplicationLeadRequestDto,
  ): AdminApplicationLeadDetailDto {
    const session = this.adminSessionService.resolve(scope);
    this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign');
    const { lead, application } = this.domainService.assignAdminLead(scope, leadId, body);

    return toAdminLeadDetail(lead, application);
  }

  follow(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: FollowApplicationLeadRequestDto,
  ): AdminApplicationLeadDetailDto {
    const session = this.adminSessionService.resolve(scope);
    this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow');
    const { lead, application } = this.domainService.followAdminLead(scope, leadId, body);

    return toAdminLeadDetail(lead, application);
  }

  complete(
    scope: { accountId: string | undefined; roleCode?: string | undefined },
    leadId: string,
    body: CompleteApplicationLeadRequestDto,
  ): AdminApplicationLeadDetailDto {
    const session = this.adminSessionService.resolve(scope);
    this.authorizationPolicy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete');
    const { lead, application } = this.domainService.completeAdminLead(scope, leadId, body);

    return toAdminLeadDetail(lead, application);
  }
}

function mapAdminLeadReadError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Application lead read failed';

  if (message === 'Lead not found' || message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
