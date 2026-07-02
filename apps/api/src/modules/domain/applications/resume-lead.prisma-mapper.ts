import type { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import type {
  ApplicationRecord,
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
  resumeSnapshotId: string;
  resumeSnapshot: ResumeRecord;
  status: string;
  statusSource: 'enterprise' | 'platform' | 'system';
  sourceOperator: string | null;
  submittedAt: PrismaDateLike;
  viewedAt: PrismaDateLike | null;
  updatedAt: PrismaDateLike;
  statusHistory: PrismaApplicationStatusHistoryRowLike[];
}

export interface PrismaInterviewReadRowLike {
  id: string;
  applicationId: string;
  status: string;
  interviewTime: PrismaDateLike | null;
  interviewMethod: string | null;
  interviewAddress: string | null;
  contactName: string | null;
  contactMobile: string | null;
  remark: string | null;
  createdAt: PrismaDateLike;
  updatedAt: PrismaDateLike;
  statusHistory: PrismaInterviewStatusHistoryRowLike[];
  application: PrismaApplicationReadRowLike;
}

export type PrismaInterviewReadWhereInput = Record<string, unknown>;

export const interviewReadPrismaInclude = {
  application: {
    include: {
      statusHistory: true,
    },
  },
  statusHistory: true,
};

export const interviewReadPrismaOrderBy = { updatedAt: 'desc' } as const;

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

export function mapPrismaInterviewReadRowToReadModel(row: PrismaInterviewReadRowLike): InterviewReadModel {
  return {
    interview: {
      interviewId: row.id,
      applicationId: row.applicationId,
      status: row.status as InterviewStatus,
      interviewTime: toIsoStringOrUndefined(row.interviewTime),
      interviewMethod: row.interviewMethod ?? undefined,
      interviewAddress: row.interviewAddress ?? undefined,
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

function buildInterviewReadWhere(
  scope: { companyId: string } | { userId: string },
  filter: InterviewReadFilter,
): PrismaInterviewReadWhereInput {
  const where: PrismaInterviewReadWhereInput = {
    application: {
      ...scope,
    },
  };
  const keyword = filter.keyword?.trim();

  if (filter.status) {
    where.status = filter.status;
  }

  if (keyword) {
    where.OR = [
      { id: { contains: keyword, mode: 'insensitive' } },
      { interviewMethod: { contains: keyword, mode: 'insensitive' } },
      { interviewAddress: { contains: keyword, mode: 'insensitive' } },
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
  scope: { companyId: string } | { userId: string },
  interviewId: string,
): PrismaInterviewReadWhereInput {
  return {
    id: interviewId,
    application: {
      ...scope,
    },
  };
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
    resumeSnapshotId: row.resumeSnapshotId,
    resumeSnapshot: row.resumeSnapshot,
    status: row.status as ApplicationStatus,
    statusSource: row.statusSource,
    sourceOperator: row.sourceOperator ?? undefined,
    submittedAt: toIsoString(row.submittedAt),
    viewedAt: toIsoStringOrUndefined(row.viewedAt),
    updatedAt: toIsoString(row.updatedAt),
    statusHistory: row.statusHistory.map(mapApplicationStatusHistoryRow),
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
