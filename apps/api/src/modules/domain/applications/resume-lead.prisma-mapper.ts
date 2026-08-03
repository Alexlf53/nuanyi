import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import type {
  AdminApplicationLeadQueryDto,
  ApplicationLeadSource,
  DeliveryLeadStatus,
  EnterpriseCandidateQueryDto,
  EnterpriseApplicationQueryDto,
} from '@nuanyi/shared-kernel';
import type {
  ApplicationRecord,
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationStatusHistoryRecord,
  InterviewReadFilter,
  InterviewReadModel,
  InterviewStatusHistoryRecord,
  ResumeRecord,
} from './resume-lead.contracts';

type PrismaDateLike = Date | string;

export interface PrismaApplicationStatusHistoryRowLike {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  sourceType: 'enterprise' | 'platform' | 'system';
  operatorId: string | null;
  remark: string | null;
  createdAt: PrismaDateLike;
}

export interface PrismaInterviewStatusHistoryRowLike {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
  operatorId: string | null;
  remark: string | null;
  createdAt: PrismaDateLike;
}

export interface PrismaApplicationReadRowLike {
  id: string;
  userId: string;
  companyId: string;
  companyName: string;
  jobId: string;
  jobGroupId: string;
  jobTitle: string;
  jobSnapshot: ApplicationRecord['jobSnapshot'];
  resumeSnapshotId: string;
  resumeSnapshot: ResumeRecord;
  status: string;
  statusSource: 'enterprise' | 'platform' | 'system';
  sourceOperator: string | null;
  submittedAt: PrismaDateLike;
  viewedAt: PrismaDateLike | null;
  updatedAt: PrismaDateLike;
  statusHistory: PrismaApplicationStatusHistoryRowLike[];
  resumeAttachments?: Array<{
    id: string;
    resumeId: string;
    userId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    fileUrl: string;
    uploadedAt: PrismaDateLike;
  }>;
  interviews?: Array<Omit<PrismaInterviewReadRowLike, 'application'>>;
}

export interface PrismaInterviewReadRowLike {
  id: string;
  applicationId: string;
  status: string;
  interviewTime: PrismaDateLike | null;
  interviewMethod: string | null;
  interviewLink: string | null;
  interviewLocation: string | null;
  contactName: string | null;
  contactMobile: string | null;
  remark: string | null;
  createdAt: PrismaDateLike;
  updatedAt: PrismaDateLike;
  statusHistory: PrismaInterviewStatusHistoryRowLike[];
  application: PrismaApplicationReadRowLike;
}

export interface PrismaApplicationLeadFollowRecordRowLike {
  id: string;
  contactTarget: 'candidate' | 'enterprise';
  contactResult: string;
  note: string | null;
  demandTags: string[];
  nextFollowAt: PrismaDateLike | null;
  operatorId: string;
  createdAt: PrismaDateLike;
}

export interface PrismaApplicationLeadReadRowLike {
  id: string;
  applicationId: string;
  source: string;
  userId: string;
  candidateName: string | null;
  candidateMobileMasked: string | null;
  companyId: string;
  companyName: string;
  jobId: string;
  jobTitle: string;
  applicationStatus: string;
  leadStatus: string;
  statusStartedAt: PrismaDateLike;
  assignedTo: string | null;
  assignedStaffId: string | null;
  nextFollowAt: PrismaDateLike | null;
  timeoutType: string | null;
  priority: 'normal' | 'high';
  latestRemark: string | null;
  completionReason: string | null;
  createdAt: PrismaDateLike;
  updatedAt: PrismaDateLike;
  followRecords: PrismaApplicationLeadFollowRecordRowLike[];
  application: PrismaApplicationReadRowLike;
}

export type PrismaInterviewReadWhereInput = Record<string, unknown>;
export type PrismaApplicationReadWhereInput = Record<string, unknown>;
export type PrismaApplicationLeadReadWhereInput = Record<string, unknown>;

export const interviewReadPrismaInclude = {
  application: {
    include: {
      statusHistory: true,
    },
  },
  statusHistory: true,
};

export const interviewReadPrismaOrderBy = { updatedAt: 'desc' } as const;

export const applicationLeadReadPrismaInclude = {
  application: {
    include: {
      statusHistory: true,
      interviews: {
        take: 1,
        orderBy: { updatedAt: 'desc' },
        include: { statusHistory: true },
      },
    },
  },
  followRecords: true,
};

export const applicationLeadReadPrismaOrderBy = { updatedAt: 'desc' } as const;

