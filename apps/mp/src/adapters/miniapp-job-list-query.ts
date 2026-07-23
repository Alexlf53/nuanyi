export interface MiniappJobListQuery {
  page?: number;
  pageSize?: number;
  sort?: 'latest' | 'nearby' | 'recommended';
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  salaryRange?: string;
  companyNature?: string;
  companySize?: string;
  disabilityType?: string;
  disabilityLevel?: string;
}

export interface MiniappJobListRequestData {
  page: number;
  pageSize: number;
  sort?: 'latest' | 'nearby' | 'recommended';
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  salaryRange?: string;
  companyNature?: string;
  companySize?: string;
  disabilityType?: string;
  disabilityLevel?: string;
}

function normalizeQueryText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function buildMiniappJobListRequestData(query: MiniappJobListQuery = {}): MiniappJobListRequestData {
  const data: MiniappJobListRequestData = {
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 20
  };

  if (query.sort === 'latest' || query.sort === 'nearby' || query.sort === 'recommended') {
    data.sort = query.sort;
  }
  const keyword = normalizeQueryText(query.keyword);
  const city = normalizeQueryText(query.city);
  const experienceRequirement = normalizeQueryText(query.experienceRequirement);
  const educationRequirement = normalizeQueryText(query.educationRequirement);
  const salaryRange = normalizeQueryText(query.salaryRange);
  const companyNature = normalizeQueryText(query.companyNature);
  const companySize = normalizeQueryText(query.companySize);
  const disabilityType = normalizeQueryText(query.disabilityType);
  const disabilityLevel = normalizeQueryText(query.disabilityLevel);

  if (keyword) {
    data.keyword = keyword;
  }

  if (city) {
    data.city = city;
  }

  if (experienceRequirement) {
    data.experienceRequirement = experienceRequirement;
  }

  if (educationRequirement) {
    data.educationRequirement = educationRequirement;
  }

  if (salaryRange) data.salaryRange = salaryRange;
  if (companyNature) data.companyNature = companyNature;
  if (companySize) data.companySize = companySize;
  if (disabilityType) data.disabilityType = disabilityType;
  if (disabilityLevel) data.disabilityLevel = disabilityLevel;

  return data;
}
