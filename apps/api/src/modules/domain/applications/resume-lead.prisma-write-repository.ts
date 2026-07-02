import {
  ApplicationLeadRecord,
  ApplicationRecord,
} from './resume-lead.contracts';

export const RESUME_LEAD_PRISMA_WRITE_REPOSITORY = Symbol('RESUME_LEAD_PRISMA_WRITE_REPOSITORY');

export interface ResumeLeadPrismaWriteTransaction {
  application: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  applicationStatusHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  applicationLead: {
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

function isResumeLeadPrismaWriteClient(value: unknown): value is ResumeLeadPrismaWriteClient {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as {
    $transaction?: unknown;
    application?: unknown;
    applicationStatusHistory?: unknown;
    applicationLead?: unknown;
  };

  return (
    typeof candidate.$transaction === 'function' &&
    hasCreateDelegate(candidate.application) &&
    hasCreateDelegate(candidate.applicationStatusHistory) &&
    hasCreateDelegate(candidate.applicationLead)
  );
}

function hasCreateDelegate(value: unknown): value is { create(args: Record<string, unknown>): Promise<unknown> } {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    typeof (value as { create?: unknown }).create === 'function'
  );
}
