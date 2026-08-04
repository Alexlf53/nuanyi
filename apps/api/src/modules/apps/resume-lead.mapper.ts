import {
  getEnterpriseApplicationAvailableActions,
  MiniappProfileAvatarDto,
} from '@nuanyi/shared-kernel';
import {
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  ResumeRecord,
} from '../domain/applications/resume-lead.contracts';

export function maskMobile(mobile?: string): string | undefined {
  if (!mobile || mobile.length < 7) {
    return mobile;
  }

  return `${mobile.slice(0, 3)}****${mobile.slice(-4)}`;
}

export function maskContactValue(value?: string): string | undefined {
  return value ? `${value.slice(0, 3)}${'*'.repeat(Math.max(value.length - 3, 0))}` : undefined;
}

export function toPublicResume(
  resume: ResumeRecord,
  avatar: MiniappProfileAvatarDto | null = null,
) {
  return {
    resumeId: resume.resumeId,
    userId: resume.userId,
    avatar,
    basicInfo: {
      name: resume.basicInfo.name,
      mobile: resume.basicInfo.mobile,
      wechat: resume.basicInfo.wechat,
      gender: resume.basicInfo.gender,
      birthMonth: resume.basicInfo.birthMonth,
      highestEducation: resume.basicInfo.highestEducation,
      workYears: resume.basicInfo.workYears,
    },
    disabilityInfo: {
      disabilityType: resume.disabilityInfo.disabilityType,
      disabilityLevel: resume.disabilityInfo.disabilityLevel,
      disabilityAuthStatus: resume.disabilityInfo.disabilityAuthStatus,
    },
    jobExpectations: resume.jobExpectations,
    experienceSummary: resume.experienceSummary,
    personalAdvantage: resume.personalAdvantage,
    accessibilityTags: resume.accessibilityTags,
    attachments: resume.attachments.map((attachment) => ({
      attachmentId: attachment.attachmentId,
      fileName: attachment.fileName,
      fileType: attachment.fileType,
      fileSize: attachment.fileSize,
      uploadedAt: attachment.uploadedAt,
      downloadUrl: attachment.downloadUrl,
    })),
    completion: {
      score: resume.completenessScore,
      missingItems: resume.missingRequiredFields,
    },
    completenessScore: resume.completenessScore,
    missingRequiredFields: resume.missingRequiredFields,
    updatedAt: resume.updatedAt,
  };
}

export function toMaskedResumeSnapshot(resume: ResumeRecord) {
  return {
    resumeId: resume.resumeId,
    userId: resume.userId,
    name: resume.basicInfo.name,
    mobileMasked: maskMobile(resume.basicInfo.mobile),
    basicInfo: {
      name: resume.basicInfo.name,
      mobileMasked: maskMobile(resume.basicInfo.mobile),
      wechat: maskContactValue(resume.basicInfo.wechat),
      gender: resume.basicInfo.gender,
      birthMonth: resume.basicInfo.birthMonth,
      highestEducation: resume.basicInfo.highestEducation,
      workYears: resume.basicInfo.workYears,
    },
    disabilityInfo: {
      disabilityType: resume.disabilityInfo.disabilityType,
      disabilityLevel: resume.disabilityInfo.disabilityLevel,
      disabilityAuthStatus: resume.disabilityInfo.disabilityAuthStatus,
    },
    jobExpectations: resume.jobExpectations,
    experienceSummary: resume.experienceSummary,
    accessibilityTags: resume.accessibilityTags,
    completenessScore: resume.completenessScore,
    missingRequiredFields: resume.missingRequiredFields,
    updatedAt: resume.updatedAt,
  };
}

export function toEnterpriseApplicationListItem(
  application: ApplicationRecord,
) {
  return {
    applicationId: application.applicationId,
    job: {
      jobId: application.jobId,
      jobGroupId: application.jobGroupId,
      title: application.jobTitle,
    },
    resumeSummary: {
      userId: application.userId,
      name: application.resumeSnapshot.basicInfo.name,
      mobileMasked: maskMobile(application.resumeSnapshot.basicInfo.mobile),
      highestEducation: application.resumeSnapshot.basicInfo.highestEducation,
      workYears: application.resumeSnapshot.basicInfo.workYears,
      jobExpectationTitle: application.resumeSnapshot.jobExpectations[0]?.title,
      cities: application.resumeSnapshot.jobExpectations[0]?.cities ?? [],
    },
    status: application.status,
    statusSource: application.statusSource,
    availableActions: getEnterpriseApplicationAvailableActions(
      application.status,
    ),
    interviewResultSummary: toInterviewResultSummary(
      application.latestInterview,
    ),
    submittedAt: application.submittedAt,
    updatedAt: application.updatedAt,
  };
}

