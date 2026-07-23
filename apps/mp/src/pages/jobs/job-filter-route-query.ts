import {
  companySizeOptions,
  publicJobCompanyNatureOptions,
  publicJobDisabilityLevelOptions,
  publicJobSalaryRangeOptions,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';

const workYearSet = new Set<string>(resumeWorkYearsOptions);
const educationSet = new Set<string>(resumeEducationOptions);
const salarySet = new Set<string>(publicJobSalaryRangeOptions);
const companyNatureSet = new Set<string>(publicJobCompanyNatureOptions);
const companySizeSet = new Set<string>(companySizeOptions);
const disabilityLevelSet = new Set<string>(publicJobDisabilityLevelOptions);
const disabilityTypeSet = new Set<string>(['视力残疾', '听力残疾', '言语残疾', '肢体残疾', '智力残疾', '精神残疾', '多重残疾']);

export interface JobFilterRouteQuery {
  experienceRequirement?: string;
  educationRequirement?: string;
  salaryRange?: string;
  companyNature?: string;
  companySize?: string;
  disabilityType?: string;
  disabilityLevel?: string;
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
    if (typeof candidate.salaryRange === 'string' && salarySet.has(candidate.salaryRange)) result.salaryRange = candidate.salaryRange;
    if (typeof candidate.companyNature === 'string' && companyNatureSet.has(candidate.companyNature)) result.companyNature = candidate.companyNature;
    if (typeof candidate.companySize === 'string' && companySizeSet.has(candidate.companySize)) result.companySize = candidate.companySize;
    if (typeof candidate.disabilityType === 'string' && disabilityTypeSet.has(candidate.disabilityType)) result.disabilityType = candidate.disabilityType;
    if (typeof candidate.disabilityLevel === 'string' && disabilityLevelSet.has(candidate.disabilityLevel)) result.disabilityLevel = candidate.disabilityLevel;
    return result;
  } catch {
    return {};
  }
}
