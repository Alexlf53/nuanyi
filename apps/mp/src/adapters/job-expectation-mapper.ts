import type { JobExpectation } from '@/types/models';
import type { MiniappJobExpectationDto, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
import type { JobExpectationFormValues } from './job-expectation-store';

export const MAX_EXPECTATIONS = 3;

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

export function toDto(input: JobExpectationFormValues): MiniappJobExpectationWriteDto {
  return {
    title: input.jobTitle.trim(),
    cities: [input.workCity.trim(), ...input.interestedCities.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)],
    salaryExpectation: input.salaryRange.trim(),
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
