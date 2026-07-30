import {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadQueryDto,
  ApplicationStatus,
  DeliveryLeadStatus,
  EnterpriseApplicationActionResultDto,
  EnterpriseApplicationActionCode,
  EnterpriseApplicationDetailDto,
  EnterpriseApplicationQueryDto,
  EnterpriseInterviewDetailDto,
  EnterpriseInterviewListItemDto,
  EnterpriseInterviewQueryDto,
  type InterviewReadStatusGroup,
  getEnterpriseApplicationAvailableActions,
  canReinviteFromInterviewStatus,
  canTransitionInterviewStatus,
  getInterviewTransitionTargets,
  InterviewActionRequestDto,
  InterviewActionResultDto,
  InviteEnterpriseApplicationInterviewRequestDto,
  InterviewTransitionTarget,
  MarkEnterpriseApplicationNotSuitableRequestDto,
  MarkEnterpriseApplicationSuitableRequestDto,
  InterviewStatus,
  ReinviteEnterpriseApplicationInterviewResultDto,
  TransitionInterviewRequestDto,
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationPrecheckResultDto,
  MiniappInterviewDetailDto,
  MiniappInterviewListItemDto,
  MiniappInterviewQueryDto,
  MiniappResumeDto,
  PageResponseDto,
  resumeEducationOptions,
  resumeFieldLabels,
  resumeWorkYearsOptions,
  ResumeEducation,
  ResumeFieldKey,
  ResumeWorkYears,
  SaveMiniappResumeRequestDto,
} from '../src';

const resumeEducation: ResumeEducation = resumeEducationOptions[3];
const resumeWorkYears: ResumeWorkYears = resumeWorkYearsOptions[3];
const resumeEducationMustNotIncludeUnlimited: Extract<
  ResumeEducation,
  '不限'
> extends never
  ? true
  : never = true;
const resumeWorkYearsMustNotIncludeUnlimited: Extract<
  ResumeWorkYears,
  '不限'
> extends never
  ? true
  : never = true;
const resumeEducationFieldLabel: '简历最高学历' =
  resumeFieldLabels.resumeEducation;
const resumeExperienceFieldKey: ResumeFieldKey = 'resumeExperience';

const resume: MiniappResumeDto = {
  resumeId: 'resume-1',
  userId: 'user-1',
  avatar: null,
  basicInfo: {
    name: '林小暖',
    mobile: '13812345678',
    highestEducation: resumeEducation,
    workYears: resumeWorkYears,
  },
  disabilityInfo: {
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    disabilityAuthStatus: 'approved',
  },
  jobExpectations: [
    {
      expectationId: 'expectation-1',
      title: '售后客服专员',
      cities: ['杭州市'],
      standardJobCode: 'OCC-CS-001',
      standardJobName: '售后客服专员',
      provinceCode: '330000',
      provinceName: '浙江省',
      cityCode: '330100',
      cityName: '杭州市',
      salaryMin: 4000,
      salaryMax: 6000,
    },
  ],
  experienceSummary: {
    educationExperiences: [{ school: '杭州职业技术学院', degree: '大专' }],
    workExperiences: [],
    skills: ['普通话'],
  },
  accessibilityTags: ['无障碍办公'],
  attachments: [
    {
      attachmentId: 'attachment-1',
      fileName: 'resume.pdf',
      fileType: 'application/pdf',
      fileSize: 1,
      uploadedAt: '2026-07-01T00:00:00.000Z',
      downloadUrl: '/materials/dev/user-1/resume.pdf',
    },
  ],
  completion: { score: 100, missingItems: [] },
  completenessScore: 100,
  missingRequiredFields: [],
  updatedAt: '2026-07-01T00:00:00.000Z',
};

const resumeSave: SaveMiniappResumeRequestDto = {
  basicInfo: { name: resume.basicInfo.name, mobile: resume.basicInfo.mobile },
  jobExpectations: resume.jobExpectations,
  educationExperiences: [
    {
      school: '杭州职业技术学院',
      degree: '大专',
      major: '护理',
      startMonth: '2020-09',
      endMonth: '2023-06',
    },
  ],
};

