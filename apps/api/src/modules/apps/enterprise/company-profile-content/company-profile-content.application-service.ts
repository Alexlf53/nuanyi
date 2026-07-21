import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CompanyProfileContent, Prisma } from '@prisma/client';
import { CompanyIntroductionDto, CompanyProfileContentDto, CompanyProfileContentSection, CompanyWorkScheduleDto, UpdateCompanyIntroductionRequestDto, UpdateCompanyProfileContentRequestDto, UpdateCompanyWorkScheduleRequestDto, companyBenefitDisplayMeta } from '@nuanyi/shared-kernel';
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
    const current = await this.repository.find(companyId);
    const saved = await this.repository.save(companyId, normalizeInput(input, current));
    return this.toDto(companyId, saved);
  }
  private toDto(companyId: string, value: CompanyProfileContent | null): CompanyProfileContentDto {
    return { companyId, workSchedule: toWorkSchedule(value?.workSchedule), benefitCodes: value?.benefitCodes ?? [], introduction: toIntroduction(value?.introduction), talentDevelopment: toSection(value?.talentDevelopment), updatedAt: value?.updatedAt?.toISOString() ?? null };
  }
}

type PersistedProfileContentUpdate = Omit<UpdateCompanyProfileContentRequestDto, 'workSchedule' | 'introduction'> & { workSchedule?: CompanyWorkScheduleDto | null; introduction?: CompanyIntroductionDto | null };

function normalizeInput(input: UpdateCompanyProfileContentRequestDto, current: CompanyProfileContent | null): PersistedProfileContentUpdate {
  const { workSchedule, introduction, ...rest } = input;
  return { ...rest, ...(workSchedule !== undefined ? { workSchedule: mergeWorkSchedule(toWorkSchedule(current?.workSchedule), workSchedule) } : {}), ...(introduction !== undefined ? { introduction: mergeIntroduction(toIntroduction(current?.introduction), introduction) } : {}), ...(input.talentDevelopment !== undefined ? { talentDevelopment: normalizeSection(input.talentDevelopment) } : {}), ...(input.benefitCodes !== undefined ? { benefitCodes: normalizeCodes(input.benefitCodes) } : {}) };
}
function mergeIntroduction(current: CompanyIntroductionDto | null, input: UpdateCompanyIntroductionRequestDto | null): CompanyIntroductionDto | null {
  if (input === null) return null;
  const limits = { tagline: 20, overview: 1000, history: 800, honors: 500, culture: 500 } as const;
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some((key) => !(key in limits))) throw new BadRequestException('公司介绍格式无效');
  const next: CompanyIntroductionDto = { ...(current ?? {}) };
  for (const key of Object.keys(limits) as Array<keyof CompanyIntroductionDto>) if (key in input) { const value = input[key]; if (value === null) delete next[key]; else if (typeof value === 'string' && value.length <= limits[key]) next[key] = value; else throw new BadRequestException('公司介绍内容无效'); }
  return next;
}
function mergeWorkSchedule(current: CompanyWorkScheduleDto | null, input: UpdateCompanyWorkScheduleRequestDto | null): CompanyWorkScheduleDto | null {
  if (input === null) return null;
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some((key) => !['workStartTime', 'workEndTime', 'overtimePolicy', 'restSchedule'].includes(key))) throw new BadRequestException('工作时间格式无效');
  const next: CompanyWorkScheduleDto = { ...(current ?? {}) };
  for (const key of ['workStartTime', 'workEndTime', 'overtimePolicy', 'restSchedule'] as const) if (key in input) { const value = input[key]; if (value === null) delete next[key]; else if (value !== undefined) next[key] = normalizeWorkScheduleField(key, value) as never; }
  return next;
}
function normalizeWorkScheduleField(key: keyof CompanyWorkScheduleDto, value: string): string {
  if ((key === 'workStartTime' || key === 'workEndTime') && (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value) || Number(value.slice(-2)) % 5 !== 0)) throw new BadRequestException('工作时间无效');
  if (key === 'overtimePolicy' && !['no_overtime', 'occasional_overtime', 'flexible_work'].includes(value)) throw new BadRequestException('加班情况无效');
  if (key === 'restSchedule' && !['weekends_off', 'shift_rotation'].includes(value)) throw new BadRequestException('休息时间无效');
  return value;
}
function normalizeSection(value: CompanyProfileContentSection | null): CompanyProfileContentSection | null {
  if (value === null) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.values(value).some((item) => item !== null && !['string', 'number', 'boolean'].includes(typeof item))) throw new BadRequestException('公司内容分区格式无效');
  return value;
}
function normalizeCodes(value: string[]): string[] {
  const order = new Map<string, number>(companyBenefitDisplayMeta.groups.flatMap((group) => group.items).map((item, index) => [item.code, index]));
  if (!Array.isArray(value) || value.length > companyBenefitDisplayMeta.maxSelectedItems || value.some((item) => typeof item !== 'string' || !order.has(item)) || new Set(value).size !== value.length) throw new BadRequestException('福利内容无效');
  return [...value].sort((left, right) => order.get(left)! - order.get(right)!);
}
function toSection(value: Prisma.JsonValue | null | undefined): CompanyProfileContentSection | null {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value) || typeof value !== 'object' || Object.values(value).some((item) => item !== null && !['string', 'number', 'boolean'].includes(typeof item))) throw new Error('公司内容持久化格式无效');
  return value as CompanyProfileContentSection;
}
function toWorkSchedule(value: Prisma.JsonValue | null | undefined): CompanyWorkScheduleDto | null {
  if (value === null || value === undefined) return null;
  return mergeWorkSchedule(null, value as UpdateCompanyWorkScheduleRequestDto);
}
function toIntroduction(value: Prisma.JsonValue | null | undefined): CompanyIntroductionDto | null {
  if (value === null || value === undefined) return null;
  return mergeIntroduction(null, value as UpdateCompanyIntroductionRequestDto);
}
