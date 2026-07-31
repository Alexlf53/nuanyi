import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  JobStatus,
  ResumeEducation,
  ResumeWorkYears,
} from '@nuanyi/shared-kernel';
import {
  ApplicationJobRecord,
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  InterviewReadFilter,
  InterviewReadModel,
  ResumeLeadRepositoryPort,
  ResumeRecord,
  SaveResumeAttachmentInput,
} from './resume-lead.contracts';

const now = '2026-07-01T09:00:00.000Z';

function createDemoResume(input: {
  resumeId: string;
  userId: string;
  name: string;
  mobile: string;
  wechat?: string;
  highestEducation: ResumeEducation;
  workYears: ResumeWorkYears;
  expectationTitle: string;
  city: string;
}): ResumeRecord {
  return {
    resumeId: input.resumeId,
    userId: input.userId,
    basicInfo: {
      name: input.name,
      mobile: input.mobile,
      wechat: input.wechat,
      gender: '女',
      birthMonth: '1990-01',
      highestEducation: input.highestEducation,
      workYears: input.workYears,
    },
    disabilityInfo: {
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      disabilityAuthStatus: 'approved',
      disabilityCertificateNumber: '330106199001011234',
    },
    jobExpectations: [
      {
        expectationId: 'expectation-demo-1',
        title: input.expectationTitle,
        cities: [input.city],
        salaryExpectation: '5000-8000',
        industries: ['生活服务'],
      },
    ],
    experienceSummary: {
      educationExperiences: [],
      workExperiences: [],
      skills: ['普通话', '电脑操作'],
    },
    accessibilityTags: ['无障碍办公'],
    attachments: [
      {
        attachmentId: 'attachment-demo-1',
        fileName: `${input.name}-简历.pdf`,
        fileType: 'application/pdf',
        fileSize: 204800,
        storageUrl: 'oss://private/resumes/demo.pdf',
        downloadUrl: '/api/v1/materials/attachment-demo-1/enterprise',
        uploadedAt: '2026-06-30T10:00:00.000Z',
      },
    ],
    completenessScore: 80,
    missingRequiredFields: ['workExperienceOrEducation'],
    updatedAt: now,
    currentAddress: {
      address: '杭州市西湖区暖益路 88 号',
      longitude: 120.123456,
      latitude: 30.123456,
      coordinateSystem: 'BD-09',
    },
  };
}

function createDemoApplication(
  resume: ResumeRecord,
  input: {
    applicationId: string;
    companyId: string;
    companyName: string;
    jobId: string;
    jobTitle: string;
    status: ApplicationStatus;
    submittedAt: string;
    updatedAt: string;
  },
): ApplicationRecord {
  return {
    applicationId: input.applicationId,
    userId: resume.userId,
    companyId: input.companyId,
    companyName: input.companyName,
    jobId: input.jobId,
    jobGroupId: 'job-group-demo-1',
    jobTitle: input.jobTitle,
    jobSnapshot: createDemoJobSnapshot(input),
    resumeSnapshotId: `resume-snapshot-${input.applicationId}`,
    resumeSnapshot: resume,
    status: input.status,
    statusSource: 'system',
    sourceOperator: 'system',
    submittedAt: input.submittedAt,
    updatedAt: input.updatedAt,
    statusHistory: [
      {
        historyId: 'application-history-demo-1',
        toStatus: input.status,
        sourceType: 'system',
        operatorId: 'system',
        remark: '求职者投递职位',
        createdAt: input.submittedAt,
      },
    ],
  };
}

function createDemoJobSnapshot(input: { jobId: string; companyId: string; companyName: string; jobTitle: string; updatedAt: string }) {
  return {
    jobId: input.jobId,
    title: input.jobTitle,
    companyId: input.companyId,
    companyName: input.companyName,
    salaryMode: 'range' as const,
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '经验不限',
    educationRequirement: '学历不限',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '暖益路 88 号',
    latitude: 30.123456,
    longitude: 120.123456,
    coordinateSystem: 'BD-09' as const,
    publishedAt: input.updatedAt,
    updatedAt: input.updatedAt,
  };
}

