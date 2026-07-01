import { Inject, Injectable } from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import {
  EnterpriseApplicationQuery,
  ResumeLeadDomainService,
} from '../../../domain/applications/resume-lead.domain-service';
import { toEnterpriseApplicationDetail, toEnterpriseApplicationListItem } from '../../resume-lead.mapper';
import { EnterpriseApplicationDetailDto, EnterpriseApplicationListItemDto } from './application.dto';

@Injectable()
export class EnterpriseApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  list(
    scope: { companyId: string | undefined; accountId: string | undefined },
    query: EnterpriseApplicationQuery,
  ): PageResponseDto<EnterpriseApplicationListItemDto> {
    const page = this.domainService.listEnterpriseApplications(scope, query);

    return {
      items: page.items.map(toEnterpriseApplicationListItem),
      pagination: page.pagination,
    };
  }

  getDetail(
    scope: { companyId: string | undefined; accountId: string | undefined },
    applicationId: string,
  ): EnterpriseApplicationDetailDto {
    return toEnterpriseApplicationDetail(this.domainService.getEnterpriseApplication(scope, applicationId));
  }
}