export function toEnterpriseApplicationDetail(
  application: ApplicationRecord,
  avatarUrl?: string,
  operatorNames: ReadonlyMap<string, string> = new Map(),
) {
  const masked = toMaskedResumeSnapshot(application.resumeSnapshot);
  return {
    ...toEnterpriseApplicationListItem(application),
    company: {
      companyId: application.companyId,
      companyName: application.companyName,
    },
    resumeSnapshot: {
      ...masked,
      basicInfo: {
        ...masked.basicInfo,
        mobile: maskContactValue(application.resumeSnapshot.basicInfo.mobile),
        ...(avatarUrl ? { avatarUrl } : {}),
      },
      attachments: application.resumeSnapshot.attachments.map((attachment) => ({
        attachmentId: attachment.attachmentId,
        fileName: attachment.fileName,
        fileType: attachment.fileType,
        fileSize: attachment.fileSize,
        uploadedAt: attachment.uploadedAt,
        downloadUrl: attachment.downloadUrl,
      })),
    },
    statusHistory: application.statusHistory.map((history) => ({
      ...history,
      ...(history.operatorId && operatorNames.has(history.operatorId)
        ? { operatorName: operatorNames.get(history.operatorId) }
        : {}),
    })),
    viewedAt: application.viewedAt,
  };
}

export function toEnterpriseApplicationActionResult(
  application: ApplicationRecord,
  interview?: ApplicationInterviewRecord,
) {
  return {
    ...toEnterpriseApplicationDetail(application),
    interview,
  };
}

export function toMiniappApplicationListItem(application: ApplicationRecord) {
  return {
    applicationId: application.applicationId,
    status: application.status,
    submittedAt: application.submittedAt,
    updatedAt: application.updatedAt,
    interviewResultSummary: toInterviewResultSummary(
      application.latestInterview,
    ),
    job: application.jobSnapshot,
    company: {
      companyId: application.companyId,
      companyName: application.companyName,
    },
    resumeSnapshot: {
      resumeSnapshotId: application.resumeSnapshotId,
      resumeId: application.resumeSnapshot.resumeId,
      completion: {
        score: application.resumeSnapshot.completenessScore,
        missingItems: application.resumeSnapshot.missingRequiredFields,
      },
    },
  };
}

function toInterviewResultSummary(
  interview: ApplicationInterviewRecord | undefined,
) {
  if (
    !interview ||
    (interview.status !== 'passed' && interview.status !== 'not_passed')
  ) {
    return undefined;
  }

  return {
    interviewId: interview.interviewId,
    status: interview.status,
    concludedAt: interview.updatedAt,
    remark: interview.remark,
  };
}

export function toMiniappApplicationDetail(application: ApplicationRecord) {
  const interviewHistory = application.latestInterview?.statusHistory.map((history) => ({
    historyId: history.historyId,
    fromStatus: history.fromStatus,
    toStatus: history.toStatus,
    sourceType: history.sourceType,
    ...(history.operatorName ? { operatorName: history.operatorName } : {}),
    ...(history.sourceType === 'candidate' && application.resumeSnapshot.basicInfo.name
      ? { operatorName: application.resumeSnapshot.basicInfo.name }
      : {}),
    remark: history.remark,
    createdAt: history.createdAt,
  })) ?? [];
  const statusHistory = [...application.statusHistory.map((history) => ({
    historyId: history.historyId,
    fromStatus: history.fromStatus,
    toStatus: history.toStatus,
    sourceType: history.sourceType,
    operatorName: history.operatorName,
    remark: history.remark,
    createdAt: history.createdAt,
  })), ...interviewHistory].sort((left, right) => left.createdAt.localeCompare(right.createdAt));

  return {
    ...toMiniappApplicationListItem(application),
    ...(application.latestInterview ? {
      interview: {
        interviewId: application.latestInterview.interviewId,
        status: application.latestInterview.status,
        interviewTime: application.latestInterview.interviewTime,
        interviewMethod: application.latestInterview.interviewMethod,
        interviewLink: application.latestInterview.interviewLink,
        interviewLocation: application.latestInterview.interviewLocation,
        contactName: application.latestInterview.contactName,
        contactMobile: application.latestInterview.contactMobile,
        remark: application.latestInterview.remark,
        updatedAt: application.latestInterview.updatedAt,
      },
    } : {}),
    statusHistory,
  };
}

