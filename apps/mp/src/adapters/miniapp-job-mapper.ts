import type {
  JobCatalogRelevanceLevel,
  MiniappJobPostingDto,
  PageResponseDto,
  PublicJobRecommendationReasonDto,
} from '@nuanyi/shared-kernel';
import type { JobSummary } from '../types/models';
import { buildMpRequestURL } from './mp-request';

export type MiniappJobDto = MiniappJobPostingDto;
export type MiniappJobPageDto = PageResponseDto<MiniappJobDto>;

export interface MiniappJobListPaginationViewModel {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasMore: boolean;
}

export interface MiniappJobListPageViewModel {
  items: JobSummary[];
  pagination: MiniappJobListPaginationViewModel;
}

function removeLeadingAdministrativeAreas(address: string, areas: string[]) {
  return areas.reduce<string>((detail, area) => {
    const normalizedArea = area?.trim();
    return normalizedArea && detail.startsWith(normalizedArea)
      ? detail.slice(normalizedArea.length).trim()
      : detail;
  }, address);
}

function composeFullWorkAddress(address: string, areas: string[]) {
  const normalizedAreas = areas.map((area) => area.trim());
  const matchedAreaIndex = normalizedAreas.findIndex((area) => address.startsWith(area));

  return matchedAreaIndex === -1
    ? `${normalizedAreas.join('')}${address}`
    : `${normalizedAreas.slice(0, matchedAreaIndex).join('')}${address}`;
}

function normalizeRecommendationReasons(values?: PublicJobRecommendationReasonDto[]) {
  return values?.map((item) => item.label) ?? [];
}

function formatSalaryAmount(value: number) {
  if (value <= 10000) {
    return `${Math.round(value)}元`;
  }

  return `${Number((value / 10000).toFixed(2))}万元`;
}

function formatSalaryRange(min: number, max: number) {
  if (max <= 10000) {
    return `${Math.round(min)}-${Math.round(max)}元`;
  }

  if (min > 10000) {
    return `${Number((min / 10000).toFixed(2))}-${Number((max / 10000).toFixed(2))}万元`;
  }

  return `${formatSalaryAmount(min)}-${formatSalaryAmount(max)}`;
}

function appendSalaryMonths(value: string, salaryMonths?: number | null) {
  return typeof salaryMonths === 'number' && salaryMonths > 12
    ? `${value}/${salaryMonths}薪`
    : value;
}

function formatSalary(job: MiniappJobDto) {
  if (job.salaryMode === 'negotiable') {
    return appendSalaryMonths('面议', job.salaryMonths);
  }

  const min = job.salaryRange?.min ?? job.salaryMin;
  const max = job.salaryRange?.max ?? job.salaryMax;

  if (typeof min === 'number' && typeof max === 'number') {
    return appendSalaryMonths(formatSalaryRange(min, max), job.salaryMonths);
  }

  if (typeof min === 'number') {
    return appendSalaryMonths(`${formatSalaryAmount(min)}起`, job.salaryMonths);
  }

  if (typeof max === 'number') {
    return appendSalaryMonths(`${formatSalaryAmount(max)}以内`, job.salaryMonths);
  }

  throw new Error(`职位 ${job.jobId} 缺少薪资范围`);
}

function formatPublishedAt(value: string) {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return '发布时间待同步';
  }

  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day} 发布`;
}

function formatHeadcount(value: number) {
  return `${value} 人`;
}

export function mapMiniappJob(dto: MiniappJobDto): JobSummary {
  const accessibilityTags = dto.accessibilityTags;
  const welfareTags = dto.benefits;
  const companyLogoUrl = dto.logoThumbnail256Url ?? dto.logoThumbnail128Url ?? dto.logoReadUrl ?? dto.companyLogoUrl;
  const city = dto.city;
  const district = dto.district ?? '';
  const address = dto.address;
  const workAddress = composeFullWorkAddress(address, [dto.province, dto.city, ...(dto.district ? [dto.district] : [])]);
  const addressDetail = removeLeadingAdministrativeAreas(address, [dto.province, dto.city, ...(dto.district ? [dto.district] : [])]) || address;
  const publishedAt = dto.publishedAt;
  const standardJobName = dto.standardJobName;

  return {
    id: dto.jobId,
    publicationState: dto.status,
    title: dto.title,
    standardJobName: standardJobName && standardJobName !== dto.title ? standardJobName : undefined,
    salaryRange: formatSalary(dto),
    salaryMonths: dto.salaryMonths ?? undefined,
    companyName: dto.companyName,
    companyId: dto.companyId,
    companyLogoUrl: companyLogoUrl ? buildMpRequestURL(companyLogoUrl) : undefined,
    companyScale: dto.companyScale ?? '',
    companyIndustry: dto.companyIndustry ?? '',
    companyCertified: dto.companyCertified,
    companyDescription: dto.companyDescription ?? '',
    recommendationRelevance: dto.recommendationRelevance,
    recommendationReasons: normalizeRecommendationReasons(dto.recommendationReasons),
    tags: dto.tags.concat(accessibilityTags, welfareTags).slice(0, 3),
    accessibilityTags,
    workCity: city,
    workDistrict: district,
    workAddress,
    workAddressDetail: addressDetail,
    distanceText: dto.distanceText ?? '',
    experienceRequirement: dto.experienceRequirement,
    educationRequirement: dto.educationRequirement,
    detail: dto.description,
    headcount: dto.headcount,
    headcountText: formatHeadcount(dto.headcount),
    workTime: dto.workTime ?? '',
    benefits: welfareTags,
    statusText: '已上架，可投递',
    statusDescription: '职位状态以企业发布和平台审核结果为准。',
    publishedAt,
    publishedAtText: formatPublishedAt(publishedAt)
  };
}

export function mapMiniappJobListResponse(page: MiniappJobPageDto) {
  return page.items.map(mapMiniappJob);
}

export function mapMiniappJobListPageResponse(page: MiniappJobPageDto): MiniappJobListPageViewModel {

  return {
    items: page.items.map(mapMiniappJob),
    pagination: {
      ...page.pagination,
      hasMore: page.pagination.page < page.pagination.totalPages,
    },
  };
}

export function mapMiniappJobDetailResponse(dto: MiniappJobDto) {
  return mapMiniappJob(dto);
}
