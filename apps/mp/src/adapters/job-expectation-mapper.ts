import type { JobExpectation } from '@/types/models';
import type { MiniappJobExpectationDto, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
import type { JobExpectationFormValues } from './job-expectation-store';

export const MAX_EXPECTATIONS = 3;
export const jobExpectationSalaryOptions = Array.from({ length: 50 }, (_, index) => `${index + 1}k`);

export interface JobExpectationSalaryRange {
  salaryMin: string;
  salaryMax: string;
}

export interface StoredJobExpectation extends JobExpectation {
  otherCities: string[];
  createdAt: string;
}

export function normalizeStoredExpectations(value: unknown): StoredJobExpectation[] {
  if (!Array.isArray(value) || value.length === 0) {
    return [];
  }

  const normalized = value
    .map((item, index) => {
      if (!item || typeof item !== 'object') {
        return undefined;
      }

      const candidate = item as Partial<StoredJobExpectation>;
      if (!candidate.title || !candidate.workCity || !candidate.salaryRange || !candidate.createdAt) {
        return undefined;
      }

      return {
        id: candidate.id || `exp-${index + 1}`,
        title: candidate.title,
        workCity: candidate.workCity,
        salaryRange: candidate.salaryRange,
        industry: candidate.industry || '不限',
        isCurrent: Boolean(candidate.isCurrent),
        otherCities: Array.isArray(candidate.otherCities) ? candidate.otherCities.filter(Boolean) : [],
        createdAt: candidate.createdAt,
      } satisfies StoredJobExpectation;
    })
    .filter((item): item is StoredJobExpectation => Boolean(item))
    .slice(0, MAX_EXPECTATIONS);

  return normalized;
}

export function toStoredExpectation(dto: MiniappJobExpectationDto): StoredJobExpectation {
  return {
    id: dto.expectationId,
    title: dto.title,
    workCity: dto.cities[0] ?? '',
    salaryRange: dto.salaryExpectation ?? '面议',
    industry: dto.industries?.[0] ?? '不限',
    isCurrent: dto.isCurrent,
    otherCities: dto.cities.slice(1),
    createdAt: dto.createdAt,
  };
}

export function sortStoredExpectations(items: StoredJobExpectation[]) {
  return [...items].sort((left, right) => left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id));
}

export function parseJobExpectationSalaryRange(value: string | undefined): JobExpectationSalaryRange {
  const [min, max] = value?.trim().split('-') ?? [];
  const salaryMin = normalizeSalaryOption(min);
  const salaryMax = normalizeSalaryOption(max);

  return salaryMin && salaryMax && salaryAmount(salaryMin) < salaryAmount(salaryMax)
    ? { salaryMin, salaryMax }
    : { salaryMin: '', salaryMax: '' };
}

export function formatJobExpectationSalaryRange(input: JobExpectationSalaryRange): string {
  const salaryMin = normalizeSalaryOption(input.salaryMin);
  const salaryMax = normalizeSalaryOption(input.salaryMax);

  if (!salaryMin || !salaryMax) {
    throw new Error('请选择最低薪资和最高薪资');
  }
  if (salaryAmount(salaryMin) >= salaryAmount(salaryMax)) {
    throw new Error('最高薪资需大于最低薪资');
  }

  return `${salaryMin}-${salaryMax}`;
}

export function toDto(input: JobExpectationFormValues): MiniappJobExpectationWriteDto {
  return {
    title: input.jobTitle.trim(),
    cities: [input.workCity.trim()],
    salaryExpectation: formatJobExpectationSalaryRange(input),
    industries: input.industry.trim() ? [input.industry.trim()] : []
  };
}

export function storedToDto(input: StoredJobExpectation): MiniappJobExpectationWriteDto {
  return {
    title: input.title,
    cities: [input.workCity, ...input.otherCities],
    salaryExpectation: input.salaryRange,
    industries: input.industry ? [input.industry] : []
  };
}

function normalizeSalaryOption(value: string | undefined): string {
  const normalized = value?.trim().toLowerCase() ?? '';
  const matched = normalized.match(/^(\d+)(k)?$/);
  if (!matched) return '';

  const amount = Number(matched[1]);
  const inThousands = matched[2] ? amount : amount / 1000;
  if (!Number.isInteger(inThousands) || inThousands < 1 || inThousands > jobExpectationSalaryOptions.length) {
    return '';
  }

  return `${inThousands}k`;
}

function salaryAmount(value: string): number {
  return Number.parseInt(value, 10);
}
