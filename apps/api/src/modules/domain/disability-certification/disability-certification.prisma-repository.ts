import { randomUUID } from 'node:crypto';
import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DisabilityCertificationAuditTask,
  DisabilityCertificationAuditType,
  DisabilityCertificationLogOperations,
  DisabilityCertificationOperationLogEntry,
  DisabilityCertificationStatusHistoryEntry,
} from './disability-certification.contracts';
import {
  DisabilityCertificationRepository,
  DisabilityCertificationRepositoryPort,
} from './disability-certification.repository';

export const DISABILITY_CERTIFICATION_PRISMA_REPOSITORY = Symbol(
  'DISABILITY_CERTIFICATION_PRISMA_REPOSITORY',
);

export interface PrismaDisabilityCertificationMaterialRowLike {
  id: string;
  applicationId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string | null;
  fileSize: number | null;
  storageProvider?: string | null;
  storageRef?: string | null;
  uploadedAt: Date | string;
}

export interface PrismaDisabilityCertificationStatusHistoryRowLike {
  id: string;
  applicationId: string;
  fromStatus: string | null;
  toStatus: string;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date | string;
}

export interface PrismaDisabilityCertificationOperationLogRowLike {
  id: string;
  applicationId: string;
  operation: string;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date | string;
}

export interface PrismaDisabilityCertificationApplicationRowLike {
  id: string;
  auditTaskId: string;
  auditType: string;
  userId: string;
  applicantName: string | null;
  applicantMobile: string | null;
  applicantMobileMasked: string | null;
  applicantRealName: string | null;
  disabilityType: string;
  disabilityLevel: string | null;
  certificateNumber: string;
  certificateNumberMasked: string;
  certificateValidFrom: Date | string | null;
  certificateValidTo: Date | string | null;
  status: string;
  rejectReason: string | null;
  submittedAt: Date | string;
  reviewedAt: Date | string | null;
  latestUpdatedAt: Date | string;
  reviewerId: string | null;
  riskResult: string | null;
  materials: PrismaDisabilityCertificationMaterialRowLike[];
  statusHistory: PrismaDisabilityCertificationStatusHistoryRowLike[];
  operationLogs: PrismaDisabilityCertificationOperationLogRowLike[];
}

export interface DisabilityCertificationPrismaTask extends DisabilityCertificationAuditTask {
  statusHistory: DisabilityCertificationStatusHistoryEntry[];
  operationLogs: DisabilityCertificationOperationLogEntry[];
}