function createDemoLead(
  application: ApplicationRecord,
  input: { leadId: string; leadStatus: DeliveryLeadStatus; priority?: 'normal' | 'high' },
): ApplicationLeadRecord {
  return {
    leadId: input.leadId,
    applicationId: application.applicationId,
    source: 'candidate_apply',
    userId: application.userId,
    candidateName: application.resumeSnapshot.basicInfo.name,
    candidateMobileMasked: maskMobile(application.resumeSnapshot.basicInfo.mobile),
    companyId: application.companyId,
    companyName: application.companyName,
    jobId: application.jobId,
    jobTitle: application.jobTitle,
    applicationStatus: application.status,
    leadStatus: input.leadStatus,
    statusStartedAt: application.updatedAt,
    priority: input.priority ?? 'normal',
    createdAt: application.submittedAt,
    updatedAt: application.updatedAt,
    followRecords: [],
  };
}

export class ResumeLeadRepository implements ResumeLeadRepositoryPort {
  private readonly resumes = new Map<string, ResumeRecord>();
  private readonly jobs = new Map<string, ApplicationJobRecord>();
  private readonly applications = new Map<string, ApplicationRecord>();
  private readonly interviews = new Map<string, ApplicationInterviewRecord>();
  private readonly leads = new Map<string, ApplicationLeadRecord>();

