import { BadRequestException, HttpException, Inject, Injectable, NotFoundException } from '@nestjs/common';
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
      const { lead, application } = await this.domainService.completeAdminLead(scope, leadId, body);

      return toAdminLeadDetail(lead, application);
    } catch (error) {
      mapAdminLeadWriteError(error);
    }
  }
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