export interface DisabilityCertificationPrismaTransaction {
  disabilityCertificationApplication: {
    create(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
    update(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
    upsert(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
  };
  disabilityCertificationMaterial: {
    createMany(args: Record<string, unknown>): Promise<unknown>;
    deleteMany(args: Record<string, unknown>): Promise<unknown>;
  };
  disabilityCertificationStatusHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  disabilityCertificationOperationLog: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
}

export interface DisabilityCertificationPrismaClient extends DisabilityCertificationPrismaTransaction {
  disabilityCertificationApplication: DisabilityCertificationPrismaTransaction['disabilityCertificationApplication'] & {
    findMany(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike | null>;
  };
  $transaction<T>(callback: (tx: DisabilityCertificationPrismaTransaction) => Promise<T>): Promise<T>;
}

export const disabilityCertificationPrismaInclude = {
  materials: {
    orderBy: { uploadedAt: 'desc' },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' },
  },
  operationLogs: {
    orderBy: { createdAt: 'asc' },
  },
} as const;

export const disabilityCertificationPrismaOrderBy = [
  { latestUpdatedAt: 'desc' },
  { id: 'desc' },
] as const;

export interface DisabilityCertificationProviderDecision {
  provider: 'memory' | 'prisma';
  token: typeof DISABILITY_CERTIFICATION_PRISMA_REPOSITORY | typeof DisabilityCertificationRepository;
  repository: DisabilityCertificationRepositoryPort;
  reason?: string;
}

export class DisabilityCertificationPrismaRepository implements DisabilityCertificationRepositoryPort {
  constructor(private readonly prisma: DisabilityCertificationPrismaClient) {}

  async list(): Promise<DisabilityCertificationAuditTask[]> {
    const rows = await this.prisma.disabilityCertificationApplication.findMany({
      where: { auditType: DisabilityCertificationAuditType },
      include: disabilityCertificationPrismaInclude,
      orderBy: disabilityCertificationPrismaOrderBy,
    });

    return rows.map(mapPrismaDisabilityCertificationRowToTask);
  }

  async findById(auditTaskId: string): Promise<DisabilityCertificationAuditTask | null> {
    const row = await this.prisma.disabilityCertificationApplication.findFirst({
      where: {
        auditTaskId,
        auditType: DisabilityCertificationAuditType,
      },
      include: disabilityCertificationPrismaInclude,
    });

    return row ? mapPrismaDisabilityCertificationRowToTask(row) : null;
  }

  async findLatestByUserId(userId: string): Promise<DisabilityCertificationAuditTask | null> {
    const row = await this.prisma.disabilityCertificationApplication.findFirst({
      where: {
        userId,
        auditType: DisabilityCertificationAuditType,
      },
      include: disabilityCertificationPrismaInclude,
      orderBy: disabilityCertificationPrismaOrderBy,
    });

    return row ? mapPrismaDisabilityCertificationRowToTask(row) : null;
  }

  async submit(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationStatusHistoryEntry,
    log: DisabilityCertificationOperationLogEntry,
  ): Promise<DisabilityCertificationAuditTask> {
    const taskWithLatestRecords: DisabilityCertificationPrismaTask = {
      ...task,
      statusHistory: [history],
      operationLogs: [log],
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.disabilityCertificationApplication.upsert({
        where: { auditTaskId: taskWithLatestRecords.auditTaskId },
        create: toApplicationCreateData(taskWithLatestRecords),
        update: toApplicationSubmissionUpdateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationMaterial.deleteMany({
        where: { applicationId: taskWithLatestRecords.applicationId },
      });
      await tx.disabilityCertificationMaterial.createMany({
        data: taskWithLatestRecords.materials.map((material) =>
          toMaterialCreateData(taskWithLatestRecords.applicationId, material),
        ),
      });
      await tx.disabilityCertificationStatusHistory.create({
        data: toLatestStatusHistoryCreateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationOperationLog.create({
        data: toLatestOperationLogCreateData(taskWithLatestRecords),
      });
    });

    return task;
  }

  async review(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationStatusHistoryEntry,
    log: DisabilityCertificationOperationLogEntry,
  ): Promise<DisabilityCertificationAuditTask> {
    const taskWithLatestRecords: DisabilityCertificationPrismaTask = {
      ...task,
      statusHistory: [history],
      operationLogs: [log],
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.disabilityCertificationApplication.update({
        where: { auditTaskId: taskWithLatestRecords.auditTaskId },
        data: toApplicationReviewUpdateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationStatusHistory.create({
        data: toLatestStatusHistoryCreateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationOperationLog.create({
        data: toLatestOperationLogCreateData(taskWithLatestRecords),
      });
    });

    return task;
  }

  async listStatusHistory(auditTaskId: string): Promise<DisabilityCertificationStatusHistoryEntry[]> {
    const task = await this.findById(auditTaskId);

    return task ? (task as DisabilityCertificationPrismaTask).statusHistory : [];
  }

  async listOperationLogs(auditTaskId: string): Promise<DisabilityCertificationOperationLogEntry[]> {
    const task = await this.findById(auditTaskId);

    return task ? (task as DisabilityCertificationPrismaTask).operationLogs : [];
  }

  createAuditTaskId(): string {
    return `disability-certification-audit-${randomUUID()}`;
  }

  createApplicationId(): string {
    return `disability-certification-${randomUUID()}`;
  }
}

export function createDisabilityCertificationPrismaRepositoryProvider(
  prisma: DisabilityCertificationPrismaClient | undefined,
): DisabilityCertificationRepositoryPort | null {
  return prisma ? new DisabilityCertificationPrismaRepository(prisma) : null;
}

export function createDisabilityCertificationRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): DisabilityCertificationProviderDecision {
  const mode = resolveDisabilityCertificationPersistenceMode(env);

  if (mode === 'memory') {
    return {
      provider: 'memory',
      token: DisabilityCertificationRepository,
      repository: new DisabilityCertificationRepository(),
      reason: 'persistence mode forces memory',
    };
  }

  if (!env.DATABASE_URL?.trim()) {
    if (mode === 'prisma') {
      throw new Error('DATABASE_URL is required when NUNYI_API_PERSISTENCE_MODE=prisma');
    }

    return {
      provider: 'memory',
      token: DisabilityCertificationRepository,
      repository: new DisabilityCertificationRepository(),
      reason: 'DATABASE_URL is not configured',
    };
  }

  const prismaRepository = createDisabilityCertificationPrismaRepositoryProviderFromUnknown(prisma);
  if (prismaRepository) {
    return {
      provider: 'prisma',
      token: DISABILITY_CERTIFICATION_PRISMA_REPOSITORY,
      repository: prismaRepository,
    };
  }

  if (mode === 'prisma') {
    throw new Error('Disability certification Prisma delegates are incomplete');
  }

  return {
    provider: 'memory',
    token: DisabilityCertificationRepository,
    repository: new DisabilityCertificationRepository(),
    reason: 'Disability certification Prisma delegates are incomplete',
  };
}

export function createDisabilityCertificationPrismaRepositoryProviderFromUnknown(
  prisma: unknown,
): DisabilityCertificationRepositoryPort | null {
  if (!isDisabilityCertificationPrismaClient(prisma)) {
    return null;
  }

  return new DisabilityCertificationPrismaRepository(prisma);
}

export async function seedDisabilityCertificationPrismaDevRecords(
  repository: DisabilityCertificationRepositoryPort,
): Promise<void> {
  if (await repository.findById('disability-certification-audit-dev-pending')) {
    return;
  }

  await repository.submit(
    createDevSeedTask({
      auditTaskId: 'disability-certification-audit-dev-pending',
      applicationId: 'disability-certification-dev-pending',
      userId: 'user-disability-dev-pending',
      name: '陈小暖',
      mobile: '13700001234',
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      certificateNumber: '330106199003033456',
      status: AuditStatus.PlatformPending,
      submittedAt: '2026-07-03T10:00:00.000Z',
      reviewedAt: null,
      reviewerId: null,
      rejectReason: null,
    }),
    {
      historyId: 'disability-certification-audit-dev-pending:history-submit',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: 'user-disability-dev-pending',
      remark: '用户提交残疾证审核',
      createdAt: '2026-07-03T10:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-pending',
      actorType: 'miniapp_user',
      reason: null,
      source: 'miniapp',
    },
    {
      logId: 'disability-certification-audit-dev-pending:log-submit',
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: 'user-disability-dev-pending',
      remark: null,
      createdAt: '2026-07-03T10:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-pending',
      actorType: 'miniapp_user',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      reason: null,
      source: 'miniapp',
    },
  );

  if (await repository.findById('disability-certification-audit-dev-approved')) {
    return;
  }

  const approvedSeed = createDevSeedTask({
    auditTaskId: 'disability-certification-audit-dev-approved',
    applicationId: 'disability-certification-dev-approved',
    userId: 'user-disability-dev-approved',
    name: '王小益',
    mobile: '13600001234',
    disabilityType: '听力残疾',
    disabilityLevel: '四级',
    certificateNumber: '330106199004044567',
    status: AuditStatus.PlatformPending,
    submittedAt: '2026-07-03T09:00:00.000Z',
    reviewedAt: null,
    reviewerId: null,
    rejectReason: null,
  });
  await repository.submit(
    approvedSeed,
    {
      historyId: 'disability-certification-audit-dev-approved:history-submit',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: 'user-disability-dev-approved',
      remark: '用户提交残疾证审核',
      createdAt: '2026-07-03T09:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-approved',
      actorType: 'miniapp_user',
      reason: null,
      source: 'miniapp',
    },
    {
      logId: 'disability-certification-audit-dev-approved:log-submit',
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: 'user-disability-dev-approved',
      remark: null,
      createdAt: '2026-07-03T09:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-approved',
      actorType: 'miniapp_user',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      reason: null,
      source: 'miniapp',
    },
  );
  await repository.review(
    {
      ...approvedSeed,
      status: AuditStatus.Approved,
      reviewerId: 'admin-disability-dev',
      reviewedAt: '2026-07-03T09:30:00.000Z',
      latestUpdatedAt: '2026-07-03T09:30:00.000Z',
    },
    {
      historyId: 'disability-certification-audit-dev-approved:history-review',
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Approved,
      operatorId: 'admin-disability-dev',
      remark: null,
      createdAt: '2026-07-03T09:30:00.000Z',
      action: 'approve',
      actorId: 'admin-disability-dev',
      actorType: 'platform_admin',
      reason: null,
      source: 'admin',
    },
    {
      logId: 'disability-certification-audit-dev-approved:log-review',
      operation: DisabilityCertificationLogOperations.Approve,
      operatorId: 'admin-disability-dev',
      remark: null,
      createdAt: '2026-07-03T09:30:00.000Z',
      action: 'approve',
      actorId: 'admin-disability-dev',
      actorType: 'platform_admin',
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Approved,
      reason: null,
      source: 'admin',
    },
  );
}

export function shouldSeedDisabilityCertificationPrismaDevRecords(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION === '1';
}

export function mapPrismaDisabilityCertificationRowToTask(
  row: PrismaDisabilityCertificationApplicationRowLike,
): DisabilityCertificationPrismaTask {
  return {
    auditTaskId: row.auditTaskId,
    auditType: DisabilityCertificationAuditType,
    applicationId: row.id,
    applicant: {
      userId: row.userId,
      name: row.applicantName ?? '',
      mobile: row.applicantMobile ?? '',
      mobileMasked: row.applicantMobileMasked ?? '',
      realName: row.applicantRealName ?? undefined,
    },
    disabilityType: row.disabilityType,
    disabilityLevel: row.disabilityLevel ?? undefined,
    certificateNumber: row.certificateNumber,
    certificateNumberMasked: row.certificateNumberMasked,
    certificateValidFrom: toDateString(row.certificateValidFrom),
    certificateValidTo: toDateString(row.certificateValidTo),
    materials: row.materials.map((material) => ({
      materialId: material.id,
      fileName: material.fileName,
      fileUrl: material.fileUrl,
      mimeType: material.mimeType ?? undefined,
      fileSize: material.fileSize ?? undefined,
      uploadedAt: toIsoString(material.uploadedAt),
    })),
    status: toDisabilityCertificationStatus(row.status),
    rejectReason: row.rejectReason,
    submittedAt: toIsoString(row.submittedAt),
    reviewedAt: row.reviewedAt ? toIsoString(row.reviewedAt) : null,
    latestUpdatedAt: toIsoString(row.latestUpdatedAt),
    reviewerId: row.reviewerId,
    riskResult: row.riskResult,
    statusHistory: row.statusHistory.map(mapPrismaDisabilityCertificationStatusHistory),
    operationLogs: row.operationLogs.map((log) =>
      mapPrismaDisabilityCertificationOperationLog(
        log,
        row.statusHistory.find((history) => toIsoString(history.createdAt) === toIsoString(log.createdAt)),
      ),
    ),
  };
}

export function mapPrismaDisabilityCertificationStatusHistory(
  row: PrismaDisabilityCertificationStatusHistoryRowLike,
): DisabilityCertificationStatusHistoryEntry {
  return {
    historyId: row.id,
    fromStatus: row.fromStatus ? toDisabilityCertificationStatus(row.fromStatus) : null,
    toStatus: toDisabilityCertificationStatus(row.toStatus),
    operatorId: row.operatorId,
    remark: row.remark,
    createdAt: toIsoString(row.createdAt),
    action: toHistoryAction(row.fromStatus, row.toStatus),
    actorId: row.operatorId,
    actorType: toActorTypeFromStatus(row.fromStatus),
    reason: row.remark,
    source: toSourceFromStatus(row.fromStatus),
  };
}

export function mapPrismaDisabilityCertificationOperationLog(
  row: PrismaDisabilityCertificationOperationLogRowLike,
  history?: PrismaDisabilityCertificationStatusHistoryRowLike,
): DisabilityCertificationOperationLogEntry {
  const operation = toDisabilityCertificationOperation(row.operation);

  return {
    logId: row.id,
    operation,
    operatorId: row.operatorId,
    remark: row.remark,
    createdAt: toIsoString(row.createdAt),
    action: toOperationAction(operation),
    actorId: row.operatorId,
    actorType: toActorTypeFromOperation(operation),
    fromStatus: history?.fromStatus ? toDisabilityCertificationStatus(history.fromStatus) : null,
    toStatus: history?.toStatus ? toDisabilityCertificationStatus(history.toStatus) : undefined,
    reason: row.remark ?? history?.remark ?? null,
    source: toSourceFromOperation(operation),
  };
}

function toApplicationCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    id: task.applicationId,
    auditTaskId: task.auditTaskId,
    auditType: task.auditType,
    userId: task.applicant.userId,
    applicantName: task.applicant.name || null,
    applicantMobile: task.applicant.mobile || null,
    applicantMobileMasked: task.applicant.mobileMasked || null,
    applicantRealName: task.applicant.realName ?? null,
    disabilityType: task.disabilityType,
    disabilityLevel: task.disabilityLevel ?? null,
    certificateNumber: task.certificateNumber,
    certificateNumberMasked: task.certificateNumberMasked,
    certificateValidFrom: task.certificateValidFrom ? new Date(task.certificateValidFrom) : null,
    certificateValidTo: task.certificateValidTo ? new Date(task.certificateValidTo) : null,
    status: task.status,
    rejectReason: task.rejectReason,
    submittedAt: new Date(task.submittedAt),
    reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: task.reviewerId,
    riskResult: task.riskResult,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

function toApplicationSubmissionUpdateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    disabilityType: task.disabilityType,
    disabilityLevel: task.disabilityLevel ?? null,
    certificateNumber: task.certificateNumber,
    certificateNumberMasked: task.certificateNumberMasked,
    certificateValidFrom: task.certificateValidFrom ? new Date(task.certificateValidFrom) : null,
    certificateValidTo: task.certificateValidTo ? new Date(task.certificateValidTo) : null,
    status: task.status,
    rejectReason: null,
    submittedAt: new Date(task.submittedAt),
    reviewedAt: null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: null,
    riskResult: task.riskResult,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

function toApplicationReviewUpdateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    status: task.status,
    rejectReason: task.rejectReason,
    reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: task.reviewerId,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

function toMaterialCreateData(
  applicationId: string,
  material: DisabilityCertificationPrismaTask['materials'][number],
): Record<string, unknown> {
  return {
    id: material.materialId,
    applicationId,
    fileName: material.fileName,
    fileUrl: material.fileUrl,
    mimeType: material.mimeType ?? null,
    fileSize: material.fileSize ?? null,
    uploadedAt: new Date(material.uploadedAt),
  };
}

function toLatestStatusHistoryCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  const history = task.statusHistory.at(-1);

  if (!history) {
    throw new Error('Disability certification status history is required');
  }

  return {
    id: history.historyId,
    applicationId: task.applicationId,
    fromStatus: history.fromStatus ?? null,
    toStatus: history.toStatus,
    operatorId: history.operatorId ?? null,
    remark: history.remark ?? null,
    createdAt: new Date(history.createdAt),
  };
}

function toLatestOperationLogCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  const log = task.operationLogs.at(-1);

  if (!log) {
    throw new Error('Disability certification operation log is required');
  }

  return {
    id: log.logId,
    applicationId: task.applicationId,
    operation: log.operation,
    operatorId: log.operatorId ?? null,
    remark: log.remark ?? null,
    createdAt: new Date(log.createdAt),
  };
}

function toDisabilityCertificationStatus(status: string) {
  if (
    status === AuditStatus.PlatformPending ||
    status === AuditStatus.Approved ||
    status === AuditStatus.Rejected
  ) {
    return status;
  }

  throw new Error(`Unsupported disability certification status: ${status}`);
}

function toDisabilityCertificationOperation(operation: string) {
  if (
    operation === DisabilityCertificationLogOperations.Submit ||
    operation === DisabilityCertificationLogOperations.Approve ||
    operation === DisabilityCertificationLogOperations.Reject
  ) {
    return operation;
  }

  throw new Error(`Unsupported disability certification operation: ${operation}`);
}

function toHistoryAction(fromStatus: string | null, toStatus: string) {
  if (!fromStatus && toStatus === AuditStatus.PlatformPending) {
    return 'submit';
  }
  if (toStatus === AuditStatus.Approved) {
    return 'approve';
  }
  if (toStatus === AuditStatus.Rejected) {
    return 'reject';
  }

  return 'submit';
}

function toOperationAction(operation: DisabilityCertificationOperationLogEntry['operation']) {
  if (operation === DisabilityCertificationLogOperations.Approve) {
    return 'approve';
  }
  if (operation === DisabilityCertificationLogOperations.Reject) {
    return 'reject';
  }

  return 'submit';
}

function toActorTypeFromStatus(fromStatus: string | null) {
  return fromStatus ? 'platform_admin' : 'miniapp_user';
}

function toActorTypeFromOperation(operation: DisabilityCertificationOperationLogEntry['operation']) {
  return operation === DisabilityCertificationLogOperations.Submit ? 'miniapp_user' : 'platform_admin';
}

function toSourceFromStatus(fromStatus: string | null) {
  return fromStatus ? 'admin' : 'miniapp';
}

function toSourceFromOperation(operation: DisabilityCertificationOperationLogEntry['operation']) {
  return operation === DisabilityCertificationLogOperations.Submit ? 'miniapp' : 'admin';
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toDateString(value: Date | string | null): string | null {
  if (!value) {
    return null;
  }

  return toIsoString(value).slice(0, 10);
}

function createDevSeedTask(input: {
  auditTaskId: string;
  applicationId: string;
  userId: string;
  name: string;
  mobile: string;
  disabilityType: string;
  disabilityLevel: string;
  certificateNumber: string;
  status: DisabilityCertificationAuditTask['status'];
  submittedAt: string;
  reviewedAt: string | null;
  reviewerId: string | null;
  rejectReason: string | null;
}): DisabilityCertificationAuditTask {
  return {
    auditTaskId: input.auditTaskId,
    auditType: DisabilityCertificationAuditType,
    applicationId: input.applicationId,
    applicant: {
      userId: input.userId,
      name: input.name,
      mobile: input.mobile,
      mobileMasked: input.mobile.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'),
      realName: input.name,
    },
    disabilityType: input.disabilityType,
    disabilityLevel: input.disabilityLevel,
    certificateNumber: input.certificateNumber,
    certificateNumberMasked: maskCertificateNumber(input.certificateNumber),
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    materials: [
      {
        materialId: `${input.applicationId}-material-1`,
        fileName: 'disability-certificate.png',
        fileUrl: `https://assets.example.com/${input.applicationId}/disability-certificate.png`,
        mimeType: 'image/png',
        fileSize: 1024,
        uploadedAt: input.submittedAt,
      },
    ],
    status: input.status,
    rejectReason: input.rejectReason,
    submittedAt: input.submittedAt,
    reviewedAt: input.reviewedAt,
    latestUpdatedAt: input.reviewedAt ?? input.submittedAt,
    reviewerId: input.reviewerId,
    riskResult: null,
  };
}

function maskCertificateNumber(certificateNumber: string): string {
  if (certificateNumber.length <= 8) {
    return '********';
  }

  return `${certificateNumber.slice(0, 4)}********${certificateNumber.slice(-4)}`;
}

function resolveDisabilityCertificationPersistenceMode(
  env: Record<string, string | undefined>,
): 'auto' | 'memory' | 'prisma' {
  const mode = env.NUNYI_API_PERSISTENCE_MODE?.trim();

  if (!mode || mode === 'auto') {
    return 'auto';
  }
  if (mode === 'memory' || mode === 'prisma') {
    return mode;
  }

  throw new Error(`Unsupported NUNYI_API_PERSISTENCE_MODE: ${mode}`);
}

function isDisabilityCertificationPrismaClient(
  prisma: unknown,
): prisma is DisabilityCertificationPrismaClient {
  const candidate = prisma as Partial<DisabilityCertificationPrismaClient> | undefined;

  return Boolean(
    candidate &&
      typeof candidate.$transaction === 'function' &&
      candidate.disabilityCertificationApplication &&
      typeof candidate.disabilityCertificationApplication.findMany === 'function' &&
      typeof candidate.disabilityCertificationApplication.findFirst === 'function' &&
      typeof candidate.disabilityCertificationApplication.upsert === 'function' &&
      typeof candidate.disabilityCertificationApplication.update === 'function' &&
      candidate.disabilityCertificationMaterial &&
      typeof candidate.disabilityCertificationMaterial.deleteMany === 'function' &&
      typeof candidate.disabilityCertificationMaterial.createMany === 'function' &&
      candidate.disabilityCertificationStatusHistory &&
      typeof candidate.disabilityCertificationStatusHistory.create === 'function' &&
      candidate.disabilityCertificationOperationLog &&
      typeof candidate.disabilityCertificationOperationLog.create === 'function',
  );
}
