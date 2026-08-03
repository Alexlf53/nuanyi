import {
  ApplicationStatus,
  type CoordinateSystem,
  DeliveryLeadStatus,
  ApplicationLeadSource,
  type InterviewReadStatusGroup,
  JobStatus,
  InterviewStatus,
  ResumeAttachmentViewDto,
  ResumeBasicInfoDto,
  ResumeDisabilityInfoDto,
  ResumeExperienceSummaryDto,
  ResumeJobExpectationDto,
} from '@nuanyi/shared-kernel';
import type { ResumeLeadDomainService } from './resume-lead.domain-service';

export interface ResumeLeadApplicationPort {
  listEnterpriseApplicationsRead: ResumeLeadDomainService['listEnterpriseApplicationsRead'];
  getEnterpriseApplicationRead: ResumeLeadDomainService['getEnterpriseApplicationRead'];
  hasApplicationRead: ResumeLeadDomainService['hasApplicationRead'];
  listEnterpriseInterviews: ResumeLeadDomainService['listEnterpriseInterviews'];
  listEnterpriseInterviewsRead: ResumeLeadDomainService['listEnterpriseInterviewsRead'];
  markEnterpriseApplicationNotSuitable: ResumeLeadDomainService['markEnterpriseApplicationNotSuitable'];
  markEnterpriseApplicationViewed: ResumeLeadDomainService['markEnterpriseApplicationViewed'];
  inviteEnterpriseApplicationInterview: ResumeLeadDomainService['inviteEnterpriseApplicationInterview'];
  cancelEnterpriseApplication: ResumeLeadDomainService['cancelEnterpriseApplication'];
}

export interface CandidateScope {
  userId: string | undefined;
}

export interface EnterpriseApplicationScope {
  companyId: string | undefined;
  accountId: string | undefined;
}

export interface AdminLeadScope {
  accountId: string | undefined;
  isServiceStaff?: boolean;
}

export interface ResumeAttachment extends ResumeAttachmentViewDto {
  /** Private object storage URL; never expose in three-end view DTOs. */
  storageUrl?: string;
  downloadUrl?: string;
}

export interface ResumeRecord {
  resumeId: string;
  userId: string;
  basicInfo: ResumeBasicInfoDto;
  disabilityInfo: ResumeDisabilityInfoDto & { disabilityCertificateNumber?: string };
  jobExpectations: ResumeJobExpectationDto[];
  experienceSummary: ResumeExperienceSummaryDto;
  personalAdvantage?: string;
  accessibilityTags: string[];
  attachments: ResumeAttachment[];
  completenessScore: number;
  missingRequiredFields: string[];
  updatedAt: string;
  currentAddress?: {
    province?: string;
    city?: string;
    district?: string;
    detailAddress?: string;
    address: string;
    longitude: number;
    latitude: number;
    coordinateSystem?: CoordinateSystem;
  };
}

export interface SaveResumeInput {
  basicInfo?: ResumeBasicInfoDto;
  disabilityInfo?: ResumeDisabilityInfoDto;
  jobExpectations?: ResumeJobExpectationDto[];
  educationExperiences?: ResumeExperienceSummaryDto['educationExperiences'];
  workExperiences?: ResumeExperienceSummaryDto['workExperiences'];
  personalAdvantage?: string;
  skills?: string[];
  accessibilityTags?: string[];
}

export interface SaveResumeAttachmentInput {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  uploadToken: string;
}

export interface ApplicationStatusHistoryRecord {
  historyId: string;
  fromStatus?: ApplicationStatus;
  toStatus: ApplicationStatus;
  sourceType: 'enterprise' | 'platform' | 'system';
  operatorId?: string;
  operatorName?: string;
  remark?: string;
  createdAt: string;
}

