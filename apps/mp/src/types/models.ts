export type ApplicationStatusTone = 'info' | 'warning' | 'success' | 'error' | 'muted';
export type ListRuntimeState = 'ready' | 'loading' | 'empty' | 'error';
export type InterviewStatus =
  | 'pending_confirmation'
  | 'accepted'
  | 'rejected'
  | 'cancelled'
  | 'expired'
  | 'pending_interview'
  | 'completed'
  | 'passed'
  | 'not_passed';

export interface InterviewStatusView {
  label: string;
  tone: ApplicationStatusTone;
  description: string;
  canRespond: boolean;
  isTerminal: boolean;
}

export interface RuntimeStateCopy {
  state: Exclude<ListRuntimeState, 'ready'>;
  title: string;
  description: string;
  actionText?: string;
}

export interface ListRuntimeCopy {
  loading: RuntimeStateCopy;
  empty: RuntimeStateCopy;
  error: RuntimeStateCopy;
}

export interface ListScene<T> {
  items: T[];
  runtimeCopy: ListRuntimeCopy;
}

export interface JobExpectation {
  id: string;
  title: string;
  workCity: string;
  salaryRange: string;
  industry: string;
  isCurrent: boolean;
  otherCities?: string[];
}

export interface JobSummary {
  id: string;
  // API 防御性展示字段，不在小程序端定义状态机；正式状态必须由 shared-kernel/API 提供。
  publicationState: string;
  title: string;
  standardJobName?: string;
  salaryRange: string;
  salaryMonths?: number;
  companyName: string;
  companyId: string;
  companyLogoUrl?: string;
  companyScale: string;
  companyIndustry: string;
  companyCertified: boolean;
  companyDescription: string;
  recommendationReasons: string[];
  tags: string[];
  accessibilityTags: string[];
  workCity: string;
  workDistrict: string;
  workAddress: string;
  workAddressDetail: string;
  distanceText: string;
  experienceRequirement: string;
  educationRequirement: string;
  detail: string;
  headcount: number;
  headcountText: string;
  workTime: string;
  benefits: string[];
  statusText: string;
  statusDescription: string;
  publishedAt: string;
  publishedAtText: string;
}

export interface ApplicationCheckItem {
  id: string;
  title: string;
  statusText: string;
  actionText: string;
  complete: boolean;
  mockAction: MockNavigationTarget;
}

export interface ResumeExperienceSummary {
  id: string;
  title: string;
  organization: string;
  period: string;
  summary: string;
  performance?: string;
  startMonth?: string;
  endMonth?: string;
  isCurrent?: boolean;
}

export interface ApplicationRecord {
  id: string;
  job: Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'companyLogoUrl' | 'workDistrict'>;
  statusText: string;
  statusTone: ApplicationStatusTone;
  submittedAt: string;
  updatedAt: string;
  statusSource?: 'enterprise' | 'platform' | 'system';
  statusSourceText?: string;
  latestRemark?: string;
  resumeSnapshotCompletion?: {
    score: number;
    missingItems: string[];
  };
  timeline: Array<{
    id: string;
    time: string;
    statusText: string;
    sourceText: string;
    remark: string;
  }>;
  interview?: {
    interviewId?: string;
    roundIndex: number;
    status: InterviewStatus;
    statusView: InterviewStatusView;
    time: string;
    method: string;
    addressOrLink: string;
    contactName: string;
    contactPhone: string;
    remark: string;
    updatedAt?: string;
    statusHistory?: Array<{
      id: string;
      fromStatus?: InterviewStatus;
      toStatus: InterviewStatus;
      statusView: InterviewStatusView;
      sourceText: string;
      remark?: string;
      createdAt: string;
    }>;
  };
}

export interface BrowseRecord {
  id: string;
  job: Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'companyLogoUrl' | 'workDistrict'>;
  browsedAt: string;
}

export interface MessageItem {
  id: string;
  type: '投递进度' | '面试通知' | '系统通知';
  title: string;
  summary: string;
  body?: string;
  interviewStatus?: InterviewStatus;
  interviewStatusView?: InterviewStatusView;
  createdAt: string;
  unread: boolean;
  relatedObjectText: string;
  relatedType?: 'application' | 'interview' | string;
  relatedId?: string;
  mockTarget?: MockNavigationTarget;
}

