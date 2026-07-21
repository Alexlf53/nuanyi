import { Inject, Injectable } from '@nestjs/common';
import { CompanyProfileContentDto, UpdateCompanyProfileContentRequestDto } from '@nuanyi/shared-kernel';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { CompanyProfileContentRepository } from './company-profile-content.repository';

@Injectable()
export class EnterpriseCompanyProfileContentApplicationService {
  constructor(@Inject(EnterpriseSessionService) private readonly session: EnterpriseSessionService, @Inject(CompanyProfileContentRepository) private readonly repository: CompanyProfileContentRepository) {}
  async get(context: RequestContext): Promise<CompanyProfileContentDto> {
    const companyId = this.session.fromRequestContext(context).companyId;
    return this.toDto(companyId, await this.repository.find(companyId));
  }
  async update(context: RequestContext, input: UpdateCompanyProfileContentRequestDto): Promise<CompanyProfileContentDto> {
    const companyId = this.session.fromRequestContext(context).companyId;
    const saved = await this.repository.save(companyId, input);
    return this.toDto(companyId, saved);
  }
  private toDto(companyId: string, value: any): CompanyProfileContentDto {
    return { companyId, workSchedule: value?.workSchedule ?? null, benefitCodes: value?.benefitCodes ?? [], introduction: value?.introduction ?? null, talentDevelopment: value?.talentDevelopment ?? null, updatedAt: value?.updatedAt?.toISOString() ?? null };
  }
}