  constructor() {
    const jobs: ApplicationJobRecord[] = [
      {
        jobId: 'job-demo-1',
        jobGroupId: 'job-group-demo-1',
        companyId: 'company-demo-1',
        companyName: '暖益科技有限公司',
        title: '客服专员',
        status: JobStatus.Published,
        snapshot: createDemoJobSnapshot({ jobId: 'job-demo-1', companyId: 'company-demo-1', companyName: '暖益科技有限公司', jobTitle: '客服专员', updatedAt: now }),
      },
      {
        jobId: 'job-demo-2',
        jobGroupId: 'job-group-demo-2',
        companyId: 'company-demo-1',
        companyName: '暖益科技有限公司',
        title: '行政专员',
        status: JobStatus.Published,
        snapshot: createDemoJobSnapshot({ jobId: 'job-demo-2', companyId: 'company-demo-1', companyName: '暖益科技有限公司', jobTitle: '行政专员', updatedAt: now }),
      },
      {
        jobId: 'job-demo-3',
        jobGroupId: 'job-group-demo-3',
        companyId: 'company-demo-1',
        companyName: '暖益科技有限公司',
        title: '运营助理',
        status: JobStatus.Published,
        snapshot: createDemoJobSnapshot({ jobId: 'job-demo-3', companyId: 'company-demo-1', companyName: '暖益科技有限公司', jobTitle: '运营助理', updatedAt: now }),
      },
      {
        jobId: 'job-demo-offline',
        jobGroupId: 'job-group-demo-offline',
        companyId: 'company-demo-1',
        companyName: '暖益科技有限公司',
        title: '已下架职位',
        status: JobStatus.Offline,
        snapshot: createDemoJobSnapshot({ jobId: 'job-demo-offline', companyId: 'company-demo-1', companyName: '暖益科技有限公司', jobTitle: '已下架职位', updatedAt: now }),
      },
    ];
    const rows = [
      {
        resume: createDemoResume({
          resumeId: 'resume-demo-1',
          userId: 'user-demo-1',
          name: '林小暖',
          mobile: '13812345678',
          wechat: 'linxiaonuan',
          highestEducation: '大专',
          workYears: '3-5年',
          expectationTitle: '客服专员',
          city: '杭州市',
        }),
        application: {
          applicationId: 'application-demo-1',
          companyId: 'company-demo-1',
          companyName: '暖益科技有限公司',
          jobId: 'job-demo-1',
          jobTitle: '客服专员',
          status: ApplicationStatus.Submitted,
          submittedAt: '2026-07-01T08:30:00.000Z',
          updatedAt: '2026-07-01T09:00:00.000Z',
        },
        lead: { leadId: 'lead-demo-1', leadStatus: DeliveryLeadStatus.PendingAssignment },
      },
      {
        resume: {
          ...createDemoResume({
            resumeId: 'resume-realname-required',
            userId: 'user-realname-required',
            name: '待实名用户',
            mobile: '13900002222',
            highestEducation: '大专',
            workYears: '1-3年',
            expectationTitle: '客服专员',
            city: '杭州市',
          }),
          basicInfo: {
            mobile: '13900002222',
            gender: '女',
            birthMonth: '1992-02',
            highestEducation: '大专',
            workYears: '1-3年',
          },
          completenessScore: 100,
          missingRequiredFields: [],
        } satisfies ResumeRecord,
      },
      {
        resume: {
          ...createDemoResume({
            resumeId: 'resume-disability-required',
            userId: 'user-disability-required',
            name: '待认证用户',
            mobile: '13900003333',
            highestEducation: '大专',
            workYears: '1-3年',
            expectationTitle: '客服专员',
            city: '杭州市',
          }),
          completenessScore: 100,
          missingRequiredFields: [],
          disabilityInfo: {
            disabilityType: '肢体残疾',
            disabilityLevel: '三级',
            disabilityAuthStatus: 'platform_pending',
            disabilityCertificateNumber: '330106199202021234',
          },
        } satisfies ResumeRecord,
      },
      {
        resume: createDemoResume({
          resumeId: 'resume-demo-2',
          userId: 'user-demo-2',
          name: '周小益',
          mobile: '13922223333',
          highestEducation: '本科',
          workYears: '5-10年',
          expectationTitle: '行政专员',
          city: '宁波市',
        }),
        application: {
          applicationId: 'application-demo-2',
          companyId: 'company-demo-1',
          companyName: '暖益科技有限公司',
          jobId: 'job-demo-2',
          jobTitle: '行政专员',
          status: ApplicationStatus.Viewed,
          submittedAt: '2026-06-30T08:30:00.000Z',
          updatedAt: '2026-07-01T10:00:00.000Z',
        },
        lead: { leadId: 'lead-demo-2', leadStatus: DeliveryLeadStatus.PendingFollow },
      },
      {
        resume: createDemoResume({
          resumeId: 'resume-demo-3',
          userId: 'user-demo-3',
          name: '林小暖',
          mobile: '13812345678',
          highestEducation: '高中',
          workYears: '1-3年',
          expectationTitle: '运营助理',
          city: '杭州市',
        }),
        application: {
          applicationId: 'application-demo-3',
          companyId: 'company-demo-1',
          companyName: '暖益科技有限公司',
          jobId: 'job-demo-3',
          jobTitle: '运营助理',
          status: ApplicationStatus.Viewed,
          submittedAt: '2026-07-02T08:30:00.000Z',
          updatedAt: '2026-07-02T09:00:00.000Z',
        },
        lead: { leadId: 'lead-demo-3', leadStatus: DeliveryLeadStatus.Following, priority: 'high' as const },
      },
    ];
    const applyReadyResume = createDemoResume({
      resumeId: 'resume-apply-ready',
      userId: 'user-apply-ready',
      name: '许新暖',
      mobile: '13900001111',
      highestEducation: '本科',
      workYears: '3-5年',
      expectationTitle: '客服专员',
      city: '杭州市',
    });
    const completedApplyReadyResume: ResumeRecord = {
      ...applyReadyResume,
      experienceSummary: {
        ...applyReadyResume.experienceSummary,
        educationExperiences: [
          {
            school: '杭州职业技术学院',
            degree: '本科',
            major: '电子商务',
          },
        ],
      },
      completenessScore: 100,
      missingRequiredFields: [],
    };
    const incompleteButAuthenticatedResume: ResumeRecord = {
      ...completedApplyReadyResume,
      userId: 'user-new-query',
      resumeId: 'resume-new-query',
      missingRequiredFields: ['jobExpectations', 'workCity', 'workExperienceOrEducation'],
      completenessScore: 45,
      basicInfo: {
        name: '待完善简历用户',
        mobile: '13900004444',
        gender: '女',
        birthMonth: '1994-04',
        highestEducation: '大专',
        workYears: '1-3年',
      },
      disabilityInfo: {
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        disabilityAuthStatus: 'approved',
        disabilityCertificateNumber: '330106199404041234',
      },
      jobExpectations: [],
      experienceSummary: {
        educationExperiences: [],
        workExperiences: [],
        skills: [],
      },
    };

    for (const job of jobs) {
      this.jobs.set(job.jobId, job);
    }

    for (const row of rows) {
      this.resumes.set(row.resume.userId, row.resume);

      if (!row.application || !row.lead) {
        continue;
      }

      const application = createDemoApplication(row.resume, row.application);
      const lead = createDemoLead(application, row.lead);

      this.applications.set(application.applicationId, application);
      this.leads.set(lead.leadId, lead);
    }
    this.resumes.set(completedApplyReadyResume.userId, completedApplyReadyResume);
    this.resumes.set(incompleteButAuthenticatedResume.userId, incompleteButAuthenticatedResume);
  }

