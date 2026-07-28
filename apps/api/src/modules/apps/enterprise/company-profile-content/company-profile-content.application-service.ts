import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CompanyProfileContent, Prisma } from '@prisma/client';
import { AddressCoordinateDto, CompanyIntroductionDto, CompanyProfileContentDto, CompanyProfileContentSection, CompanyTalentDevelopmentDto, CompanyWorkScheduleDto, CoordinateSystem, DEFAULT_COORDINATE_SYSTEM, UpdateCompanyIntroductionRequestDto, UpdateCompanyProfileContentRequestDto, UpdateCompanyTalentDevelopmentRequestDto, UpdateCompanyWorkScheduleRequestDto, companyBenefitDisplayMeta, companyTalentDevelopmentDisplayMeta } from '@nuanyi/shared-kernel';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { CompanyProfileContentRepository } from './company-profile-content.repository';
import { AddressCoordinateResolverService, createLocationGeocodingHttpException } from '../../../foundation/location/location-geocoding.provider';

@Injectable()
export class EnterpriseCompanyProfileContentApplicationService {
  constructor(
    @Inject(EnterpriseSessionService) private readonly session: EnterpriseSessionService,
    @Inject(CompanyProfileContentRepository) private readonly repository: CompanyProfileContentRepository,
    @Inject(AddressCoordinateResolverService) private readonly coordinateResolver: AddressCoordinateResolverService,
  ) {}
  async get(context: RequestContext): Promise<CompanyProfileContentDto> {
    const companyId = this.session.fromRequestContext(context).companyId;
    const result = await this.repository.findWithFallbackAddress(companyId);
    return this.toDto(companyId, result.content, result.address);
  }
  async update(context: RequestContext, input: UpdateCompanyProfileContentRequestDto): Promise<CompanyProfileContentDto> {
    try {
      const companyId = this.session.fromRequestContext(context).companyId;
      const current = await this.repository.find(companyId);
      const normalized = normalizeInput(input, current);
      const saved = await this.repository.save(
        companyId,
        await this.resolveLocationUpdate(normalized, current),
      );
      const result = await this.repository.findWithFallbackAddress(companyId);
      return this.toDto(companyId, saved, result.address);
    } catch (error) {
      createLocationGeocodingHttpException(error);
    }
  }
  private toDto(companyId: string, value: CompanyProfileContent | null, address: string | null): CompanyProfileContentDto {
    return { companyId, address, location: toLocation(value), workSchedule: toWorkSchedule(value?.workSchedule), benefitCodes: value?.benefitCodes ?? [], introduction: toIntroduction(value?.introduction), talentDevelopment: toTalentDevelopment(value?.talentDevelopment), updatedAt: value?.updatedAt?.toISOString() ?? null };
  }

  private async resolveLocationUpdate(
    input: NormalizedProfileContentUpdate,
    current: CompanyProfileContent | null,
  ): Promise<PersistedProfileContentUpdate> {
    if (input.location === undefined) {
      return input as PersistedProfileContentUpdate;
    }
    if (input.location === null) {
      return input as PersistedProfileContentUpdate;
    }
    const currentLocation = toLocation(current);
    if (currentLocation?.address === input.location.address) {
      return { ...input, location: currentLocation };
    }
    if (this.coordinateResolver.isConfigured()) {
      return {
        ...input,
        location: await this.coordinateResolver.geocode(input.location.address),
      };
    }
    if (isProvidedCoordinateInput(input.location)) {
      return {
        ...input,
        location: {
          address: input.location.address,
          longitude: input.location.longitude,
          latitude: input.location.latitude,
          coordinateSystem: normalizeCoordinateSystem(input.location.coordinateSystem),
        },
      };
    }
    return {
      ...input,
      location: await this.coordinateResolver.geocode(input.location.address),
    };
  }
}

type LocationInput = { address: string; longitude?: number; latitude?: number; coordinateSystem?: CoordinateSystem };
type NormalizedProfileContentUpdate = Omit<UpdateCompanyProfileContentRequestDto, 'address' | 'location' | 'workSchedule' | 'introduction' | 'talentDevelopment'> & { address?: string; location?: LocationInput | null; workSchedule?: CompanyWorkScheduleDto | null; introduction?: CompanyIntroductionDto | null; talentDevelopment?: CompanyTalentDevelopmentDto | null };
type PersistedProfileContentUpdate = Omit<UpdateCompanyProfileContentRequestDto, 'location' | 'workSchedule' | 'introduction' | 'talentDevelopment'> & { location?: AddressCoordinateDto | null; workSchedule?: CompanyWorkScheduleDto | null; introduction?: CompanyIntroductionDto | null; talentDevelopment?: CompanyTalentDevelopmentDto | null };

