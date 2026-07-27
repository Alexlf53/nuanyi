import {
  companyBenefitDisplayMeta,
  companyOvertimePolicyOptions,
  companyRestScheduleOptions,
  companyTalentDevelopmentDisplayMeta,
  type CompanyIntroductionDto,
  type CompanyTalentDevelopmentDto,
  type CompanyWorkScheduleDto,
  type PublicCompanyDetailContentDto,
} from '@nuanyi/shared-kernel';
import { buildMpRequestURL } from './mp-request';
import { fetchMiniappCompanyDetail } from './miniapp-company-detail-api';

export interface CompanyDetailViewModel {
  companyId: string;
  addressDetail: string;
  workSchedule: string[];
  benefits: string[];
  introduction: string[];
  talentDevelopment: string[];
  albumItems: Array<{ albumItemId: string; imageUrl: string; sortOrder: number }>;
  staticMap:
    | { status: 'ready'; imageUrl: string; width: number; height: number; mimeType: 'image/png' }
    | { status: 'unavailable'; reason: 'COMPANY_LOCATION_MISSING' };
}

export async function loadCompanyDetail(companyId: string): Promise<CompanyDetailViewModel> {
  return mapCompanyDetail(await fetchMiniappCompanyDetail(companyId));
}

export function mergeJobEmployeeBenefits(jobBenefits: readonly string[], companyDetail?: Pick<CompanyDetailViewModel, 'benefits' | 'talentDevelopment'>): string[] {
  const companyBenefits = companyDetail
    ? [...companyDetail.benefits, ...companyDetail.talentDevelopment]
    : [];

  return [...new Set([...jobBenefits, ...companyBenefits].map((value) => value.trim()).filter((value) => value.length > 0))];
}

export function mapCompanyDetail(dto: PublicCompanyDetailContentDto): CompanyDetailViewModel {
  return {
    companyId: dto.companyId,
    addressDetail: mapAddressDetail(dto.address),
    workSchedule: mapWorkSchedule(dto.workSchedule),
    benefits: dto.benefitCodes.map((code) => findCodeLabel(companyBenefitDisplayMeta.groups.flatMap((group) => group.items), code)),
    introduction: mapIntroduction(dto.introduction),
    talentDevelopment: mapTalentDevelopment(dto.talentDevelopment),
    albumItems: dto.albumItems
      .slice()
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .map((item) => ({ albumItemId: item.albumItemId, imageUrl: buildMpRequestURL(item.readUrl), sortOrder: item.sortOrder })),
    staticMap: dto.staticMap.status === 'ready'
      ? {
          status: 'ready',
          imageUrl: buildMpRequestURL(dto.staticMap.readUrl),
          width: dto.staticMap.width,
          height: dto.staticMap.height,
          mimeType: dto.staticMap.mimeType,
        }
      : dto.staticMap,
  };
}

export function mapAddressDetail(address: string | null): string {
  return (address ?? '').trim().replace(/^(?:[^省市区县]{2,8}(?:省|自治区|特别行政区)|[^省市区县]{2,8}市|[^省市区县]{2,8}区|[^省市区县]{2,8}县){1,3}/, '').trim();
}

function mapWorkSchedule(schedule: CompanyWorkScheduleDto | null): string[] {
  if (!schedule) return [];
  const values: string[] = [];
  if (schedule.workStartTime && schedule.workEndTime) values.push(`${schedule.workStartTime}-${schedule.workEndTime}`);
  if (schedule.overtimePolicy) values.push(findValueLabel(companyOvertimePolicyOptions, schedule.overtimePolicy));
  if (schedule.restSchedule) values.push(findValueLabel(companyRestScheduleOptions, schedule.restSchedule));
  return values;
}

function mapIntroduction(introduction: CompanyIntroductionDto | null): string[] {
  if (!introduction) return [];
  return [
    ['企业概览', introduction.overview],
    ['发展历程', introduction.history],
    ['企业文化', introduction.culture],
    ['荣誉资质', introduction.honors],
    ['一句话介绍', introduction.tagline],
  ].filter((item): item is [string, string] => Boolean(item[1]?.trim())).map(([label, value]) => `${label}：${value.trim()}`);
}

function mapTalentDevelopment(talent: CompanyTalentDevelopmentDto | null): string[] {
  if (!talent) return [];
  const values = companyTalentDevelopmentDisplayMeta.groups.flatMap((group) => {
    const selected = talent[group.field];
    return selected.map((code) => findCodeLabel(group.items, code));
  });
  if (talent.moreInfo?.trim()) values.push(talent.moreInfo.trim());
  return values;
}

function findCodeLabel(items: readonly { code: string; label: string }[], code: string): string {
  return items.find((item) => item.code === code)?.label ?? code;
}

function findValueLabel(items: readonly { value: string; label: string }[], value: string): string {
  return items.find((item) => item.value === value)?.label ?? value;
}
