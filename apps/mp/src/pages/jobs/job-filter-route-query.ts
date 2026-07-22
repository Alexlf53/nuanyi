import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';

const workYearSet = new Set<string>(resumeWorkYearsOptions);
const educationSet = new Set<string>(resumeEducationOptions);

export interface JobFilterRouteQuery {
  experienceRequirement?: string;
  educationRequirement?: string;
}

function decode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

export function parseCityRouteQuery(value: unknown) {
  if (typeof value !== 'string') return '';
  return decode(value) ?? '';
}

export function parseJobFilterRouteQuery(value: unknown): JobFilterRouteQuery {
  if (typeof value !== 'string') return {};
  const decoded = decode(value);
  if (!decoded) return {};

  try {
    const parsed: unknown = JSON.parse(decoded);
    if (!parsed || typeof parsed !== 'object') return {};
    const candidate = parsed as Record<string, unknown>;
    const result: JobFilterRouteQuery = {};
    if (typeof candidate.experienceRequirement === 'string' && workYearSet.has(candidate.experienceRequirement)) {
      result.experienceRequirement = candidate.experienceRequirement;
    }
    if (typeof candidate.educationRequirement === 'string' && educationSet.has(candidate.educationRequirement)) {
      result.educationRequirement = candidate.educationRequirement;
    }
    return result;
  } catch {
    return {};
  }
}
