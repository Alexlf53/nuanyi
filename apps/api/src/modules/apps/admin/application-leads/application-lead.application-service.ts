import { Inject, Injectable } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { toAdminLeadDetail, toAdminLeadListItem } from '../../resume-lead.mapper';
import { AdminApplicationLeadDetailDto, AdminApplicationLeadListItemDto } from './application-lead.dto';

@Injectable()
export class AdminApplicationLeadApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  list(
    scope: { accountId: string | undefined },
    query: { page?: string | number; pageSize?: string | number },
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
}