export interface ProfileOverview {
  id: string;
  name: string;
  avatarUrl?: string;
  avatarText: string;
  realNameAuthStatus: string;
  realNameAuthStatusTone: ApplicationStatusTone;
  disabilityAuthStatus: string;
  disabilityAuthStatusTone: ApplicationStatusTone;
  disabilityCertificationEntry: {
    title: string;
    description: string;
    pendingCopy: string;
    actionText: string;
    statusTone?: ApplicationStatusTone;
    target: MockNavigationTarget;
  };
  resumeCompleteness: number;
  largeTextEnabled: boolean;
}

export interface ProfileTodoSummaryItem {
  id: 'applications' | 'interviews' | 'messages' | 'certification' | 'resume';
  title: string;
  value: string;
  description: string;
  tone: ApplicationStatusTone;
  actionText: string;
  target: MockNavigationTarget;
}

export interface ProfileTodoSummary {
  title: string;
  description: string;
  items: ProfileTodoSummaryItem[];
  notice?: string;
}

export interface DisabilityCertificationPendingViewModel {
  title: string;
  description: string;
  valueText: string;
  materialHint: string;
  privacyHint: string;
  status: {
    key: string;
    label: string;
    tone: ApplicationStatusTone;
    description: string;
    sourceText: string;
  };
  disabilityType?: string;
  disabilityLevel?: string;
  certificateNumberMasked?: string;
  statePanels: Array<{
    id: string;
    title: string;
    label: string;
    description: string;
    tone: ApplicationStatusTone;
    active: boolean;
    primaryActionText: string;
    secondaryActionText: string;
  }>;
  pendingNotice: RuntimeStateCopy;
  requiredMaterials: Array<{
    id: string;
    materialType: 'certificate_front' | 'certificate_back' | 'supplementary';
    label: string;
    description: string;
    maxCount: number;
    stateText: string;
    availabilityText: string;
    futureText: string;
    actionText: string;
    actionDisabled: boolean;
    actionUnavailableText: string;
    actionKind: 'prepare_upload' | 'view_material' | 'unavailable';
    materialId?: string;
    fileName?: string;
    fileSize?: number;
    uploadedAt?: string;
  }>;
  resubmit?: {
    available: boolean;
    message: string;
  };
  contractGaps: string[];
  actionText: string;
  actionDisabled: boolean;
  submitUnavailableText: string;
}

export type MockNavigationTarget =
  | { type: 'applicationDetail'; applicationId: string; focus?: 'interview' }
  | { type: 'disabilityCertification' }
  | { type: 'jobDetail'; jobId: string }
  | { type: 'jobExpectations' }
  | { type: 'address' }
  | { type: 'login' }
  | { type: 'resume'; section?: 'basic' | 'attachment' }
  | { type: 'resetPassword' }
  | { type: 'records'; tab?: '我看过' | '投递' | '面试' }
  | { type: 'messages' }
  | { type: 'toast'; title: string };

export interface ProfileAction {
  id: string;
  label: string;
  target: MockNavigationTarget;
}

export interface ResumeCenterViewModel {
  resumeId: string;
  userId: string;
  basicInfo: {
    name: string;
    mobile?: string;
    mobileMasked: string;
    wechat?: string;
    wechatMasked: string;
    genderText: string;
    birthMonth?: string;
    ageText: string;
    highestEducation: string;
    workYears: string;
    city: string;
  };
  personalAdvantage: string;
  workExperiences: ResumeExperienceSummary[];
  educationExperiences: ResumeExperienceSummary[];
  skills: string[];
  disabilityInfo: {
    disabilityType: string;
    disabilityLevel: string;
    disabilityAuthStatus: string;
  };
  expectation?: {
    title: string;
    cities: string[];
    salaryExpectation: string;
    industries: string[];
  };
  latestAttachment?: {
    attachmentId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    fileSizeText: string;
    uploadedAt: string;
    downloadUrl?: string;
  };
  summary: {
    educationCount: number;
    workCount: number;
    skills: string[];
    attachmentCount: number;
  };
  accessibilityTags: string[];
  completion: {
    score: number;
    missingItems: string[];
  };
  updatedAt: string;
}

export interface ResumeEditForm {
  name: string;
  mobile: string;
}

export interface ApplicationPrecheckViewModel {
  canApply: boolean;
  jobId: string;
  jobTitle: string;
  companyName: string;
  resumeId: string;
  resumeCompletion: {
    score: number;
    missingItems: string[];
  };
  blockReasons: string[];
  blockMessages: string[];
  existingApplicationId?: string;
}

export interface ApplicationCreateViewModel {
  applicationId: string;
  statusText: string;
  submittedAt: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  resumeSnapshotId: string;
  resumeSnapshotCompletion: {
    score: number;
    missingItems: string[];
  };
}