export function toInterviewActionResult(interview: ApplicationInterviewRecord) {
  return {
    interview: toInterviewOutput(interview),
  };
}

export function toReinviteInterviewResult(
  previousInterview: ApplicationInterviewRecord,
  interview: ApplicationInterviewRecord,
) {
  return {
    previousInterview: toInterviewOutput(previousInterview),
    interview: toInterviewOutput(interview),
  };
}

function toInterviewOutput(interview: ApplicationInterviewRecord) {
  return {
    ...interview,
    statusHistory: interview.statusHistory.map(({ operatorId: _, ...history }) => history),
  };
}

export function toEnterpriseInterviewListItem(input: {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}) {
  return {
    ...toInterviewReadBase(input.interview, input.application),
    candidate: {
      userId: input.application.userId,
      name: input.application.resumeSnapshot.basicInfo.name,
      mobileMasked: maskMobile(
        input.application.resumeSnapshot.basicInfo.mobile,
      ),
    },
  };
}

export function toEnterpriseInterviewDetail(input: {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}) {
  return {
    ...toEnterpriseInterviewListItem(input),
    resumeSnapshot: toMaskedResumeSnapshot(input.application.resumeSnapshot),
  };
}

export function toMiniappInterviewListItem(input: {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}) {
  return {
    ...toInterviewReadBase(input.interview, input.application),
    job: input.application.jobSnapshot,
  };
}

export function toMiniappInterviewDetail(input: {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}) {
  return toMiniappInterviewListItem(input);
}

export function toAdminInterviewListItem(input: {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}) {
  return {
    ...toEnterpriseInterviewListItem(input),
    latestRemark:
      input.interview.followRecords?.at(-1)?.note ?? input.interview.remark,
  };
}

export function toAdminInterviewDetail(input: {
  interview: ApplicationInterviewRecord;
  application: ApplicationRecord;
}) {
  const resumeSnapshot = toMaskedResumeSnapshot(input.application.resumeSnapshot);

  return {
    ...toAdminInterviewListItem(input),
    candidate: {
      userId: input.application.userId,
      name: input.application.resumeSnapshot.basicInfo.name,
      mobileMasked: maskMobile(input.application.resumeSnapshot.basicInfo.mobile),
      mobile: input.application.resumeSnapshot.basicInfo.mobile,
    },
    resumeSnapshot: {
      ...resumeSnapshot,
      basicInfo: {
        ...resumeSnapshot.basicInfo,
        mobile: input.application.resumeSnapshot.basicInfo.mobile,
        wechat: input.application.resumeSnapshot.basicInfo.wechat,
      },
    },
    followRecords: input.interview.followRecords ?? [],
  };
}

export function toEnterpriseCandidateListItem(resume: ResumeRecord) {
  const firstExpectation = resume.jobExpectations[0];
  const attachment = resume.attachments.find((item) => item.fileName);
  return {
    candidateId: resume.userId,
    candidateName: resume.basicInfo.name,
    maskedMobile: maskMobile(resume.basicInfo.mobile),
    city: firstExpectation?.cities[0],
    highestEducation: resume.basicInfo.highestEducation,
    workYears: resume.basicInfo.workYears,
    expectedPosition: firstExpectation?.title,
    expectedCity: firstExpectation?.cities[0],
    expectedSalary: firstExpectation?.salaryExpectation,
    certificationStatus: resume.disabilityInfo.disabilityAuthStatus,
    attachmentResumeName: attachment?.fileName,
  };
}

export function toEnterpriseCandidateDetail(resume: ResumeRecord) {
  const attachment = resume.attachments.find((item) => item.downloadUrl);
  return {
    ...toEnterpriseCandidateListItem(resume),
    mobile: maskContactValue(resume.basicInfo.mobile),
    wechat: maskContactValue(resume.basicInfo.wechat),
    disabilityInfo: {
      disabilityType: resume.disabilityInfo.disabilityType,
      disabilityLevel: resume.disabilityInfo.disabilityLevel,
      disabilityAuthStatus: resume.disabilityInfo.disabilityAuthStatus,
    },
    accessibilityTags: resume.accessibilityTags,
    skills: resume.experienceSummary.skills,
    educationSummary: resume.experienceSummary.educationExperiences.map(
      (item) =>
        [item.school, item.degree, item.major].filter(Boolean).join(' / '),
    ),
    workSummary: resume.experienceSummary.workExperiences.map((item) =>
      [item.company, item.title].filter(Boolean).join(' / '),
    ),
    detailContactNote: resume.disabilityInfo.disabilityAuthStatus
      ? '联系方式仅供企业沟通候选人使用'
      : undefined,
    attachmentResumeUrl: attachment?.downloadUrl,
  };
}