export const applicationReadPrismaInclude = {
  resumeAttachments: true,
  statusHistory: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
  interviews: {
    take: 1,
    orderBy: { updatedAt: 'desc' },
    include: { statusHistory: true },
  },
};

export const applicationReadPrismaOrderBy = { updatedAt: 'desc' } as const;

const EXCEPTION_INTERVIEW_STATUSES: readonly InterviewStatus[] = [
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
];

export function buildEnterpriseInterviewReadWhere(
  companyId: string,
  filter: InterviewReadFilter,
): PrismaInterviewReadWhereInput {
  return buildInterviewReadWhere({ companyId }, filter);
}

export function buildEnterpriseInterviewReadDetailWhere(
  companyId: string,
  interviewId: string,
): PrismaInterviewReadWhereInput {
  return buildInterviewReadDetailWhere({ companyId }, interviewId);
}

export function buildCandidateInterviewReadWhere(
  userId: string,
  filter: InterviewReadFilter,
): PrismaInterviewReadWhereInput {
  return buildInterviewReadWhere({ userId }, filter);
}

export function buildCandidateInterviewReadDetailWhere(userId: string, interviewId: string): PrismaInterviewReadWhereInput {
  return buildInterviewReadDetailWhere({ userId }, interviewId);
}

export function buildAdminInterviewReadWhere(filter: InterviewReadFilter): PrismaInterviewReadWhereInput {
  return buildInterviewReadWhere(undefined, filter);
}

export function buildAdminInterviewReadDetailWhere(interviewId: string): PrismaInterviewReadWhereInput {
  return buildInterviewReadDetailWhere(undefined, interviewId);
}

export function mapPrismaInterviewReadRowToReadModel(row: PrismaInterviewReadRowLike): InterviewReadModel {
  return {
    interview: {
      interviewId: row.id,
      applicationId: row.applicationId,
      status: row.status as InterviewStatus,
      interviewTime: toIsoStringOrUndefined(row.interviewTime),
      interviewMethod: row.interviewMethod ?? undefined,
      interviewLink: row.interviewLink ?? undefined,
      interviewLocation: row.interviewLocation ?? undefined,
      contactName: row.contactName ?? undefined,
      contactMobile: row.contactMobile ?? undefined,
      remark: row.remark ?? undefined,
      statusHistory: row.statusHistory.map(mapInterviewStatusHistoryRow),
      createdAt: toIsoString(row.createdAt),
      updatedAt: toIsoString(row.updatedAt),
    },
    application: mapApplicationReadRow(row.application),
  };
}

export function attachInterviewStatusHistoryOperatorNames(
  model: InterviewReadModel,
  operatorNames: ReadonlyMap<string, string>,
): InterviewReadModel {
  return {
    ...model,
    interview: {
      ...model.interview,
      statusHistory: model.interview.statusHistory.map((history) => {
        const operatorName = history.operatorId === 'system' ? '系统' : history.operatorId ? operatorNames.get(history.operatorId) : undefined;
        return operatorName ? { ...history, operatorName } : history;
      }),
    },
  };
}

export function buildEnterpriseApplicationReadWhere(
  companyId: string,
  filter: EnterpriseApplicationQueryDto,
): PrismaApplicationReadWhereInput {
  const where: PrismaApplicationReadWhereInput = {
    companyId,
  };
  const keyword = filter.keyword?.trim();
  const candidateName = filter.candidateName?.trim();
  const jobTitle = filter.jobTitle?.trim();
  const status = filter.status?.trim();
  const experience = (filter.resumeExperience ?? filter.experience)?.trim();
  const education = (filter.resumeEducation ?? filter.education)?.trim();
  const and: PrismaApplicationReadWhereInput[] = [];

  if (keyword) {
    and.push({
      OR: [
        { id: { contains: keyword, mode: 'insensitive' } },
        { jobTitle: { contains: keyword, mode: 'insensitive' } },
        { companyName: { contains: keyword, mode: 'insensitive' } },
        { resumeSnapshot: { path: ['basicInfo', 'name'], string_contains: keyword } },
        { resumeSnapshot: { path: ['basicInfo', 'mobile'], string_contains: keyword } },
      ],
    });
  }

  if (candidateName) {
    and.push({
      resumeSnapshot: { path: ['basicInfo', 'name'], string_contains: candidateName },
    });
  }

  if (jobTitle) {
    and.push({ jobTitle: { contains: jobTitle, mode: 'insensitive' } });
  }

  if (status) {
    and.push({ status });
  }

  if (experience) {
    and.push({
      resumeSnapshot: { path: ['basicInfo', 'workYears'], equals: experience },
    });
  }

  if (education) {
    and.push({
      resumeSnapshot: { path: ['basicInfo', 'highestEducation'], equals: education },
    });
  }

  if (and.length > 0) {
    where.AND = and;
  }

  return where;
}