const applicationCreateRequest: MiniappApplicationCreateRequestDto = {
  jobId: 'job-1',
};

const applicationPrecheck: MiniappApplicationPrecheckResultDto = {
  canApply: false,
  jobId: applicationCreateRequest.jobId,
  resumeId: resume.resumeId,
  resumeCompletion: resume.completion,
  blockReasons: ['resume_incomplete'],
};

const applicationCreateResult: MiniappApplicationCreateResultDto = {
  applicationId: 'application-1',
  leadId: 'lead-1',
  status: ApplicationStatus.Submitted,
  leadStatus: DeliveryLeadStatus.PendingAssignment,
  submittedAt: '2026-07-01T00:00:00.000Z',
  job: {
    jobId: 'job-1',
    title: '客服',
    companyId: 'company-1',
    companyName: '暖益科技有限公司',
    salaryMode: 'range',
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '经验不限',
    educationRequirement: '学历不限',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '负责客户服务',
    province: '浙江省',
    city: '杭州市',
    address: '西湖区暖益路 1 号',
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    publishedAt: '2026-07-01T00:00:00.000Z',
    updatedAt: '2026-07-01T00:00:00.000Z',
  },
  company: { companyId: 'company-1', companyName: '暖益科技有限公司' },
  resumeSnapshot: {
    resumeSnapshotId: 'resume-snapshot-1',
    resumeId: resume.resumeId,
    completion: resume.completion,
  },
};

const enterpriseQuery: EnterpriseApplicationQueryDto = {
  keyword: '林小暖',
  candidateName: '林',
  jobTitle: '客服',
  status: ApplicationStatus.Submitted,
  resumeExperience: resumeWorkYears,
  resumeEducation,
  page: 1,
  pageSize: 20,
};

const enterpriseDetail: EnterpriseApplicationDetailDto = {
  applicationId: 'application-1',
  job: { jobId: 'job-1', jobGroupId: 'job-group-1', title: '客服' },
  resumeSummary: {
    userId: 'user-1',
    name: '林小暖',
    mobileMasked: '138****5678',
    cities: ['杭州市'],
  },
  status: ApplicationStatus.Submitted,
  statusSource: 'system',
  availableActions: [
    { action: 'mark_suitable', enabled: true },
    { action: 'mark_not_suitable', enabled: true },
    {
      action: 'invite_interview',
      enabled: false,
      disabledReason: '仅合适待邀约状态可邀约面试',
    },
  ],
  submittedAt: '2026-07-01T00:00:00.000Z',
  updatedAt: '2026-07-01T00:00:00.000Z',
  company: { companyId: 'company-1', companyName: '暖益科技有限公司' },
  resumeSnapshot: {
    resumeId: 'resume-1',
    userId: 'user-1',
    name: '林小暖',
    mobileMasked: '138****5678',
    basicInfo: {
      name: '林小暖',
      mobileMasked: '138****5678',
      mobile: '13812345678',
      avatarUrl: '/api/v1/materials/miniapp-profile-avatar-user-1/enterprise',
    },
    disabilityInfo: {
      disabilityType: '肢体残疾',
      disabilityAuthStatus: 'approved',
    },
    jobExpectations: resume.jobExpectations,
    experienceSummary: resume.experienceSummary,
    accessibilityTags: resume.accessibilityTags,
    attachments: resume.attachments,
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: '2026-07-01T00:00:00.000Z',
  },
  statusHistory: [
    {
      historyId: 'history-1',
      toStatus: ApplicationStatus.Submitted,
      sourceType: 'system',
      createdAt: '2026-07-01T00:00:00.000Z',
    },
  ],
};

const enterpriseAttachmentDownload = {
  attachmentId: 'attachment-1',
  downloadUrl: '/materials/dev/user-1/resume.pdf',
};

const markSuitableRequest: MarkEnterpriseApplicationSuitableRequestDto = {
  remark: '候选人与岗位匹配',
};

const markNotSuitableRequest: MarkEnterpriseApplicationNotSuitableRequestDto = {
  reason: '岗位经验不匹配',
};

