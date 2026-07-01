import { ApplicationStatus, DeliveryLeadStatus } from '@nuanyi/shared-kernel';

export interface AdminApplicationLeadListItemDto {
  leadId: string;
  applicationId: string;
  candidate: {
    userId: string;
    name?: string;
    mobileMasked?: string;
  };
  company: {
    companyId: string;
    companyName: string;
  };
  job: {
    jobId: string;
    title: string;
  };
  applicationStatus: ApplicationStatus;
  leadStatus: DeliveryLeadStatus;
  assignedStaffId?: string;
  nextFollowAt?: string;
  timeoutType?: string;
  priority: 'normal' | 'high';
  latestRemark?: string;
  latestUpdatedAt: string;
  createdAt: string;
}

export interface AdminApplicationLeadDetailDto extends AdminApplicationLeadListItemDto {
  resumeSummary: {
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
  followRecords: Array<{
    followId: string;
    contactTarget: 'candidate' | 'enterprise';
    contactResult: string;
    note?: string;
    demandTags: string[];
    nextFollowAt?: string;
    operatorId: string;
    createdAt: string;
  }>;
}
