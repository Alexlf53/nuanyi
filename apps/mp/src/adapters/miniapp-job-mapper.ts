import type { PublicJobRecommendationReasonDto } from '@nuanyi/shared-kernel';
import type { JobSummary } from '../types/models';

export interface MiniappApiResponse<T> {
  success?: boolean;
  data?: T;
  traceId?: string;
}

export interface MiniappPageResponse<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface MiniappJobSalaryDto {
  type?: string | null;
  text?: string | null;
  min?: number | null;
  max?: number | null;
  unit?: string | null;
}

export interface MiniappJobCompanyDto {
  id?: string | null;
  name?: string | null;
  logoUrl?: string | null;
  logo?: string | null;
  scaleText?: string | null;
  industryText?: string | null;
  certified?: boolean | null;
}

export interface MiniappJobDto {
  id?: string;
  jobId?: string;
  publicationState?: string;
  status?: string;
  title?: string;
  standardJobName?: string | null;
  salary?: MiniappJobSalaryDto | string | null;
  salaryText?: string | null;
  salaryMode?: string | null;
  salaryType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  minSalary?: number | null;
  maxSalary?: number | null;
  salaryUnit?: string | null;
  salaryMonths?: number | null;
  company?: MiniappJobCompanyDto | null;
  companyId?: string | null;
  companyName?: string | null;
  companyLogoUrl?: string | null;
  logoUrl?: string | null;
  companyScale?: string | null;
  companyScaleText?: string | null;
  companyIndustry?: string | null;
  industryText?: string | null;
  companyCertified?: boolean | null;
  companyDescription?: string | null;
  companyIntro?: string | null;
  companyIntroduction?: string | null;
  businessDescription?: string | null;
  province?: string | null;
  city?: string | null;
  district?: string | null;
  workDistrict?: string | null;
  address?: string | null;
  workAddress?: string | null;
  distanceText?: string | null;
  experienceRequirement?: string | null;
  educationRequirement?: string | null;
  tags?: string[] | null;
  accessibilityTags?: string[] | null;
  welfareTags?: string[] | null;
  benefits?: string[] | null;
  description?: string | null;
  detail?: string | null;
  headcount?: number | null;
  workTime?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  recommendationReasons?: PublicJobRecommendationReasonDto[] | null;
}

export type MiniappJobListResponse =
  | MiniappApiResponse<MiniappPageResponse<MiniappJobDto>>
  | MiniappPageResponse<MiniappJobDto>;

export type MiniappJobDetailResponse =
  | MiniappApiResponse<MiniappJobDto>
  | {
      data?: MiniappJobDto;
    }
  | MiniappJobDto;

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

function unwrapJobDetailResponse(response: MiniappJobDetailResponse | MiniappJobDto): MiniappJobDto | undefined {
  if ('success' in response && response.success === false) {
    return undefined;
  }

  if ('data' in response && response.data && !Array.isArray(response.data)) {
    return response.data;
  }

  return response as MiniappJobDto;
}

function firstText(...values: Array<string | null | undefined>) {
  return values.find((value) => typeof value === 'string' && value.trim().length > 0)?.trim();
}

function removeLeadingAdministrativeAreas(address: string, areas: Array<string | null | undefined>) {
  return areas.reduce<string>((detail, area) => {
    const normalizedArea = area?.trim();
    return normalizedArea && detail.startsWith(normalizedArea)
      ? detail.slice(normalizedArea.length).trim()
      : detail;
  }, address);
}

function normalizeTexts(values?: string[] | null) {
  return Array.isArray(values) ? values.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : [];
}

function normalizeRecommendationReasons(values?: PublicJobRecommendationReasonDto[] | null) {
  return (values ?? [])
    .filter((item) => item.label.trim().length > 0)
    .slice(0, 2)
    .map((item) => item.label.trim());
}

function formatSalary(job: MiniappJobDto) {
  if (job.salaryText) {
    return job.salaryText;
  }

  if (typeof job.salary === 'string' && job.salary.trim()) {
    return job.salary.trim();
  }

  const salary = typeof job.salary === 'object' && job.salary ? job.salary : undefined;
  if (salary?.text) {
    return salary.text;
  }

  const salaryType = firstText(job.salaryMode, salary?.type, job.salaryType)?.toLowerCase();
  if (salaryType === 'negotiable' || salaryType === '面议') {
    return '面议';
  }

  const min = salary?.min ?? job.salaryMin ?? job.minSalary;
  const max = salary?.max ?? job.salaryMax ?? job.maxSalary;
  const unit = firstText(salary?.unit, job.salaryUnit) ?? 'K';

  if (typeof min === 'number' && typeof max === 'number') {
    return `${min}-${max}${unit}`;
  }

  if (typeof min === 'number') {
    return `${min}${unit}起`;
  }

  if (typeof max === 'number') {
    return `${max}${unit}以内`;
  }

  return '面议';
}

