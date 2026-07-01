import { Inject, Injectable } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { AdminLeadQuery, ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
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
  ) {}

  list(
    scope: { accountId: string | undefined },
    query: AdminLeadQuery,
  ): PageResponseDto<AdminApplicationLeadListItemDto> {
    const page = this.domainService.listAdminLeads(scope, query);

    return {
      items: page.items.map(toAdminLeadListItem),
      pagination: page.pagination,
    };
  }

  getDetail(scope: { accountId: string | undefined }, leadId: string): AdminApplicationLeadDetailDto {
    const { lead, application } = this.domainService.getAdminLead(scope, leadId);

    return toAdminLeadDetail(lead, application);
  }

  assign(
    scope: { accountId: string | undefined },
    leadId: string,
    body: AssignApplicationLeadRequestDto,
  ): AdminApplicationLeadDetailDto {
    const { lead, application } = this.domainService.assignAdminLead(scope, leadId, body);

    return toAdminLeadDetail(lead, application);
  }

  follow(
    scope: { accountId: string | undefined },
    leadId: string,
    body: FollowApplicationLeadRequestDto,
  ): AdminApplicationLeadDetailDto {
    const { lead, application } = this.domainService.followAdminLead(scope, leadId, body);

    return toAdminLeadDetail(lead, application);
  }

  complete(
    scope: { accountId: string | undefined },
    leadId: string,
    body: CompleteApplicationLeadRequestDto,
  ): AdminApplicationLeadDetailDto {
    const { lead, application } = this.domainService.completeAdminLead(scope, leadId, body);

    return toAdminLeadDetail(lead, application);
  }
}