export function buildEnterpriseCandidateReadWhere(
  companyId: string,
  filter: EnterpriseCandidateQueryDto,
): PrismaApplicationReadWhereInput {
  const keyword = filter.keyword?.trim();
  if (!keyword) {
    return { companyId };
  }

  return {
    companyId,
    OR: [
      { resumeSnapshot: { path: ['basicInfo', 'name'], string_contains: keyword } },
      { resumeSnapshot: { path: ['basicInfo', 'mobile'], string_contains: keyword } },
      { resumeSnapshot: { path: ['basicInfo', 'highestEducation'], string_contains: keyword } },
      { resumeSnapshot: { path: ['basicInfo', 'workYears'], string_contains: keyword } },
      { resumeSnapshot: { path: ['jobExpectations'], string_contains: keyword } },
    ],
  };
}

export function buildEnterpriseApplicationReadDetailWhere(
  companyId: string,
  applicationId: string,
): PrismaApplicationReadWhereInput {
  return {
    id: applicationId,
    companyId,
  };
}

export function buildCandidateApplicationReadWhere(userId: string, dateRange: { startDate?: string; endDate?: string } = {}): PrismaApplicationReadWhereInput {
  return { userId, ...(dateRange.startDate || dateRange.endDate ? { submittedAt: toPrismaDateRange(dateRange.startDate, dateRange.endDate) } : {}) };
}

function toPrismaDateRange(startDate?: string, endDate?: string) {
  const end = endDate ? new Date(`${endDate}T00:00:00.000Z`) : undefined;
  if (end) end.setUTCDate(end.getUTCDate() + 1);
  return { ...(startDate ? { gte: new Date(`${startDate}T00:00:00.000Z`) } : {}), ...(end ? { lt: end } : {}) };
}

export function buildCandidateApplicationReadDetailWhere(
  userId: string,
  applicationId: string,
): PrismaApplicationReadWhereInput {
  return {
    id: applicationId,
    userId,
  };
}

export function mapPrismaApplicationReadRowToRecord(row: PrismaApplicationReadRowLike): ApplicationRecord {
  return mapApplicationReadRow(row);
}

export function buildAdminApplicationLeadReadWhere(
  filter: AdminApplicationLeadQueryDto,
  now = new Date(),
): PrismaApplicationLeadReadWhereInput {
  const and: PrismaApplicationLeadReadWhereInput[] = [];
  const keyword = filter.keyword?.trim();
  const candidateNameOrMobile = filter.candidateNameOrMobile?.trim();
  const companyName = filter.companyName?.trim();
  const jobTitle = filter.jobTitle?.trim();
  const city = filter.city?.trim();

  if (keyword) {
    and.push({
      OR: [
        { candidateName: { contains: keyword, mode: 'insensitive' } },
        { candidateMobileMasked: { contains: keyword, mode: 'insensitive' } },
        { companyName: { contains: keyword, mode: 'insensitive' } },
        { jobTitle: { contains: keyword, mode: 'insensitive' } },
        {
          application: {
            OR: [
              { resumeSnapshot: { path: ['basicInfo', 'name'], string_contains: keyword } },
              { resumeSnapshot: { path: ['basicInfo', 'mobile'], string_contains: keyword } },
            ],
          },
        },
      ],
    });
  }

  if (candidateNameOrMobile) {
    and.push({
      OR: [
        { candidateName: { contains: candidateNameOrMobile, mode: 'insensitive' } },
        { candidateMobileMasked: { contains: candidateNameOrMobile, mode: 'insensitive' } },
        {
          application: {
            resumeSnapshot: { path: ['basicInfo', 'mobile'], string_contains: candidateNameOrMobile },
          },
        },
      ],
    });
  }

  if (companyName) {
    and.push({ companyName: { contains: companyName, mode: 'insensitive' } });
  }

  if (jobTitle) {
    and.push({ jobTitle: { contains: jobTitle, mode: 'insensitive' } });
  }

  if (filter.status) {
    and.push({
      OR: [
        { leadStatus: filter.status },
        { applicationStatus: filter.status },
      ],
    });
  }

  if (city) {
    and.push({
      application: {
        resumeSnapshot: { path: ['jobExpectations'], array_contains: [{ cities: [city] }] },
      },
    });
  }

  if (filter.submittedFrom) {
    and.push({ createdAt: { gte: filter.submittedFrom } });
  }

  if (filter.submittedTo) {
    and.push({ createdAt: { lte: filter.submittedTo } });
  }

  if (filter.slaStatus === 'overdue') {
    and.push({
      applicationStatus: { in: [ApplicationStatus.Submitted, ApplicationStatus.Viewed] },
      statusStartedAt: { lt: new Date(now.getTime() - 48 * 60 * 60 * 1000) },
    });
  }

  return and.length > 0 ? { AND: and } : {};
}