function formatPublishedAt(value?: string | null) {
  if (!value) {
    return '发布时间待同步';
  }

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

function formatHeadcount(value?: number | null) {
  return typeof value === 'number' && value > 0 ? `${value} 人` : '招聘人数待同步';
}

function isPublished(dto: MiniappJobDto) {
  const state = firstText(dto.publicationState, dto.status);
  return !state || state.toLowerCase() === 'published' || state === '已发布';
}

function extractPage(response: MiniappJobListResponse): MiniappPageResponse<MiniappJobDto> {
  if ('success' in response && response.success === false) {
    throw new Error('职位分页响应格式无效');
  }

  const payload = ('data' in response ? response.data : response) as MiniappPageResponse<MiniappJobDto> | undefined;

  if (!payload
    || !Array.isArray(payload.items)
    || !Number.isInteger(payload.pagination?.page)
    || !Number.isInteger(payload.pagination.pageSize)
    || !Number.isInteger(payload.pagination.totalItems)
    || !Number.isInteger(payload.pagination.totalPages)) {
    throw new Error('职位分页响应格式无效');
  }

  return payload;
}

export function mapMiniappJob(dto: MiniappJobDto): JobSummary {
  const accessibilityTags = normalizeTexts(dto.accessibilityTags);
  const welfareTags = normalizeTexts(dto.welfareTags ?? dto.benefits);
  const company = dto.company;
  const district = firstText(dto.workDistrict, dto.district, dto.city) ?? '地区待同步';
  const address = firstText(dto.workAddress, dto.address) ?? '详细地址待同步';
  const addressDetail = removeLeadingAdministrativeAreas(address, [dto.province, dto.city, dto.district, dto.workDistrict]) || address;
  const publishedAt = firstText(dto.publishedAt, dto.updatedAt) ?? '';

  const title = firstText(dto.title) ?? '职位名称待同步';
  const standardJobName = firstText(dto.standardJobName);

  return {
    id: firstText(dto.id, dto.jobId) ?? 'job-id-pending',
    publicationState: firstText(dto.publicationState, dto.status) ?? 'published',
    title,
    standardJobName: standardJobName && standardJobName !== title ? standardJobName : undefined,
    salaryRange: formatSalary(dto),
    salaryMonths: typeof dto.salaryMonths === 'number' && dto.salaryMonths > 0 ? dto.salaryMonths : undefined,
    companyName: firstText(dto.companyName, company?.name) ?? '企业名称待同步',
    companyId: firstText(dto.companyId, company?.id) ?? 'company-id-pending',
    companyLogoUrl: firstText(dto.companyLogoUrl, dto.logoUrl, company?.logoUrl, company?.logo),
    companyScale: firstText(dto.companyScale, dto.companyScaleText, company?.scaleText) ?? '规模待同步',
    companyIndustry: firstText(dto.companyIndustry, dto.industryText, company?.industryText) ?? '行业待同步',
    companyCertified: dto.companyCertified ?? company?.certified ?? false,
    companyDescription: firstText(dto.companyDescription, dto.companyIntro, dto.companyIntroduction, dto.businessDescription) ?? '企业说明待同步',
    recommendationReasons: normalizeRecommendationReasons(dto.recommendationReasons),
    tags: normalizeTexts(dto.tags).concat(accessibilityTags, welfareTags).slice(0, 3),
    accessibilityTags,
    workDistrict: district,
    workAddress: address,
    workAddressDetail: addressDetail,
    distanceText: firstText(dto.distanceText) ?? '距离待同步',
    experienceRequirement: firstText(dto.experienceRequirement) ?? '经验不限',
    educationRequirement: firstText(dto.educationRequirement) ?? '学历不限',
    detail: firstText(dto.detail, dto.description) ?? '职位详情待同步',
    headcount: typeof dto.headcount === 'number' ? dto.headcount : 0,
    headcountText: formatHeadcount(dto.headcount),
    workTime: firstText(dto.workTime) ?? '工作时间待同步',
    benefits: welfareTags,
    statusText: '已上架，可投递',
    statusDescription: '职位状态以企业发布和平台审核结果为准。',
    publishedAt,
    publishedAtText: formatPublishedAt(publishedAt)
  };
}

export function mapMiniappJobListResponse(response: MiniappJobListResponse) {
  return extractPage(response).items.filter(isPublished).map(mapMiniappJob);
}

export function mapMiniappJobListPageResponse(response: MiniappJobListResponse): MiniappJobListPageViewModel {
  const page = extractPage(response);

  return {
    items: page.items.filter(isPublished).map(mapMiniappJob),
    pagination: {
      ...page.pagination,
      hasMore: page.pagination.page < page.pagination.totalPages,
    },
  };
}

export function mapMiniappJobDetailResponse(response: MiniappJobDetailResponse | MiniappJobDto) {
  const dto = unwrapJobDetailResponse(response);

  return dto && isPublished(dto) ? mapMiniappJob(dto) : undefined;
}
