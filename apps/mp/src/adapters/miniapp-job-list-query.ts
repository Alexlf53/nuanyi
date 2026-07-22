export interface MiniappJobListQuery {
  page?: number;
  pageSize?: number;
  sort?: 'latest' | 'nearby';
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
}

export interface MiniappJobListRequestData {
  page: number;
  pageSize: number;
  sort?: 'latest' | 'nearby';
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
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

  if (query.sort === 'latest' || query.sort === 'nearby') {
    data.sort = query.sort;
  }
  const keyword = normalizeQueryText(query.keyword);
  const city = normalizeQueryText(query.city);
  const experienceRequirement = normalizeQueryText(query.experienceRequirement);
  const educationRequirement = normalizeQueryText(query.educationRequirement);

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

  return data;
}