export function buildAdminApplicationLeadReadDetailWhere(leadId: string): PrismaApplicationLeadReadWhereInput {
  return { id: leadId };
}

export function mapPrismaApplicationLeadReadRowToReadModel(row: PrismaApplicationLeadReadRowLike): {
  lead: ApplicationLeadRecord;
  application: ApplicationRecord;
} {
  return {
    lead: {
      leadId: row.id,
      applicationId: row.applicationId,
      source: row.source as ApplicationLeadSource,
      userId: row.userId,
      candidateName: row.candidateName ?? undefined,
      candidateMobileMasked: row.candidateMobileMasked ?? undefined,
      companyId: row.companyId,
      companyName: row.companyName,
      jobId: row.jobId,
      jobTitle: row.jobTitle,
      applicationStatus: row.applicationStatus as ApplicationStatus,
      leadStatus: row.leadStatus as DeliveryLeadStatus,
      statusStartedAt: toIsoString(row.statusStartedAt),
      assignedTo: row.assignedTo ?? undefined,
      assignedStaffId: row.assignedStaffId ?? undefined,
      nextFollowAt: toIsoStringOrUndefined(row.nextFollowAt),
      timeoutType: row.timeoutType ?? undefined,
      priority: row.priority,
      latestRemark: row.latestRemark ?? undefined,
      completionReason: row.completionReason ?? undefined,
      createdAt: toIsoString(row.createdAt),
      updatedAt: toIsoString(row.updatedAt),
      followRecords: row.followRecords.map((followRecord) => ({
        followId: followRecord.id,
        contactTarget: followRecord.contactTarget,
        contactResult: followRecord.contactResult,
        note: followRecord.note ?? undefined,
        demandTags: followRecord.demandTags,
        nextFollowAt: toIsoStringOrUndefined(followRecord.nextFollowAt),
        operatorId: followRecord.operatorId,
        createdAt: toIsoString(followRecord.createdAt),
      })),
    },
    application: mapApplicationReadRow(row.application),
  };
}

export function attachLeadFollowOperatorNames(
  model: { lead: ApplicationLeadRecord; application: ApplicationRecord },
  operatorNames: ReadonlyMap<string, string>,
): { lead: ApplicationLeadRecord; application: ApplicationRecord } {
  return {
    ...model,
    lead: {
      ...model.lead,
      followRecords: model.lead.followRecords.map((followRecord) => {
        if (followRecord.operatorId === 'system') {
          return { ...followRecord, operatorName: '系统' };
        }
        const operatorName = operatorNames.get(followRecord.operatorId);
        return operatorName ? { ...followRecord, operatorName } : followRecord;
      }),
    },
  };
}

function buildInterviewReadWhere(
  scope: { companyId: string } | { userId: string } | undefined,
  filter: InterviewReadFilter,
): PrismaInterviewReadWhereInput {
  const where: PrismaInterviewReadWhereInput = {};
  const keyword = filter.keyword?.trim();

  if (scope) {
    where.application = {
      ...scope,
    };
  }

  if (filter.status) {
    where.status = filter.status;
  } else if (filter.statusGroup === 'exception') {
    where.status = { in: EXCEPTION_INTERVIEW_STATUSES };
  }

  if (filter.method) {
    where.interviewMethod = filter.method;
  }
  if (filter.startDate || filter.endDate) {
    where.interviewTime = toPrismaDateRange(filter.startDate, filter.endDate);
  }

  if (keyword) {
    where.OR = [
      { id: { contains: keyword, mode: 'insensitive' } },
      { interviewMethod: { contains: keyword, mode: 'insensitive' } },
      { interviewLink: { contains: keyword, mode: 'insensitive' } },
      { interviewLocation: { contains: keyword, mode: 'insensitive' } },
      { contactName: { contains: keyword, mode: 'insensitive' } },
      { contactMobile: { contains: keyword, mode: 'insensitive' } },
      { remark: { contains: keyword, mode: 'insensitive' } },
      {
        application: {
          OR: [
            { id: { contains: keyword, mode: 'insensitive' } },
            { jobTitle: { contains: keyword, mode: 'insensitive' } },
            { companyName: { contains: keyword, mode: 'insensitive' } },
            { resumeSnapshot: { path: ['basicInfo', 'name'], string_contains: keyword } },
            { resumeSnapshot: { path: ['basicInfo', 'mobile'], string_contains: keyword } },
          ],
        },
      },
    ];
  }

  return where;
}