const inviteInterviewRequest: InviteEnterpriseApplicationInterviewRequestDto = {
  interviewTime: '2026-07-04T10:00:00.000Z',
  interviewMethod: 'online',
  remark: '先约线上沟通',
};

const enterpriseActionResult: EnterpriseApplicationActionResultDto = {
  ...enterpriseDetail,
  status: ApplicationStatus.InterviewInvited,
  interview: {
    interviewId: 'interview-1',
    applicationId: enterpriseDetail.applicationId,
    status: InterviewStatus.PendingConfirmation,
    interviewTime: inviteInterviewRequest.interviewTime,
    interviewMethod: inviteInterviewRequest.interviewMethod,
    remark: inviteInterviewRequest.remark,
    statusHistory: [
      {
        historyId: 'interview-history-1',
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'enterprise',
        operatorId: 'enterprise-account-1',
        createdAt: '2026-07-01T00:00:00.000Z',
      },
    ],
    createdAt: '2026-07-01T00:00:00.000Z',
    updatedAt: '2026-07-01T00:00:00.000Z',
  },
};

const interviewAcceptedTarget: InterviewTransitionTarget<InterviewStatus.PendingConfirmation> =
  InterviewStatus.PendingInterview;
const interviewStatusMustNotIncludeNoShow: Extract<
  InterviewStatus,
  'no_show'
> extends never
  ? true
  : never = true;
const transitionInterviewRequest: TransitionInterviewRequestDto = {
  status: InterviewStatus.Accepted,
  remark: '求职者接受邀约',
};
const interviewActionRequest: InterviewActionRequestDto = {
  scheduledAt: '2026-07-08T10:00:00.000Z',
  contactMethod: 'online',
  remark: '安排复试',
};
const interviewActionResult: InterviewActionResultDto = {
  interview: enterpriseActionResult.interview as NonNullable<
    EnterpriseApplicationActionResultDto['interview']
  >,
};
const enterpriseInterviewQuery: EnterpriseInterviewQueryDto = {
  statusGroup: 'exception',
  keyword: '林小暖',
  method: 'online',
  page: 1,
  pageSize: 20,
};
const interviewStatusGroup: InterviewReadStatusGroup = 'exception';
const enterpriseSingleStatusInterviewQuery: EnterpriseInterviewQueryDto = {
  status: InterviewStatus.PendingConfirmation,
  page: 1,
  pageSize: 20,
};
const miniappInterviewQuery: MiniappInterviewQueryDto = {
  status: InterviewStatus.Accepted,
  keyword: '客服',
  page: 1,
  pageSize: 20,
};
const enterpriseInterviewDetail: EnterpriseInterviewDetailDto = {
  ...(enterpriseActionResult.interview as NonNullable<
    EnterpriseApplicationActionResultDto['interview']
  >),
  scheduledAt: inviteInterviewRequest.interviewTime,
  contactMethod: inviteInterviewRequest.interviewMethod,
  addressOrLink: 'https://meeting.example.com/nuanyi',
  contactPhone: '13800001111',
  job: enterpriseDetail.job,
  company: enterpriseDetail.company,
  candidate: { userId: 'user-1', name: '林小暖', mobileMasked: '138****5678' },
  resumeSnapshot: enterpriseDetail.resumeSnapshot,
};
const miniappInterviewDetail: MiniappInterviewDetailDto = {
  ...(enterpriseActionResult.interview as NonNullable<
    EnterpriseApplicationActionResultDto['interview']
  >),
  scheduledAt: inviteInterviewRequest.interviewTime,
  contactMethod: inviteInterviewRequest.interviewMethod,
  job: applicationCreateResult.job,
  company: enterpriseDetail.company,
};
const interviewTransitionTargets = getInterviewTransitionTargets(
  InterviewStatus.Completed,
);
const interviewCanPass: boolean = canTransitionInterviewStatus(
  InterviewStatus.Completed,
  InterviewStatus.Passed,
);
const interviewCanReinvite: boolean = canReinviteFromInterviewStatus(
  InterviewStatus.NotPassed,
);
const reinviteInterviewResult: ReinviteEnterpriseApplicationInterviewResultDto =
  {
    previousInterview: {
      ...enterpriseActionResult.interview,
      interviewId: 'interview-1',
      applicationId: enterpriseDetail.applicationId,
      status: InterviewStatus.NotPassed,
      statusHistory: enterpriseActionResult.interview?.statusHistory ?? [],
      createdAt: '2026-07-01T00:00:00.000Z',
      updatedAt: '2026-07-01T00:00:00.000Z',
    },
    interview: {
      ...enterpriseActionResult.interview,
      interviewId: 'interview-2',
      applicationId: enterpriseDetail.applicationId,
      status: InterviewStatus.PendingConfirmation,
      statusHistory: enterpriseActionResult.interview?.statusHistory ?? [],
      createdAt: '2026-07-02T00:00:00.000Z',
      updatedAt: '2026-07-02T00:00:00.000Z',
    },
  };