function normalizeInput(input: UpdateCompanyProfileContentRequestDto, current: CompanyProfileContent | null): NormalizedProfileContentUpdate {
  const { workSchedule, introduction, talentDevelopment, ...rest } = input;
  if (input.address !== undefined && input.location !== undefined) throw new BadRequestException('公司详细地址与坐标地址不能同时提交');
  return { ...rest, ...(input.address !== undefined ? { address: normalizeAddress(input.address) } : {}), ...(input.location !== undefined ? { location: normalizeLocation(input.location) } : {}), ...(workSchedule !== undefined ? { workSchedule: mergeWorkSchedule(toWorkSchedule(current?.workSchedule), workSchedule) } : {}), ...(introduction !== undefined ? { introduction: mergeIntroduction(toIntroduction(current?.introduction), introduction) } : {}), ...(talentDevelopment !== undefined ? { talentDevelopment: mergeTalentDevelopment(toTalentDevelopment(current?.talentDevelopment), talentDevelopment) } : {}), ...(input.benefitCodes !== undefined ? { benefitCodes: normalizeCodes(input.benefitCodes) } : {}) };
}
function normalizeAddress(value: string): string { const address = typeof value === 'string' ? value.trim() : ''; if (!address) throw new BadRequestException('公司详细地址无效'); return address; }
function mergeTalentDevelopment(current: CompanyTalentDevelopmentDto | null, input: UpdateCompanyTalentDevelopmentRequestDto | null): CompanyTalentDevelopmentDto | null {
  if (input === null) return null;
  const keys = ['promotionCodes', 'incentiveCodes', 'trainingCodes', 'moreInfo'];
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some((key) => !keys.includes(key))) throw new BadRequestException('人才发展格式无效');
  const next: CompanyTalentDevelopmentDto = { promotionCodes: current?.promotionCodes ?? [], incentiveCodes: current?.incentiveCodes ?? [], trainingCodes: current?.trainingCodes ?? [], ...(current && 'moreInfo' in current ? { moreInfo: current.moreInfo } : {}) };
  if ('promotionCodes' in input) next.promotionCodes = input.promotionCodes === null ? [] : normalizeTalentCodes('promotionCodes', input.promotionCodes ?? [] ) as CompanyTalentDevelopmentDto['promotionCodes'];
  if ('incentiveCodes' in input) next.incentiveCodes = input.incentiveCodes === null ? [] : normalizeTalentCodes('incentiveCodes', input.incentiveCodes ?? []) as CompanyTalentDevelopmentDto['incentiveCodes'];
  if ('trainingCodes' in input) next.trainingCodes = input.trainingCodes === null ? [] : normalizeTalentCodes('trainingCodes', input.trainingCodes ?? []) as CompanyTalentDevelopmentDto['trainingCodes'];
  if ('moreInfo' in input) { const value = input.moreInfo; if (value === null) delete next.moreInfo; else if (typeof value === 'string' && value.length <= 500) next.moreInfo = value; else throw new BadRequestException('人才发展更多信息无效'); }
  return next;
}
function normalizeTalentCodes(field: 'promotionCodes' | 'incentiveCodes' | 'trainingCodes', value: string[]): string[] {
  const order = new Map<string, number>(companyTalentDevelopmentDisplayMeta.groups.find((item) => item.field === field)!.items.map((item, index) => [item.code, index]));
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !order.has(item)) || new Set(value).size !== value.length) throw new BadRequestException('人才发展标签无效');
  return [...value].sort((left, right) => order.get(left)! - order.get(right)!);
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
function normalizeLocation(value: AddressCoordinateDto | null): LocationInput | null {
  if (value === null) return null;
  const address = typeof value?.address === 'string' ? value.address.trim() : '';
  if (!address) throw new BadRequestException('公司详细地址无效');
  return {
    address,
    ...(typeof value.longitude === 'number' && !Number.isNaN(value.longitude) ? { longitude: value.longitude } : {}),
    ...(typeof value.latitude === 'number' && !Number.isNaN(value.latitude) ? { latitude: value.latitude } : {}),
    ...(value.coordinateSystem !== undefined ? { coordinateSystem: normalizeCoordinateSystem(value.coordinateSystem) } : {}),
  };
}
function toWorkSchedule(value: Prisma.JsonValue | null | undefined): CompanyWorkScheduleDto | null {
  if (value === null || value === undefined) return null;
  return mergeWorkSchedule(null, value as UpdateCompanyWorkScheduleRequestDto);
}
function toIntroduction(value: Prisma.JsonValue | null | undefined): CompanyIntroductionDto | null {
  if (value === null || value === undefined) return null;
  return mergeIntroduction(null, value as UpdateCompanyIntroductionRequestDto);
}
function toTalentDevelopment(value: Prisma.JsonValue | null | undefined): CompanyTalentDevelopmentDto | null {
  if (value === null || value === undefined) return null;
  return mergeTalentDevelopment(null, value as UpdateCompanyTalentDevelopmentRequestDto);
}
function toLocation(value: CompanyProfileContent | null): AddressCoordinateDto | null {
  if (!value?.address || value.longitude === null || value.latitude === null || !value.coordinateSystem) {
    return null;
  }
  return {
    address: value.address,
    longitude: decimalToNumber(value.longitude),
    latitude: decimalToNumber(value.latitude),
    coordinateSystem: normalizeCoordinateSystem(value.coordinateSystem),
  };
}
function normalizeCoordinateSystem(value: string | undefined): CoordinateSystem {
  if (value === undefined || value === DEFAULT_COORDINATE_SYSTEM) return DEFAULT_COORDINATE_SYSTEM;
  throw new BadRequestException('坐标系统无效');
}

function isProvidedCoordinateInput(value: LocationInput): value is AddressCoordinateDto {
  return typeof value.longitude === 'number' && !Number.isNaN(value.longitude) && typeof value.latitude === 'number' && !Number.isNaN(value.latitude);
}

function decimalToNumber(value: { toString(): string } | number): number {
  return typeof value === 'number' ? value : Number(value.toString());
}