export interface InterviewStatusHistoryRecord {
  historyId: string;
  fromStatus?: InterviewStatus;
  toStatus: InterviewStatus;
  sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
  operatorId?: string;
  operatorName?: string;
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
  jobSnapshot: ApplicationJobSnapshot;
  resumeSnapshotId: string;
  resumeSnapshot: ResumeRecord;
  status: ApplicationStatus;
  statusSource: 'enterprise' | 'platform' | 'system';
  sourceOperator?: string;
  submittedAt: string;
  viewedAt?: string;
  updatedAt: string;
  statusHistory: ApplicationStatusHistoryRecord[];
  latestInterview?: ApplicationInterviewRecord;
}

export interface ApplicationInterviewRecord {
  interviewId: string;
  applicationId: string;
  status: InterviewStatus;
  interviewTime?: string;
  interviewMethod?: string;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark?: string;
  statusHistory: InterviewStatusHistoryRecord[];
  followRecords?: Array<{
    followId: string;
    note: string;
    operatorId: string;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationLeadRecord {
  leadId: string;
  applicationId: string;
  source: ApplicationLeadSource;
  userId: string;
  candidateName?: string;
  candidateMobileMasked?: string;
  companyId: string;
  companyName: string;
  jobId: string;
  jobTitle: string;
  applicationStatus: ApplicationStatus;
  leadStatus: DeliveryLeadStatus;
  statusStartedAt: string;
  assignedTo?: string;
  assignedStaffId?: string;
  nextFollowAt?: string;
  timeoutType?: string;
  priority: 'normal' | 'high';
  latestRemark?: string;
  completionReason?: string;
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
    operatorName?: string;
    createdAt: string;
  }>;
}

export interface ApplicationJobRecord {
  jobId: string;
  jobGroupId: string;
  companyId: string;
  companyName: string;
  title: string;
  status: JobStatus;
  snapshot: ApplicationJobSnapshot;
}

export interface ApplicationJobSnapshot {
  jobId: string;
  title: string;
  standardJobName?: string;
  companyId: string;
  companyName: string;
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
  coordinateSystem: CoordinateSystem;
  publishedAt: string;
  updatedAt: string;
}

export interface InterviewReadFilter {
  status?: InterviewStatus;
  statusGroup?: InterviewReadStatusGroup;
  keyword?: string;
  method?: string;
  startDate?: string;
  endDate?: string;
}

export interface InterviewReadModel {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}

export interface ResumeLeadRepositoryPort {
  getResumeByUserId(userId: string): ResumeRecord | null;
  saveResume(resume: ResumeRecord): ResumeRecord;
  saveResumeAttachment(userId: string, input: SaveResumeAttachmentInput): ResumeRecord;
  getApplicationJobById(jobId: string): ApplicationJobRecord | null;
  findApplicationByUserAndJob(userId: string, jobId: string): ApplicationRecord | null;
  saveApplication(application: ApplicationRecord): ApplicationRecord;
  listApplications(): ApplicationRecord[];
  getApplicationById(applicationId: string): ApplicationRecord | null;
  saveInterview(interview: ApplicationInterviewRecord): ApplicationInterviewRecord;
  getInterviewById(interviewId: string): ApplicationInterviewRecord | null;
  getEnterpriseInterviewReadModel(companyId: string, interviewId: string): InterviewReadModel | null;
  listEnterpriseInterviewReadModels(companyId: string, filter: InterviewReadFilter): InterviewReadModel[];
  getCandidateInterviewReadModel(userId: string, interviewId: string): InterviewReadModel | null;
  listCandidateInterviewReadModels(userId: string, filter: InterviewReadFilter): InterviewReadModel[];
  listInterviews(): ApplicationInterviewRecord[];
  listInterviewsByApplicationId(applicationId: string): ApplicationInterviewRecord[];
  saveLead(lead: ApplicationLeadRecord): ApplicationLeadRecord;
  listLeads(): ApplicationLeadRecord[];
  getLeadById(leadId: string): ApplicationLeadRecord | null;
  getLeadByApplicationId(applicationId: string): ApplicationLeadRecord | null;
}

export interface PersistResumeAttachmentInput {
  attachmentId: string;
  resumeId: string;
  userId: string;
  applicationId?: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  uploadToken: string;
  uploadedAt: string;
}
