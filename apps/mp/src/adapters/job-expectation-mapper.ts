import type { JobExpectation } from '@/types/models';
import type { ResumeJobExpectationDto } from '@nuanyi/shared-kernel';
import type { JobExpectationFormValues } from './job-expectation-store';

export const MAX_EXPECTATIONS = 3;

export interface StoredJobExpectation extends JobExpectation {
  otherCities: string[];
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
      if (!candidate.title || !candidate.workCity || !candidate.salaryRange) {
        return undefined;
      }

      return {
        id: candidate.id || `exp-${index + 1}`,
        title: candidate.title,
        workCity: candidate.workCity,
        salaryRange: candidate.salaryRange,
        industry: candidate.industry || '不限',
        isCurrent: Boolean(candidate.isCurrent),
        otherCities: Array.isArray(candidate.otherCities) ? candidate.otherCities.filter(Boolean) : []
      } satisfies StoredJobExpectation;
    })
    .filter((item): item is StoredJobExpectation => Boolean(item))
    .slice(0, MAX_EXPECTATIONS);

  const currentIndex = normalized.findIndex((item) => item.isCurrent);
  return normalized.map((item, index) => ({ ...item, isCurrent: currentIndex >= 0 ? currentIndex === index : index === 0 }));
}

export function toStoredExpectation(dto: ResumeJobExpectationDto, index: number, currentId?: string): StoredJobExpectation {
  return {
    id: dto.expectationId || `exp-${index + 1}`,
    title: dto.title,
    workCity: dto.cities[0] ?? '',
    salaryRange: dto.salaryExpectation ?? '面议',
    industry: dto.industries?.[0] ?? '不限',
    isCurrent: currentId ? dto.expectationId === currentId : index === 0,
    otherCities: dto.cities.slice(1)
  };
}

export function toDto(input: JobExpectationFormValues, expectationId: string): ResumeJobExpectationDto {
  return {
    expectationId,
    title: input.jobTitle.trim(),
    cities: [input.workCity.trim(), ...input.interestedCities.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)],
    salaryExpectation: input.salaryRange.trim(),
    industries: input.industry.trim() ? [input.industry.trim()] : []
  };
}

export function storedToDto(input: StoredJobExpectation): ResumeJobExpectationDto {
  return {
    expectationId: input.id,
    title: input.title,
    cities: [input.workCity, ...input.otherCities],
    salaryExpectation: input.salaryRange,
    industries: input.industry ? [input.industry] : []
  };
}