  getResumeByUserId(userId: string): ResumeRecord | null {
    return this.resumes.get(userId) ?? null;
  }

  saveResume(resume: ResumeRecord): ResumeRecord {
    this.resumes.set(resume.userId, resume);
    return resume;
  }

  saveResumeAttachment(userId: string, input: SaveResumeAttachmentInput): ResumeRecord {
    const current = this.getResumeByUserId(userId);
    if (!current) {
      throw new Error('Resume not found');
    }
    const attachmentId = input.attachmentId;

    const updated: ResumeRecord = {
      ...current,
      attachments: [
        {
          attachmentId,
          fileName: input.fileName,
          fileType: input.fileType,
          fileSize: input.fileSize,
          storageUrl: input.fileUrl,
          downloadUrl: `/api/v1/materials/${encodeURIComponent(attachmentId)}/enterprise`,
          uploadedAt: new Date().toISOString(),
        },
        ...current.attachments,
      ],
      updatedAt: new Date().toISOString(),
    };

    this.resumes.set(userId, updated);
    return updated;
  }

  getApplicationJobById(jobId: string): ApplicationJobRecord | null {
    return this.jobs.get(jobId) ?? null;
  }

  findApplicationByUserAndJob(userId: string, jobId: string): ApplicationRecord | null {
    return (
      [...this.applications.values()].find((application) => application.userId === userId && application.jobId === jobId) ??
      null
    );
  }

  saveApplication(application: ApplicationRecord): ApplicationRecord {
    this.applications.set(application.applicationId, application);

    return application;
  }

