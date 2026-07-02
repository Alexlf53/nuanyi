import {
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
} from './resume-lead.contracts';

export const RESUME_LEAD_PRISMA_WRITE_REPOSITORY = Symbol('RESUME_LEAD_PRISMA_WRITE_REPOSITORY');

export interface ResumeLeadPrismaWriteTransaction {
  application: {
    create(args: Record<string, unknown>): Promise<unknown>;
    update(args: Record<string, unknown>): Promise<unknown>;
  };
  applicationStatusHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  applicationLead: {
    create(args: Record<string, unknown>): Promise<unknown>;
    updateMany(args: Record<string, unknown>): Promise<unknown>;
  };
  interview: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  interviewStatusHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
}

export interface ResumeLeadPrismaWriteClient extends ResumeLeadPrismaWriteTransaction {
  $transaction<T>(callback: (tx: ResumeLeadPrismaWriteTransaction) => Promise<T>): Promise<T>;
}

export interface ResumeLeadPrismaWriteRepositoryPort {
  createApplicationWithLead(input: {
    application: ApplicationRecord;
    lead: ApplicationLeadRecord;
  }): Promise<{ application: ApplicationRecord; lead: ApplicationLeadRecord }>;
  updateApplicationStatus(input: { application: ApplicationRecord }): Promise<ApplicationRecord>;
  inviteEnterpriseApplicationInterview(input: {
    application: ApplicationRecord;
    interview: ApplicationInterviewRecord;
  }): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }>;
}

export class ResumeLeadPrismaWriteRepository implements ResumeLeadPrismaWriteRepositoryPort {
  constructor(private readonly prisma: ResumeLeadPrismaWriteClient) {}

  async createApplicationWithLead(input: {
    application: ApplicationRecord;
    lead: ApplicationLeadRecord;
  }): Promise<{ application: ApplicationRecord; lead: ApplicationLeadRecord }> {
    await this.prisma.$transaction(async (tx) => {
      await tx.application.create({
        data: toApplicationCreateData(input.application),
      });
      for (const history of input.application.statusHistory) {
        await tx.applicationStatusHistory.create({
          data: {
            id: history.historyId,
            applicationId: input.application.applicationId,
            fromStatus: history.fromStatus ?? null,
            toStatus: history.toStatus,
            sourceType: history.sourceType,
            operatorId: history.operatorId ?? null,
            remark: history.remark ?? null,
            createdAt: history.createdAt,
          },
        });
      }
      await tx.applicationLead.create({
        data: toApplicationLeadCreateData(input.lead),
      });
    });

    return input;
  }

  async updateApplicationStatus(input: { application: ApplicationRecord }): Promise<ApplicationRecord> {
    await this.prisma.$transaction(async (tx) => {
      await tx.application.update({
        where: { id: input.application.applicationId },
        data: toApplicationStatusUpdateData(input.application),
      });
      await tx.applicationStatusHistory.create({
        data: toLatestApplicationStatusHistoryCreateData(input.application),
      });
      await tx.applicationLead.updateMany({
        where: { applicationId: input.application.applicationId },
        data: toApplicationLeadStatusUpdateData(input.application),
      });
    });

    return input.application;
  }

  async inviteEnterpriseApplicationInterview(input: {
    application: ApplicationRecord;
    interview: ApplicationInterviewRecord;
  }): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }> {
    await this.prisma.$transaction(async (tx) => {
      await tx.application.update({
        where: { id: input.application.applicationId },
        data: toApplicationStatusUpdateData(input.application),
      });
      await tx.applicationStatusHistory.create({
        data: toLatestApplicationStatusHistoryCreateData(input.application),
      });
      await tx.applicationLead.updateMany({
        where: { applicationId: input.application.applicationId },
        data: toApplicationLeadStatusUpdateData(input.application),
      });
      await tx.interview.create({
        data: toInterviewCreateData(input.interview),
      });
      await tx.interviewStatusHistory.create({
        data: toLatestInterviewStatusHistoryCreateData(input.interview),
      });
    });

    return input;
  }
}

export function createResumeLeadWriteRepositoryProvider(
  prisma: ResumeLeadPrismaWriteClient | undefined,
): ResumeLeadPrismaWriteRepositoryPort | null {
  return prisma ? new ResumeLeadPrismaWriteRepository(prisma) : null;
}

export function createResumeLeadWriteRepositoryProviderFromUnknown(
  prisma: unknown,
): ResumeLeadPrismaWriteRepositoryPort | null {
  return isResumeLeadPrismaWriteClient(prisma) ? createResumeLeadWriteRepositoryProvider(prisma) : null;
}

function toApplicationCreateData(application: ApplicationRecord): Record<string, unknown> {
  return {
    id: application.applicationId,
    userId: application.userId,
    companyId: application.companyId,
    companyName: application.companyName,
    jobId: application.jobId,
    jobGroupId: application.jobGroupId,
    jobTitle: application.jobTitle,
    resumeSnapshotId: application.resumeSnapshotId,
    resumeSnapshot: application.resumeSnapshot,
    status: application.status,
    statusSource: application.statusSource,
    sourceOperator: application.sourceOperator ?? null,
    submittedAt: application.submittedAt,
    viewedAt: application.viewedAt ?? null,
    updatedAt: application.updatedAt,
  };
}

