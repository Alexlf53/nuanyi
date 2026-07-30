import type { MiniappJobExpectationDto, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
import type { JobExpectationFormValues } from './job-expectation-store';

export const MAX_EXPECTATIONS = 3;

export interface StoredJobExpectation {
  id: string;
  title: string;
  workCity: string;
  salaryRange: string;
  standardJobCode: string;
  jobCatalogPath?: [string, string, string];
  location: JobExpectationLocation;
  salaryMin: number;
  salaryMax: number;
  industry: string;
  isCurrent: boolean;
  createdAt: string;
}

export interface JobExpectationLocation {
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
}

export function formatExpectationCity(location: JobExpectationLocation) {
  if (location.cityName === '市辖区') {
    return location.provinceName;
  }

  return `${location.provinceName}·${location.cityName}`;
}

export function formatExpectationSalary(salaryMin: number, salaryMax: number) {
  return `${salaryMin}-${salaryMax}元`;
}

export function normalizeStoredExpectations(value: unknown): StoredJobExpectation[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is StoredJobExpectation => Boolean(item && typeof item === 'object'))
    .filter((item) => Boolean(
      item.id
      && item.standardJobCode
      && item.title
      && item.location?.provinceCode
      && item.location?.cityCode
      && item.salaryMin < item.salaryMax
      && item.createdAt,
    ))
    .slice(0, MAX_EXPECTATIONS);
}

export function toStoredExpectation(dto: MiniappJobExpectationDto): StoredJobExpectation {
  return {
    id: dto.expectationId,
    title: dto.jobCatalogLeafName,
    workCity: formatExpectationCity({
      provinceCode: dto.provinceCode,
      provinceName: dto.provinceName,
      cityCode: dto.cityCode,
      cityName: dto.cityName,
    }),
    salaryRange: formatExpectationSalary(dto.salaryMin, dto.salaryMax),
    standardJobCode: dto.jobCatalogLeafId,
    jobCatalogPath: dto.jobCatalogPath,
    location: {
      provinceCode: dto.provinceCode,
      provinceName: dto.provinceName,
      cityCode: dto.cityCode,
      cityName: dto.cityName,
    },
    salaryMin: dto.salaryMin,
    salaryMax: dto.salaryMax,
    industry: dto.industries?.[0] ?? '不限',
    isCurrent: dto.isCurrent,
    createdAt: dto.createdAt,
  };
}

export function sortStoredExpectations(items: StoredJobExpectation[]) {
  return [...items].sort((left, right) => left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id));
}

export function toDto(input: JobExpectationFormValues): MiniappJobExpectationWriteDto {
  return {
    provinceCode: input.location.provinceCode,
    provinceName: input.location.provinceName,
    cityCode: input.location.cityCode,
    cityName: input.location.cityName,
    jobCatalogLeafId: input.standardJobCode,
    salaryMin: input.salaryMin,
    salaryMax: input.salaryMax,
    industries: input.industry ? [input.industry] : [],
  };
}