  listApplications(): ApplicationRecord[] {
    return [...this.applications.values()]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  getApplicationById(applicationId: string): ApplicationRecord | null {
    return this.applications.get(applicationId) ?? null;
  }

  saveInterview(interview: ApplicationInterviewRecord): ApplicationInterviewRecord {
    this.interviews.set(interview.interviewId, interview);

    return interview;
  }

  getInterviewById(interviewId: string): ApplicationInterviewRecord | null {
    return this.interviews.get(interviewId) ?? null;
  }

  getEnterpriseInterviewReadModel(companyId: string, interviewId: string): InterviewReadModel | null {
    const model = this.getInterviewReadModel(interviewId);

    return model?.application.companyId === companyId ? model : null;
  }

  listEnterpriseInterviewReadModels(companyId: string, filter: InterviewReadFilter): InterviewReadModel[] {
    return this.listInterviewReadModels(filter)
      .filter(({ application }) => application.companyId === companyId);
  }

  getCandidateInterviewReadModel(userId: string, interviewId: string): InterviewReadModel | null {
    const model = this.getInterviewReadModel(interviewId);

    return model?.application.userId === userId ? model : null;
  }

  listCandidateInterviewReadModels(userId: string, filter: InterviewReadFilter): InterviewReadModel[] {
    return this.listInterviewReadModels(filter)
      .filter(({ application }) => application.userId === userId);
  }

  listInterviews(): ApplicationInterviewRecord[] {
    return [...this.interviews.values()]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  listInterviewsByApplicationId(applicationId: string): ApplicationInterviewRecord[] {
    return [...this.interviews.values()]
      .filter((interview) => interview.applicationId === applicationId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  saveLead(lead: ApplicationLeadRecord): ApplicationLeadRecord {
    this.leads.set(lead.leadId, lead);

    return lead;
  }

  listLeads(): ApplicationLeadRecord[] {
    return [...this.leads.values()].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  getLeadById(leadId: string): ApplicationLeadRecord | null {
    return this.leads.get(leadId) ?? null;
  }

  getLeadByApplicationId(applicationId: string): ApplicationLeadRecord | null {
    return [...this.leads.values()].find((lead) => lead.applicationId === applicationId) ?? null;
  }

  private getInterviewReadModel(interviewId: string): InterviewReadModel | null {
    const interview = this.interviews.get(interviewId);

    if (!interview) {
      return null;
    }

    const application = this.applications.get(interview.applicationId);

    return application ? { interview, application } : null;
  }

  private listInterviewReadModels(filter: InterviewReadFilter): InterviewReadModel[] {
    return [...this.interviews.values()]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .map((interview) => this.getInterviewReadModel(interview.interviewId))
      .filter((model): model is InterviewReadModel => Boolean(model))
      .filter((model) => matchesInterviewReadFilter(model, filter));
  }
}

function matchesInterviewReadFilter(model: InterviewReadModel, filter: InterviewReadFilter): boolean {
  return (
    (!filter.status || model.interview.status === filter.status) &&
    (!filter.statusGroup || isExceptionInterviewStatus(model.interview.status)) &&
    (!filter.method || model.interview.interviewMethod?.toLowerCase() === filter.method) &&
    matchesDateRange(model.interview.interviewTime, filter.startDate, filter.endDate) &&
    matchesKeyword(filter.keyword, [
      model.interview.interviewId,
      model.application.applicationId,
      model.application.jobTitle,
      model.application.companyName,
      model.application.resumeSnapshot.basicInfo.name,
      model.application.resumeSnapshot.basicInfo.mobile,
      model.interview.interviewMethod,
      model.interview.interviewLink,
      model.interview.interviewLocation,
      model.interview.contactName,
      model.interview.contactMobile,
      model.interview.remark,
    ])
  );
}

function isExceptionInterviewStatus(status: ApplicationInterviewRecord['status']): boolean {
  return (
    status === InterviewStatus.Rejected ||
    status === InterviewStatus.Cancelled ||
    status === InterviewStatus.Expired
  );
}

function matchesDateRange(value: string | undefined, startDate?: string, endDate?: string): boolean {
  if (!startDate && !endDate) return true;
  if (!value) return false;
  const day = value.slice(0, 10);
  return (!startDate || day >= startDate) && (!endDate || day <= endDate);
}

function matchesKeyword(keyword: string | undefined, values: Array<string | undefined>): boolean {
  const normalized = keyword?.trim().toLowerCase();

  return !normalized || values.some((value) => value?.toLowerCase().includes(normalized));
}

function maskMobile(mobile?: string): string | undefined {
  if (!mobile || mobile.length < 7) {
    return mobile;
  }

  return `${mobile.slice(0, 3)}****${mobile.slice(-4)}`;
}
