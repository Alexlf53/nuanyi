import { DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import type {
  MarketingContactLeadFollowRecord,
  MarketingContactLeadListQuery,
  MarketingContactLeadListResult,
  MarketingContactLeadRecord,
  MarketingContactLeadRepositoryPort,
  MarketingContactLeadStatus,
} from './marketing-contact-lead.contracts';

export const MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY = Symbol(
  'MARKETING_CONTACT_LEAD_PRISMA_REPOSITORY',
);

type PrismaMarketingContactLeadRow = {
  id: string;
  identity: string;
  status: string;
  phone: string;
  companyName: string | null;
  contactName: string | null;
  position: string | null;
  jobseekerName: string | null;
  selfJobSeeking: string | null;
  disabilityType: string | null;
  disabilityLevel: string | null;
  hasCertificate: boolean | null;
  assignedTo: string | null;
  assignedStaffId: string | null;
  latestRemark: string | null;
  completionReason: string | null;
  statusStartedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  followRecords: PrismaMarketingContactLeadFollowRow[];
};

type PrismaMarketingContactLeadFollowRow = {
  id: string;
  contactTarget: string;
  contactResult: string;
  note: string | null;
  nextFollowAt: Date | null;
  operatorId: string;
  createdAt: Date;
};

interface PrismaMarketingContactLeadTransaction {
  marketingContactLead: {
    update(args: Record<string, unknown>): Promise<unknown>;
  };
  marketingContactLeadFollowRecord: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
}

type PrismaMarketingContactLeadClient = {
  marketingContactLead: {
    create(args: Record<string, unknown>): Promise<unknown>;
    findMany(args: Record<string, unknown>): Promise<unknown[]>;
    findFirst(args: Record<string, unknown>): Promise<unknown | null>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(
      args: Record<string, unknown>,
    ): Promise<Array<{ status: string; _count: { _all: number } }>>;
  };
  $transaction<T>(
    callback: (tx: PrismaMarketingContactLeadTransaction) => Promise<T>,
  ): Promise<T>;
};

const include = {
  followRecords: {
    orderBy: { createdAt: 'desc' },
  },
} as const;

export class MarketingContactLeadPrismaRepository implements MarketingContactLeadRepositoryPort {
  constructor(private readonly prisma: PrismaMarketingContactLeadClient) {}

  create(
    lead: MarketingContactLeadRecord,
  ): Promise<MarketingContactLeadRecord> {
    return this.prisma.marketingContactLead
      .create({
        data: toLeadCreateData(lead),
        include,
      })
      .then((row) => mapLeadRow(row as PrismaMarketingContactLeadRow));
  }

  async list(
    query: MarketingContactLeadListQuery,
  ): Promise<MarketingContactLeadListResult> {
    const baseWhere = createWhere({ ...query, status: undefined });
    const where = createWhere(query);
    const [rows, totalItems, statusRows] = await Promise.all([
      this.prisma.marketingContactLead.findMany({
        where,
        include,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.marketingContactLead.count({ where }),
      this.prisma.marketingContactLead.groupBy({
        by: ['status'],
        where: baseWhere,
        _count: { _all: true },
      }),
    ]);

    return {
      items: rows.map((row) =>
        mapLeadRow(row as PrismaMarketingContactLeadRow),
      ),
      totalItems,
      statusCounts: toStatusCounts(statusRows),
    };
  }

  getById(leadId: string): Promise<MarketingContactLeadRecord | null> {
    return this.prisma.marketingContactLead
      .findFirst({
        where: { id: leadId },
        include,
      })
      .then((row) =>
        row ? mapLeadRow(row as PrismaMarketingContactLeadRow) : null,
      );
  }

  async update(
    lead: MarketingContactLeadRecord,
    followRecord?: MarketingContactLeadFollowRecord,
  ): Promise<MarketingContactLeadRecord> {
    await this.prisma.$transaction(async (tx) => {
      await tx.marketingContactLead.update({
        where: { id: lead.leadId },
        data: toLeadUpdateData(lead),
      });
      if (followRecord) {
        await tx.marketingContactLeadFollowRecord.create({
          data: toFollowRecordCreateData(lead.leadId, followRecord),
        });
      }
    });

    const refreshed = await this.getById(lead.leadId);
    if (!refreshed) throw new Error('Marketing contact lead not found');
    return refreshed;
  }
}

export function createMarketingContactLeadPrismaRepository(
  prisma: PrismaMarketingContactLeadClient | null | undefined,
): MarketingContactLeadRepositoryPort | null {
  return prisma ? new MarketingContactLeadPrismaRepository(prisma) : null;
}

export function createMarketingContactLeadPrismaRepositoryFromUnknown(
  prisma: unknown,
): MarketingContactLeadRepositoryPort | null {
  if (!isMarketingContactLeadPrismaClient(prisma)) {
    return null;
  }

  return new MarketingContactLeadPrismaRepository(prisma);
}

function mapLeadRow(
  row: PrismaMarketingContactLeadRow,
): MarketingContactLeadRecord {
  return {
    leadId: row.id,
    identity: row.identity as MarketingContactLeadRecord['identity'],
    status: normalizeStatus(row.status),
    phone: row.phone,
    companyName: row.companyName ?? undefined,
    contactName: row.contactName ?? undefined,
    position: row.position ?? undefined,
    jobseekerName: row.jobseekerName ?? undefined,
    selfJobSeeking: row.selfJobSeeking ?? undefined,
    disabilityType: row.disabilityType ?? undefined,
    disabilityLevel: row.disabilityLevel ?? undefined,
    hasCertificate: row.hasCertificate ?? undefined,
    assignedTo: row.assignedTo ?? undefined,
    assignedStaffId: row.assignedStaffId ?? undefined,
    latestRemark: row.latestRemark ?? undefined,
    completionReason: row.completionReason ?? undefined,
    statusStartedAt: row.statusStartedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    followRecords: row.followRecords.map((record) => ({
      followId: record.id,
      contactTarget:
        record.contactTarget as MarketingContactLeadFollowRecord['contactTarget'],
      contactResult: record.contactResult,
      note: record.note ?? undefined,
      nextFollowAt: record.nextFollowAt?.toISOString(),
      operatorId: record.operatorId,
      createdAt: record.createdAt.toISOString(),
    })),
  };
}

function normalizeStatus(status: string): MarketingContactLeadRecord['status'] {
  if (
    status === DeliveryLeadStatus.PendingAssignment ||
    status === DeliveryLeadStatus.PendingFollow ||
    status === DeliveryLeadStatus.Following ||
    status === DeliveryLeadStatus.Completed
  ) {
    return status;
  }
  throw new Error('Marketing contact lead status is invalid');
}

function toLeadCreateData(
  lead: MarketingContactLeadRecord,
): Record<string, unknown> {
  return {
    id: lead.leadId,
    identity: lead.identity,
    status: lead.status,
    phone: lead.phone,
    companyName: lead.companyName ?? null,
    contactName: lead.contactName ?? null,
    position: lead.position ?? null,
    jobseekerName: lead.jobseekerName ?? null,
    selfJobSeeking: lead.selfJobSeeking ?? null,
    disabilityType: lead.disabilityType ?? null,
    disabilityLevel: lead.disabilityLevel ?? null,
    hasCertificate: lead.hasCertificate ?? null,
    assignedTo: lead.assignedTo ?? null,
    assignedStaffId: lead.assignedStaffId ?? null,
    latestRemark: lead.latestRemark ?? null,
    completionReason: lead.completionReason ?? null,
    statusStartedAt: lead.statusStartedAt,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
  };
}

function toLeadUpdateData(
  lead: MarketingContactLeadRecord,
): Record<string, unknown> {
  return {
    status: lead.status,
    assignedTo: lead.assignedTo ?? null,
    assignedStaffId: lead.assignedStaffId ?? null,
    latestRemark: lead.latestRemark ?? null,
    completionReason: lead.completionReason ?? null,
    statusStartedAt: lead.statusStartedAt,
    updatedAt: lead.updatedAt,
  };
}

function toFollowRecordCreateData(
  leadId: string,
  followRecord: MarketingContactLeadFollowRecord,
): Record<string, unknown> {
  return {
    id: followRecord.followId,
    leadId,
    contactTarget: followRecord.contactTarget,
    contactResult: followRecord.contactResult,
    note: followRecord.note ?? null,
    nextFollowAt: followRecord.nextFollowAt ?? null,
    operatorId: followRecord.operatorId,
    createdAt: followRecord.createdAt,
  };
}

function isMarketingContactLeadPrismaClient(
  prisma: unknown,
): prisma is PrismaMarketingContactLeadClient {
  const candidate = prisma as
    | Partial<PrismaMarketingContactLeadClient>
    | undefined;

  return Boolean(
    candidate &&
    typeof candidate.$transaction === 'function' &&
    candidate.marketingContactLead &&
    typeof candidate.marketingContactLead.create === 'function' &&
    typeof candidate.marketingContactLead.findMany === 'function' &&
    typeof candidate.marketingContactLead.findFirst === 'function' &&
    typeof candidate.marketingContactLead.count === 'function' &&
    typeof candidate.marketingContactLead.groupBy === 'function',
  );
}

function createWhere(
  query: MarketingContactLeadListQuery,
): Record<string, unknown> {
  const where: Record<string, unknown> = {};
  if (query.identity) where.identity = query.identity;
  if (query.status) where.status = query.status;
  if (query.createdAtFrom || query.createdAtTo) {
    where.createdAt = {
      ...(query.createdAtFrom ? { gte: new Date(query.createdAtFrom) } : {}),
      ...(query.createdAtTo ? { lte: new Date(query.createdAtTo) } : {}),
    };
  }
  if (query.keyword) {
    where.OR = [
      { phone: { contains: query.keyword, mode: 'insensitive' } },
      { companyName: { contains: query.keyword, mode: 'insensitive' } },
      { contactName: { contains: query.keyword, mode: 'insensitive' } },
      { position: { contains: query.keyword, mode: 'insensitive' } },
      { jobseekerName: { contains: query.keyword, mode: 'insensitive' } },
      { selfJobSeeking: { contains: query.keyword, mode: 'insensitive' } },
    ];
  }
  return where;
}

function toStatusCounts(
  rows: Array<{ status: string; _count: { _all: number } }>,
): MarketingContactLeadListResult['statusCounts'] {
  const counts: MarketingContactLeadListResult['statusCounts'] = {
    pending_assignment: 0,
    pending_follow: 0,
    following: 0,
    completed: 0,
  };
  for (const row of rows) {
    if (row.status in counts) {
      counts[row.status as MarketingContactLeadStatus] = row._count._all;
    }
  }
  return counts;
}
