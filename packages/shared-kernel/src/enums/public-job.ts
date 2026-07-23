export const companySizeOptions = [
  '0-20人',
  '20-99人',
  '100-500人',
  '500人-1000人',
  '1000人以上',
] as const;

export type CompanySize = (typeof companySizeOptions)[number];

export const publicJobCompanyNatureOptions = [
  '国有',
  '私营',
  '外资',
  '集体',
  '混合所有制',
] as const;

export type PublicJobCompanyNature = (typeof publicJobCompanyNatureOptions)[number];

export const publicJobSalaryRangeOptions = [
  '3K以下',
  '3K-5K',
  '5K-10K',
  '10K-20K',
  '20K-50K',
  '50K以上',
] as const;

export type PublicJobSalaryRange = (typeof publicJobSalaryRangeOptions)[number];

export const publicJobDisabilityTypeOptions = [
  '视力残疾',
  '听力残疾',
  '言语残疾',
  '肢体残疾',
  '智力残疾',
  '精神残疾',
  '多重残疾',
] as const;

export type PublicJobDisabilityType = (typeof publicJobDisabilityTypeOptions)[number];

export const publicJobDisabilityLevelOptions = [
  '2级及以下',
  '3级及以下',
  '4级及以下',
] as const;

export type PublicJobDisabilityLevel = (typeof publicJobDisabilityLevelOptions)[number];

export function getPublicJobSalaryRangeBounds(value: PublicJobSalaryRange): {
  min?: number;
  max?: number;
} {
  switch (value) {
    case '3K以下':
      return { max: 3000 };
    case '3K-5K':
      return { min: 3000, max: 5000 };
    case '5K-10K':
      return { min: 5000, max: 10000 };
    case '10K-20K':
      return { min: 10000, max: 20000 };
    case '20K-50K':
      return { min: 20000, max: 50000 };
    case '50K以上':
      return { min: 50000 };
  }
}

export function getPublicJobDisabilityLevelUpperBound(value: PublicJobDisabilityLevel): number {
  switch (value) {
    case '2级及以下':
      return 2;
    case '3级及以下':
      return 3;
    case '4级及以下':
      return 4;
  }
}

// 历史企业性质和产品筛选口径不一致，这里集中做一次兼容归一，避免多端各写一份映射。
export function normalizePublicJobCompanyNature(value: string | null | undefined): PublicJobCompanyNature | undefined {
  const normalized = value?.trim();
  if (!normalized) {
    return undefined;
  }

  switch (normalized) {
    case '国有':
    case '国有企业':
    case '事业单位':
      return '国有';
    case '私营':
    case '民营企业':
    case '个体工商户':
      return '私营';
    case '外资':
    case '外资企业':
      return '外资';
    case '集体':
    case '社会组织':
      return '集体';
    case '混合所有制':
    case '中外合资':
    case '上市公司':
    case '其他':
      return '混合所有制';
    default:
      return undefined;
  }
}

export function normalizeCompanySize(value: string | null | undefined): CompanySize | undefined {
  const normalized = value?.replace(/ /g, '').trim();
  if (!normalized) {
    return undefined;
  }

  switch (normalized) {
    case '0-20人':
    case '20-99人':
    case '100-500人':
    case '500人-1000人':
    case '1000人以上':
      return normalized;
    case '100-499人':
      return '100-500人';
    case '500-999人':
      return '500人-1000人';
    default:
      return undefined;
  }
}
