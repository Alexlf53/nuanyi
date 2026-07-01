import { ApplicationStatus, DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import {
  ApplicationLeadRecord,
  ApplicationRecord,
  ResumeLeadRepositoryPort,
  ResumeRecord,
} from './resume-lead.contracts';

const now = '2026-07-01T09:00:00.000Z';

function createDemoResume(): ResumeRecord {
  return {
    resumeId: 'resume-demo-1',
    userId: 'user-demo-1',
    basicInfo: {
      name: '林小暖',
      mobile: '13812345678',
      gender: '女',
      birthMonth: '1990-01',
      highestEducation: '大专',
      workYears: '3年',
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
        title: '客服专员',
        cities: ['杭州市'],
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
        fileName: '林小暖-简历.pdf',
        fileType: 'application/pdf',
        fileSize: 204800,
        storageUrl: 'oss://private/resumes/demo.pdf',
        uploadedAt: '2026-06-30T10:00:00.000Z',
      },
    ],
    completenessScore: 80,
    missingRequiredFields: ['workExperienceOrEducation'],
    updatedAt: now,
  };
}

function createDemoApplication(resume: ResumeRecord): ApplicationRecord {
  return {
    applicationId: 'application-demo-1',
    userId: resume.userId,
    companyId: 'company-demo-1',
    companyName: '暖益科技有限公司',
    jobId: 'job-demo-1',
    jobGroupId: 'job-group-demo-1',
    jobTitle: '客服专员',
    resumeSnapshotId: 'resume-snapshot-demo-1',
    resumeSnapshot: resume,
    status: ApplicationStatus.Submitted,
    statusSource: 'system',
    sourceOperator: 'system',
    submittedAt: '2026-07-01T08:30:00.000Z',
    updatedAt: now,
    statusHistory: [
      {
        historyId: 'application-history-demo-1',
        toStatus: ApplicationStatus.Submitted,
        sourceType: 'system',
        operatorId: 'system',
        remark: '求职者投递职位',
        createdAt: '2026-07-01T08:30:00.000Z',
      },
    ],
  };
}

function createDemoLead(application: ApplicationRecord): ApplicationLeadRecord {
  return {
    leadId: 'lead-demo-1',
    applicationId: application.applicationId,
    userId: application.userId,
    candidateName: application.resumeSnapshot.basicInfo.name,
    candidateMobileMasked: '138****5678',
    companyId: application.companyId,
    companyName: application.companyName,
    jobId: application.jobId,
    jobTitle: application.jobTitle,
    applicationStatus: application.status,
    leadStatus: DeliveryLeadStatus.New,
    priority: 'normal',
    createdAt: application.submittedAt,
    updatedAt: application.updatedAt,
    followRecords: [],
  };
}

export class ResumeLeadRepository implements ResumeLeadRepositoryPort {
  private readonly resumes = new Map<string, ResumeRecord>();
  private readonly applications = new Map<string, ApplicationRecord>();
  private readonly leads = new Map<string, ApplicationLeadRecord>();

  constructor() {
    const resume = createDemoResume();
    const application = createDemoApplication(resume);
    const lead = createDemoLead(application);

    this.resumes.set(resume.userId, resume);
    this.applications.set(application.applicationId, application);
    this.leads.set(lead.leadId, lead);
  }

  getResumeByUserId(userId: string): ResumeRecord | null {
    return this.resumes.get(userId) ?? null;
  }

  saveResume(resume: ResumeRecord): ResumeRecord {
    this.resumes.set(resume.userId, resume);
    return resume;
  }

  listApplicationsByCompany(companyId: string): ApplicationRecord[] {
    return [...this.applications.values()]
      .filter((application) => application.companyId === companyId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  getApplicationById(applicationId: string): ApplicationRecord | null {
    return this.applications.get(applicationId) ?? null;
  }

  listLeads(): ApplicationLeadRecord[] {
    return [...this.leads.values()].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  getLeadById(leadId: string): ApplicationLeadRecord | null {
    return this.leads.get(leadId) ?? null;
  }
}