export function toAdminLeadListItem(lead: ApplicationLeadRecord) {
  return {
    leadId: lead.leadId,
    applicationId: lead.applicationId,
    source: lead.source,
    candidate: {
      userId: lead.userId,
      name: lead.candidateName,
      mobileMasked: lead.candidateMobileMasked,
    },
    company: {
      companyId: lead.companyId,
      companyName: lead.companyName,
    },
    job: {
      jobId: lead.jobId,
      title: lead.jobTitle,
    },
    applicationStatus: lead.applicationStatus,
    leadStatus: lead.leadStatus,
    statusStartedAt: lead.statusStartedAt,
    statusDurationDays: calculateStatusDurationDays(lead.statusStartedAt),
    assignedTo: lead.assignedTo ?? lead.assignedStaffId,
    assignedStaffId: lead.assignedStaffId,
    nextFollowAt: lead.nextFollowAt,
    timeoutType: lead.timeoutType,
    priority: lead.priority,
    latestRemark: lead.latestRemark,
    completionReason: lead.completionReason,
    latestUpdatedAt: lead.updatedAt,
    createdAt: lead.createdAt,
  };
}

export function toAdminLeadDetail(
  lead: ApplicationLeadRecord,
  application: ApplicationRecord,
) {
  return {
    ...toAdminLeadListItem(lead),
    resumeSummary: toMaskedResumeSnapshot(application.resumeSnapshot),
    statusHistory: application.statusHistory,
    followRecords: lead.followRecords.map(toLeadFollowRecord),
    followUpRecords: lead.followRecords.map(toLeadFollowRecord),
    latestInterview: application.latestInterview
      ? {
          interviewId: application.latestInterview.interviewId,
          applicationId: application.latestInterview.applicationId,
          status: application.latestInterview.status,
          interviewTime: application.latestInterview.interviewTime,
          interviewMethod: application.latestInterview.interviewMethod,
          interviewLink: application.latestInterview.interviewLink,
          interviewLocation: application.latestInterview.interviewLocation,
          contactName: application.latestInterview.contactName,
          contactMobile: application.latestInterview.contactMobile,
          remark: application.latestInterview.remark,
          statusHistory: application.latestInterview.statusHistory.map(({ operatorId: _, ...history }) => history),
          createdAt: application.latestInterview.createdAt,
          updatedAt: application.latestInterview.updatedAt,
        }
      : undefined,
  };
}

function toLeadFollowRecord(record: ApplicationLeadRecord['followRecords'][number]) {
  const { operatorId: _, ...followRecord } = record;
  return followRecord;
}

function toInterviewReadBase(
  interview: ApplicationInterviewRecord,
  application: ApplicationRecord,
) {
  return {
    interviewId: interview.interviewId,
    applicationId: interview.applicationId,
    status: interview.status,
    interviewTime: interview.interviewTime,
    interviewMethod: interview.interviewMethod,
    interviewLink: interview.interviewLink,
    interviewLocation: interview.interviewLocation,
    contactName: interview.contactName,
    contactMobile: interview.contactMobile,
    remark: interview.remark,
    statusHistory: interview.statusHistory.map((history) => ({
      historyId: history.historyId,
      fromStatus: history.fromStatus,
      toStatus: history.toStatus,
      sourceType: history.sourceType,
      ...(history.operatorName ? { operatorName: history.operatorName } : {}),
      ...(history.sourceType === 'candidate' && application.resumeSnapshot.basicInfo.name
        ? { operatorName: application.resumeSnapshot.basicInfo.name }
        : {}),
      remark: history.remark,
      createdAt: history.createdAt,
    })),
    createdAt: interview.createdAt,
    updatedAt: interview.updatedAt,
    scheduledAt: interview.interviewTime,
    contactMethod: interview.interviewMethod,
    contactPhone: interview.contactMobile,
    job: {
      jobId: application.jobId,
      jobGroupId: application.jobGroupId,
      title: application.jobTitle,
    },
    company: {
      companyId: application.companyId,
      companyName: application.companyName,
    },
  };
}

function calculateStatusDurationDays(statusStartedAt: string): number {
  const startedAt = Date.parse(statusStartedAt);

  if (!Number.isFinite(startedAt)) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - startedAt) / 86_400_000));
}