function buildInterviewReadDetailWhere(
  scope: { companyId: string } | { userId: string } | undefined,
  interviewId: string,
): PrismaInterviewReadWhereInput {
  if (scope) {
    return {
      id: interviewId,
      application: {
        ...scope,
      },
    };
  }

  return { id: interviewId };
}

function mapApplicationReadRow(row: PrismaApplicationReadRowLike): ApplicationRecord {
  return {
    applicationId: row.id,
    userId: row.userId,
    companyId: row.companyId,
    companyName: row.companyName,
    jobId: row.jobId,
    jobGroupId: row.jobGroupId,
    jobTitle: row.jobTitle,
    jobSnapshot: row.jobSnapshot,
    resumeSnapshotId: row.resumeSnapshotId,
    resumeSnapshot: {
      ...row.resumeSnapshot,
      attachments:
        row.resumeAttachments?.map((attachment) => ({
          attachmentId: attachment.id,
          fileName: attachment.fileName,
          fileType: attachment.fileType,
          fileSize: attachment.fileSize,
          storageUrl: attachment.fileUrl,
          downloadUrl: `/api/v1/materials/${encodeURIComponent(attachment.id)}/enterprise`,
          uploadedAt: toIsoString(attachment.uploadedAt),
        })) ?? row.resumeSnapshot.attachments,
    },
    status: row.status as ApplicationStatus,
    statusSource: row.statusSource,
    sourceOperator: row.sourceOperator ?? undefined,
    submittedAt: toIsoString(row.submittedAt),
    viewedAt: toIsoStringOrUndefined(row.viewedAt),
    updatedAt: toIsoString(row.updatedAt),
    statusHistory: row.statusHistory.map(mapApplicationStatusHistoryRow),
    ...(row.interviews?.[0] ? { latestInterview: mapApplicationInterviewReadRow(row.interviews[0]) } : {}),
  };
}

function mapApplicationInterviewReadRow(row: Omit<PrismaInterviewReadRowLike, 'application'>): ApplicationInterviewRecord {
  return {
    interviewId: row.id,
    applicationId: row.applicationId,
    status: row.status as InterviewStatus,
    interviewTime: toIsoStringOrUndefined(row.interviewTime),
    interviewMethod: row.interviewMethod ?? undefined,
    interviewLink: row.interviewLink ?? undefined,
    interviewLocation: row.interviewLocation ?? undefined,
    contactName: row.contactName ?? undefined,
    contactMobile: row.contactMobile ?? undefined,
    remark: row.remark ?? undefined,
    statusHistory: row.statusHistory.map(mapInterviewStatusHistoryRow),
    createdAt: toIsoString(row.createdAt),
    updatedAt: toIsoString(row.updatedAt),
  };
}

function mapApplicationStatusHistoryRow(row: PrismaApplicationStatusHistoryRowLike): ApplicationStatusHistoryRecord {
  return {
    historyId: row.id,
    fromStatus: row.fromStatus ? (row.fromStatus as ApplicationStatus) : undefined,
    toStatus: row.toStatus as ApplicationStatus,
    sourceType: row.sourceType,
    operatorId: row.operatorId ?? undefined,
    remark: row.remark ?? undefined,
    createdAt: toIsoString(row.createdAt),
  };
}

function mapInterviewStatusHistoryRow(row: PrismaInterviewStatusHistoryRowLike): InterviewStatusHistoryRecord {
  return {
    historyId: row.id,
    fromStatus: row.fromStatus ? (row.fromStatus as InterviewStatus) : undefined,
    toStatus: row.toStatus as InterviewStatus,
    sourceType: row.sourceType,
    operatorId: row.operatorId ?? undefined,
    remark: row.remark ?? undefined,
    createdAt: toIsoString(row.createdAt),
  };
}

function toIsoStringOrUndefined(value: PrismaDateLike | null): string | undefined {
  return value ? toIsoString(value) : undefined;
}

function toIsoString(value: PrismaDateLike): string {
  return value instanceof Date ? value.toISOString() : value;
}