function toApplicationLeadCreateData(lead: ApplicationLeadRecord): Record<string, unknown> {
  return {
    id: lead.leadId,
    applicationId: lead.applicationId,
    source: lead.source,
    userId: lead.userId,
    candidateName: lead.candidateName ?? null,
    candidateMobileMasked: lead.candidateMobileMasked ?? null,
    companyId: lead.companyId,
    companyName: lead.companyName,
    jobId: lead.jobId,
    jobTitle: lead.jobTitle,
    applicationStatus: lead.applicationStatus,
    leadStatus: lead.leadStatus,
    statusStartedAt: lead.statusStartedAt,
    assignedTo: lead.assignedTo ?? null,
    assignedStaffId: lead.assignedStaffId ?? null,
    nextFollowAt: lead.nextFollowAt ?? null,
    timeoutType: lead.timeoutType ?? null,
    priority: lead.priority,
    latestRemark: lead.latestRemark ?? null,
    completionReason: lead.completionReason ?? null,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
  };
}

function toApplicationStatusUpdateData(application: ApplicationRecord): Record<string, unknown> {
  return {
    status: application.status,
    statusSource: application.statusSource,
    sourceOperator: application.sourceOperator ?? null,
    viewedAt: application.viewedAt ?? null,
    updatedAt: application.updatedAt,
  };
}

function toApplicationLeadStatusUpdateData(application: ApplicationRecord): Record<string, unknown> {
  return {
    applicationStatus: application.status,
    updatedAt: application.updatedAt,
  };
}

function toLatestApplicationStatusHistoryCreateData(application: ApplicationRecord): Record<string, unknown> {
  const history = application.statusHistory.at(-1);

  if (!history) {
    throw new Error('Application status history is required');
  }

  return {
    id: history.historyId,
    applicationId: application.applicationId,
    fromStatus: history.fromStatus ?? null,
    toStatus: history.toStatus,
    sourceType: history.sourceType,
    operatorId: history.operatorId ?? null,
    remark: history.remark ?? null,
    createdAt: history.createdAt,
  };
}

function toInterviewCreateData(interview: ApplicationInterviewRecord): Record<string, unknown> {
  return {
    id: interview.interviewId,
    applicationId: interview.applicationId,
    roundIndex: getInterviewRoundIndex(interview.interviewId),
    status: interview.status,
    interviewTime: interview.interviewTime ?? null,
    interviewMethod: interview.interviewMethod ?? null,
    interviewAddress: interview.interviewAddress ?? null,
    contactName: interview.contactName ?? null,
    contactMobile: interview.contactMobile ?? null,
    remark: interview.remark ?? null,
    createdBy: interview.statusHistory.at(0)?.operatorId ?? null,
    updatedBy: interview.statusHistory.at(-1)?.operatorId ?? null,
    createdAt: interview.createdAt,
    updatedAt: interview.updatedAt,
  };
}

function toLatestInterviewStatusHistoryCreateData(interview: ApplicationInterviewRecord): Record<string, unknown> {
  const history = interview.statusHistory.at(-1);

  if (!history) {
    throw new Error('Interview status history is required');
  }

  return {
    id: history.historyId,
    interviewId: interview.interviewId,
    fromStatus: history.fromStatus ?? null,
    toStatus: history.toStatus,
    sourceType: history.sourceType,
    operatorId: history.operatorId ?? null,
    remark: history.remark ?? null,
    createdAt: history.createdAt,
  };
}

function getInterviewRoundIndex(interviewId: string): number {
  const roundIndex = Number(interviewId.split('-').at(-1));

  return Number.isFinite(roundIndex) && roundIndex > 0 ? roundIndex : 1;
}

function isResumeLeadPrismaWriteClient(value: unknown): value is ResumeLeadPrismaWriteClient {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as {
    $transaction?: unknown;
    application?: unknown;
    applicationStatusHistory?: unknown;
    applicationLead?: unknown;
    interview?: unknown;
    interviewStatusHistory?: unknown;
  };

  return (
    typeof candidate.$transaction === 'function' &&
    hasCreateAndUpdateDelegate(candidate.application) &&
    hasCreateDelegate(candidate.applicationStatusHistory) &&
    hasCreateAndUpdateManyDelegate(candidate.applicationLead) &&
    hasCreateDelegate(candidate.interview) &&
    hasCreateDelegate(candidate.interviewStatusHistory)
  );
}

function hasCreateDelegate(value: unknown): value is { create(args: Record<string, unknown>): Promise<unknown> } {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    typeof (value as { create?: unknown }).create === 'function'
  );
}

function hasCreateAndUpdateDelegate(
  value: unknown,
): value is {
  create(args: Record<string, unknown>): Promise<unknown>;
  update(args: Record<string, unknown>): Promise<unknown>;
} {
  return hasCreateDelegate(value) && typeof (value as { update?: unknown }).update === 'function';
}

function hasCreateAndUpdateManyDelegate(
  value: unknown,
): value is {
  create(args: Record<string, unknown>): Promise<unknown>;
  updateMany(args: Record<string, unknown>): Promise<unknown>;
} {
  return hasCreateDelegate(value) && typeof (value as { updateMany?: unknown }).updateMany === 'function';
}