const enterpriseActionAvailability = getEnterpriseApplicationAvailableActions(
  ApplicationStatus.Submitted,
);
const firstEnterpriseAction: EnterpriseApplicationActionCode =
  enterpriseActionAvailability[0].action;

const leadQuery: AdminApplicationLeadQueryDto = {
  keyword: '客服',
  candidateNameOrMobile: '138',
  companyName: '暖益',
  jobTitle: '客服',
  status: DeliveryLeadStatus.PendingAssignment,
  city: '杭州市',
  submittedFrom: '2026-07-01T00:00:00.000Z',
  submittedTo: '2026-07-02T00:00:00.000Z',
  page: 1,
  pageSize: 20,
};

const leadDetail: AdminApplicationLeadDetailDto = {
  leadId: 'lead-1',
  applicationId: enterpriseDetail.applicationId,
  source: 'candidate_apply',
  candidate: { userId: 'user-1', name: '林小暖', mobileMasked: '138****5678' },
  company: enterpriseDetail.company,
  job: { jobId: 'job-1', title: '客服' },
  applicationStatus: ApplicationStatus.Submitted,
  leadStatus: DeliveryLeadStatus.PendingAssignment,
  statusStartedAt: '2026-07-01T00:00:00.000Z',
  statusDurationDays: 0,
  assignedTo: 'service-staff-1',
  assignedStaffId: 'service-staff-1',
  priority: 'normal',
  completionReason: 'matched_success',
  latestUpdatedAt: '2026-07-01T00:00:00.000Z',
  createdAt: '2026-07-01T00:00:00.000Z',
  resumeSummary: enterpriseDetail.resumeSnapshot,
  statusHistory: enterpriseDetail.statusHistory,
  followRecords: [],
  followUpRecords: [],
};

const enterprisePage: PageResponseDto<EnterpriseApplicationDetailDto> = {
  items: [enterpriseDetail],
  pagination: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
};
const enterpriseInterviewPage: PageResponseDto<EnterpriseInterviewListItemDto> =
  {
    items: [enterpriseInterviewDetail],
    pagination: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
  };
const miniappInterviewPage: PageResponseDto<MiniappInterviewListItemDto> = {
  items: [miniappInterviewDetail],
  pagination: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
};

void resumeSave;
void applicationCreateRequest;
void applicationPrecheck;
void applicationCreateResult;
void enterpriseQuery;
void markSuitableRequest;
void markNotSuitableRequest;
void inviteInterviewRequest;
void enterpriseActionResult;
void firstEnterpriseAction;
void interviewAcceptedTarget;
void interviewStatusMustNotIncludeNoShow;
void transitionInterviewRequest;
void interviewActionRequest;
void interviewActionResult;
void enterpriseInterviewQuery;
void interviewStatusGroup;
void enterpriseSingleStatusInterviewQuery;
void miniappInterviewQuery;
void enterpriseInterviewDetail;
void miniappInterviewDetail;
void interviewTransitionTargets;
void interviewCanPass;
void interviewCanReinvite;
void reinviteInterviewResult;
void leadQuery;
void leadDetail;
void enterprisePage;
void enterpriseInterviewPage;
void miniappInterviewPage;
