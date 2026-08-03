export type {
  CancelEnterpriseApplicationRequestDto as MiniappApplicationCancelRequestDto,
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from '@nuanyi/shared-kernel';

export interface MiniappApplicationRecordListItemDto {
  applicationId: string;
  status: string;
  submittedAt: string;
  updatedAt: string;
  interviewResultSummary?: {
    interviewId: string;
    status: 'passed' | 'not_passed';
    concludedAt: string;
    remark?: string;
  };
  job: {
    jobId: string;
    title: string;
    standardJobName?: string;
    companyId: string;
    companyName: string;
    companyLogoUrl?: string;
    companyScale?: string;
    companyIndustry?: string;
    salaryMode: 'range' | 'negotiable';
    salaryMin?: number;
    salaryMax?: number;
    salaryMonths?: number;
    headcount: number;
    experienceRequirement: string;
    educationRequirement: string;
    tags: string[];
    accessibilityTags: string[];
    benefits: string[];
    description: string;
    workTime?: string;
    province: string;
    city: string;
    district?: string;
    address: string;
    latitude: number;
    longitude: number;
    coordinateSystem: string;
    publishedAt: string;
    updatedAt: string;
  };
  company: {
    companyId: string;
    companyName: string;
    companyLogoUrl?: string;
  };
  resumeSnapshot: {
    resumeSnapshotId: string;
    resumeId: string;
    completion: {
      score: number;
      missingItems: string[];
    };
  };
}

export interface MiniappApplicationRecordDetailDto extends MiniappApplicationRecordListItemDto {
  interview?: {
    interviewId: string;
    status: string;
    interviewTime?: string;
    interviewMethod?: string;
    interviewLink?: string;
    interviewLocation?: string;
    contactName?: string;
    contactMobile?: string;
    remark?: string;
    updatedAt: string;
  };
  statusHistory: Array<{
    historyId: string;
    fromStatus?: string;
    toStatus: string;
    sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
    operatorName?: string;
    remark?: string;
    createdAt: string;
  }>;
}
