import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CompanyProfileContent, Prisma } from '@prisma/client';
import { CompanyProfileContentDto, CompanyProfileContentSection, UpdateCompanyProfileContentRequestDto } from '@nuanyi/shared-kernel';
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
    const saved = await this.repository.save(companyId, normalizeInput(input));
    return this.toDto(companyId, saved);
  }
  private toDto(companyId: string, value: CompanyProfileContent | null): CompanyProfileContentDto {
    return { companyId, workSchedule: toSection(value?.workSchedule), benefitCodes: value?.benefitCodes ?? [], introduction: toSection(value?.introduction), talentDevelopment: toSection(value?.talentDevelopment), updatedAt: value?.updatedAt?.toISOString() ?? null };
  }
}

function normalizeInput(input: UpdateCompanyProfileContentRequestDto): UpdateCompanyProfileContentRequestDto {
  return { ...input, ...(input.workSchedule !== undefined ? { workSchedule: normalizeSection(input.workSchedule) } : {}), ...(input.introduction !== undefined ? { introduction: normalizeSection(input.introduction) } : {}), ...(input.talentDevelopment !== undefined ? { talentDevelopment: normalizeSection(input.talentDevelopment) } : {}), ...(input.benefitCodes !== undefined ? { benefitCodes: normalizeCodes(input.benefitCodes) } : {}) };
}
function normalizeSection(value: CompanyProfileContentSection | null): CompanyProfileContentSection | null {
  if (value === null) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.values(value).some((item) => item !== null && !['string', 'number', 'boolean'].includes(typeof item))) throw new BadRequestException('公司内容分区格式无效');
  return value;
}
function normalizeCodes(value: string[]): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) throw new BadRequestException('福利内容格式无效');
  return value.map((item) => item.trim());
}
function toSection(value: Prisma.JsonValue | null | undefined): CompanyProfileContentSection | null {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value) || typeof value !== 'object' || Object.values(value).some((item) => item !== null && !['string', 'number', 'boolean'].includes(typeof item))) throw new Error('公司内容持久化格式无效');
  return value as CompanyProfileContentSection;
}
