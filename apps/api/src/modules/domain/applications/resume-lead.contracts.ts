import { ApplicationStatus, DeliveryLeadStatus } from '@nuanyi/shared-kernel';

export interface CandidateScope {
  userId: string | undefined;
}

export interface EnterpriseApplicationScope {
  companyId: string | undefined;
  accountId: string | undefined;
}

export interface AdminLeadScope {
  accountId: string | undefined;
}

export interface ResumeBasicInfo {
  name?: string;
  mobile?: string;
  gender?: string;
  birthMonth?: string;
  highestEducation?: string;
  workYears?: string;
}

export interface ResumeDisabilityInfo {
  disabilityType?: string;
  disabilityLevel?: string;
  disabilityAuthStatus?: string;
  disabilityCertificateNumber?: string;
}

export interface JobExpectation {
  expectationId: string;
  title: string;
  cities: string[];
  salaryExpectation?: string;
  industries?: string[];
}

export interface ResumeExperienceSummary {
  educationExperiences: Array<{
    school: string;
    degree?: string;
    major?: string;
  }>;
  workExperiences: Array<{
    company: string;
    title?: string;
    description?: string;
  }>;
  skills: string[];
}

export interface ResumeAttachment {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storageUrl?: string;
  uploadedAt: string;
}

export interface ResumeRecord {
  resumeId: string;
  userId: string;
  basicInfo: ResumeBasicInfo;
  disabilityInfo: ResumeDisabilityInfo;
  jobExpectations: JobExpectation[];
  experienceSummary: ResumeExperienceSummary;
  accessibilityTags: string[];
  attachments: ResumeAttachment[];
  completenessScore: number;
  missingRequiredFields: string[];
  updatedAt: string;
}

export interface SaveResumeInput {
  basicInfo?: ResumeBasicInfo;
  disabilityInfo?: ResumeDisabilityInfo;
  jobExpectations?: JobExpectation[];
  educationExperiences?: ResumeExperienceSummary['educationExperiences'];
  workExperiences?: ResumeExperienceSummary['workExperiences'];
  skills?: string[];
  accessibilityTags?: string[];
}

export interface ApplicationStatusHistoryRecord {
  historyId: string;
  fromStatus?: ApplicationStatus;
  toStatus: ApplicationStatus;
  sourceType: 'enterprise' | 'platform' | 'system';
  operatorId?: string;
  remark?: string;
  createdAt: string;
}

export interface ApplicationRecord {
  applicationId: string;
  userId: string;
  companyId: string;
  companyName: string;
  jobId: string;
  jobGroupId: string;
  jobTitle: string;
  resumeSnapshotId: string;
  resumeSnapshot: ResumeRecord;
  status: ApplicationStatus;
  statusSource: 'enterprise' | 'platform' | 'system';
  sourceOperator?: string;
  submittedAt: string;
  viewedAt?: string;
  updatedAt: string;
  statusHistory: ApplicationStatusHistoryRecord[];
}

export interface ApplicationLeadRecord {
  leadId: string;
  applicationId: string;
  userId: string;
  candidateName?: string;
  candidateMobileMasked?: string;
  companyId: string;
  companyName: string;
  jobId: string;
  jobTitle: string;
  applicationStatus: ApplicationStatus;
  leadStatus: DeliveryLeadStatus;
  assignedStaffId?: string;
  nextFollowAt?: string;
  timeoutType?: string;
  priority: 'normal' | 'high';
  latestRemark?: string;
  createdAt: string;
  updatedAt: string;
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

export interface ResumeLeadRepositoryPort {
  getResumeByUserId(userId: string): ResumeRecord | null;
  saveResume(resume: ResumeRecord): ResumeRecord;
  listApplicationsByCompany(companyId: string): ApplicationRecord[];
  getApplicationById(applicationId: string): ApplicationRecord | null;
  listLeads(): ApplicationLeadRecord[];
  getLeadById(leadId: string): ApplicationLeadRecord | null;
}
