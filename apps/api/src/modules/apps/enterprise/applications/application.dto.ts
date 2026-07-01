import { ApplicationStatus } from '@nuanyi/shared-kernel';

export interface EnterpriseApplicationListItemDto {
  applicationId: string;
  job: {
    jobId: string;
    jobGroupId: string;
    title: string;
  };
  resumeSummary: {
    userId: string;
    name?: string;
    mobileMasked?: string;
    highestEducation?: string;
    workYears?: string;
    jobExpectationTitle?: string;
    cities: string[];
  };
  status: ApplicationStatus;
  statusSource: 'enterprise' | 'platform' | 'system';
  submittedAt: string;
  updatedAt: string;
}

export interface EnterpriseApplicationDetailDto extends EnterpriseApplicationListItemDto {
  company: {
    companyId: string;
    companyName: string;
  };
  resumeSnapshot: {
    resumeId: string;
    userId: string;
    name?: string;
    mobileMasked?: string;
    basicInfo: {
      name?: string;
      mobileMasked?: string;
      gender?: string;
      birthMonth?: string;
      highestEducation?: string;
      workYears?: string;
    };
    disabilityInfo: {
      disabilityType?: string;
      disabilityLevel?: string;
      disabilityAuthStatus?: string;
    };
    jobExpectations: Array<{ expectationId: string; title: string; cities: string[] }>;
    experienceSummary: {
      educationExperiences: Array<{ school: string; degree?: string; major?: string }>;
      workExperiences: Array<{ company: string; title?: string; description?: string }>;
      skills: string[];
    };
    accessibilityTags: string[];
    completenessScore: number;
    missingRequiredFields: string[];
    updatedAt: string;
  };
  statusHistory: Array<{
    historyId: string;
    fromStatus?: ApplicationStatus;
    toStatus: ApplicationStatus;
    sourceType: 'enterprise' | 'platform' | 'system';
    operatorId?: string;
    remark?: string;
    createdAt: string;
  }>;
  viewedAt?: string;
}
