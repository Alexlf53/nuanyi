import {
  type CompanySize,
  type PublicJobCompanyNature,
  type PublicJobDisabilityLevel,
  type PublicJobDisabilityType,
  type PublicJobSalaryRange,
  type PublicJobSearchQueryDto,
  companySizeOptions,
  publicJobCompanyNatureOptions,
  publicJobDisabilityLevelOptions,
  publicJobDisabilityTypeOptions,
  publicJobSalaryRangeOptions,
} from '../src';

const companyNature: PublicJobCompanyNature = publicJobCompanyNatureOptions[0];
const companySize: CompanySize = companySizeOptions[0];
const salaryRange: PublicJobSalaryRange = publicJobSalaryRangeOptions[0];
const disabilityType: PublicJobDisabilityType = publicJobDisabilityTypeOptions[0];
const disabilityLevel: PublicJobDisabilityLevel = publicJobDisabilityLevelOptions[0];

const publicJobSearchQuery: PublicJobSearchQueryDto = {
  page: 1,
  pageSize: 20,
  keyword: '客服',
  city: '杭州市',
  experienceRequirement: '1-3年',
  educationRequirement: '大专',
  salaryRange,
  companyNature,
  companySize,
  disabilityType,
  disabilityLevel,
};

void publicJobSearchQuery;
