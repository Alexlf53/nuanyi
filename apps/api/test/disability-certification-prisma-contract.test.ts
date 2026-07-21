import assert from 'node:assert/strict';
import { AuditStatus, AuditType } from '@nuanyi/shared-kernel';
import {
  DisabilityCertificationLogOperations,
} from '../src/modules/domain/disability-certification/disability-certification.contracts';
import {
  DisabilityCertificationPrismaRepository,
  DisabilityCertificationPrismaTask,
  disabilityCertificationPrismaInclude,
  disabilityCertificationPrismaOrderBy,
  mapPrismaDisabilityCertificationRowToTask,
  PrismaDisabilityCertificationApplicationRowLike,
} from '../src/modules/domain/disability-certification/disability-certification.prisma-repository';
import {
  assertModelContains,
  readWorkspaceDirectory,
  readWorkspaceFile,
} from './support/resume-lead-test-support';

function runSchemaContract() {
  const schema = readWorkspaceFile('prisma/schema.prisma');

  assertModelContains(schema, 'DisabilityCertificationApplication', [
    'auditTaskId',
    '@unique',
    'auditType',
    'userId',
    'applicantMobileMasked',
    'disabilityType',
    'certificateNumber',
    'certificateNumberMasked',
    'status',
    'rejectReason',
    'submittedAt',
    'reviewedAt',
    'latestUpdatedAt',
    'materials',
    'statusHistory',
    'operationLogs',
    '@@index([auditType, status, latestUpdatedAt(sort: Desc)])',
    '@@index([userId, latestUpdatedAt(sort: Desc)])',
    '@@map("disability_certification_applications")',
  ]);
  assertModelContains(schema, 'DisabilityCertificationMaterial', [
    'applicationId',
    'fileName',
    'fileUrl',
    'mimeType',
    'fileSize',
    'storageProvider',
    'storageRef',
    '@@index([applicationId, uploadedAt(sort: Desc)])',
    '@@map("disability_certification_materials")',
  ]);
  assertModelContains(schema, 'DisabilityCertificationStatusHistory', [
    'applicationId',
    'fromStatus',
    'toStatus',
    'operatorId',
    'remark',
    '@@index([applicationId, createdAt(sort: Desc)])',
    '@@map("disability_certification_status_histories")',
  ]);
  assertModelContains(schema, 'DisabilityCertificationOperationLog', [
    'applicationId',
    'operation',
    'operatorId',
    'remark',
    '@@index([applicationId, createdAt(sort: Desc)])',
    '@@map("disability_certification_operation_logs")',
  ]);
  assert.equal(schema.includes('not_submitted'), false, 'not_submitted must remain a miniapp view state only');

  const migrations = readWorkspaceDirectory('prisma/migrations').filter((item) => item !== 'migration_lock.toml');
  const disabilityMigration = migrations.find((item) => item.includes('disability_certification_schema'));
  assert.equal(typeof disabilityMigration, 'string', 'Expected disability certification schema migration');
  assert.equal(
    migrations.some((item) => item.includes('interview_application_schema') && item < (disabilityMigration as string)),
    true,
    'Disability certification migration should sort after existing application/interview migration',
  );

  const sql = readWorkspaceFile(`prisma/migrations/${disabilityMigration}/migration.sql`);
  for (const tableName of [
    'disability_certification_applications',
    'disability_certification_materials',
    'disability_certification_status_histories',
    'disability_certification_operation_logs',
  ]) {
    assert.equal(sql.includes(`CREATE TABLE "${tableName}"`), true, `Expected migration to create ${tableName}`);
  }
  assert.equal(sql.includes('not_submitted'), false, 'Migration must not persist not_submitted');
}

async function runRepositoryContract() {
  const now = new Date('2026-07-03T10:00:00.000Z');
  const row = createRow(now);
  const operations: Array<{ delegate: string; args: Record<string, unknown> }> = [];
  const tx = createRecordingTransaction(operations);
  const prisma = {
    ...tx,
    disabilityCertificationApplication: {
      ...tx.disabilityCertificationApplication,
      findMany: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.findMany', args });
        return [row];
      },
      count: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.count', args });
        const where = args.where as Record<string, unknown>;
        return where.status === AuditStatus.Approved ? 0 : 1;
      },
      findFirst: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.findFirst', args });
        return row;
      },
    },
    $transaction: async <T>(callback: (transaction: typeof tx) => Promise<T>) => {
      operations.push({ delegate: '$transaction.begin', args: {} });
      const result = await callback(tx);
      operations.push({ delegate: '$transaction.commit', args: {} });
      return result;
    },
  };
  const repository = new DisabilityCertificationPrismaRepository(prisma);

  const listed = await repository.list();
  assert.equal(listed[0]?.status, AuditStatus.PlatformPending);
  assert.deepEqual(operations.at(-1)?.args, {
    where: { auditType: AuditType.DisabilityCertificate },
    include: disabilityCertificationPrismaInclude,
    orderBy: disabilityCertificationPrismaOrderBy,
  });

  operations.length = 0;
  const searched = await repository.search({
    keyword: '3301',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    submittedFrom: '2026-07-01T00:00:00.000Z',
    submittedTo: '2026-07-04T00:00:00.000Z',
    status: AuditStatus.PlatformPending,
    page: 2,
    pageSize: 10,
    reviewerAccountId: 'admin-reviewer-1',
  });
  assert.equal(searched.items.length, 1);
  assert.equal(searched.total, 1);
  assert.equal(searched.statusCounts.total, 2);
  assert.equal(searched.statusCounts[AuditStatus.PlatformPending], 1);
  assert.equal(searched.statusCounts[AuditStatus.Approved], 0);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    [
      'application.count',
      'application.count',
      'application.count',
      'application.count',
      'application.findMany',
    ],
  );
  const countWhere = operations[0]?.args.where as Record<string, unknown>;
  const findManyArgs = operations[4]?.args as Record<string, unknown>;
  assert.equal(countWhere.status, AuditStatus.PlatformPending);
  assert.equal(countWhere.disabilityType, '肢体残疾');
  assert.equal(countWhere.disabilityLevel, '三级');
  assert.equal(countWhere.reviewerId, undefined);
  assert.deepEqual(countWhere.OR, [
    { auditTaskId: { contains: '3301' } },
    { id: { contains: '3301' } },
    { applicantName: { contains: '3301' } },
    { applicantMobile: { contains: '3301' } },
    { applicantMobileMasked: { contains: '3301' } },
    { applicantRealName: { contains: '3301' } },
    { disabilityType: { contains: '3301' } },
    { disabilityLevel: { contains: '3301' } },
    { certificateNumber: { contains: '3301' } },
    { certificateNumberMasked: { contains: '3301' } },
  ]);
  assert.deepEqual(countWhere.AND, [
    {
      OR: [
        { reviewerId: 'admin-reviewer-1' },
        { reviewerId: null },
      ],
    },
  ]);
  assert.deepEqual(findManyArgs.skip, 10);
  assert.deepEqual(findManyArgs.take, 10);
  assert.deepEqual(findManyArgs.orderBy, disabilityCertificationPrismaOrderBy);
  assert.deepEqual(findManyArgs.include, disabilityCertificationPrismaInclude);

  operations.length = 0;
  const current = await repository.findLatestByUserId('user-disability-1');
  assert.equal(current?.auditTaskId, 'disability-certification-audit-task-1');
  assert.deepEqual(operations.at(-1)?.args, {
    where: {
      userId: 'user-disability-1',
      auditType: AuditType.DisabilityCertificate,
    },
    include: disabilityCertificationPrismaInclude,
    orderBy: disabilityCertificationPrismaOrderBy,
  });

  operations.length = 0;
  const pendingTask = toTask(row);
  await repository.submit(
    pendingTask,
    pendingTask.statusHistory.at(-1) ?? failMissingRecord(),
    pendingTask.operationLogs.at(-1) ?? failMissingRecord(),
  );
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    [
      '$transaction.begin',
      'application.upsert',
      'material.deleteMany',
      'material.createMany',
      'file.upsert',
      'statusHistory.create',
      'operationLog.create',
      '$transaction.commit',
    ],
  );
  assert.equal((operations[1]?.args.where as Record<string, unknown>).auditTaskId, row.auditTaskId);
  assert.equal((operations[1]?.args.create as Record<string, unknown>).status, AuditStatus.PlatformPending);
  assert.equal((operations[2]?.args.where as Record<string, unknown>).applicationId, row.id);
  assert.equal((operations[3]?.args.data as Array<Record<string, unknown>>)[0]?.fileUrl, row.materials[0]?.fileUrl);
  assert.equal(
    Object.hasOwn((operations[3]?.args.data as Array<Record<string, unknown>>)[0] ?? {}, 'storageRef'),
    false,
  );
  assert.equal((operations[5]?.args.data as Record<string, unknown>).toStatus, AuditStatus.PlatformPending);
  assert.equal((operations[6]?.args.data as Record<string, unknown>).operation, DisabilityCertificationLogOperations.Submit);

  operations.length = 0;
  const approvedTask = {
    ...toTask(row),
    status: AuditStatus.Approved,
    reviewerId: 'admin-1',
    reviewedAt: '2026-07-03T11:00:00.000Z',
    latestUpdatedAt: '2026-07-03T11:00:00.000Z',
    statusHistory: [
      ...toTask(row).statusHistory,
      {
        historyId: 'history-review',
        fromStatus: AuditStatus.PlatformPending,
        toStatus: AuditStatus.Approved,
        operatorId: 'admin-1',
        remark: null,
        createdAt: '2026-07-03T11:00:00.000Z',
      },
    ],
    operationLogs: [
      ...toTask(row).operationLogs,
      {
        logId: 'log-review',
        operation: DisabilityCertificationLogOperations.Approve,
        operatorId: 'admin-1',
        remark: null,
        createdAt: '2026-07-03T11:00:00.000Z',
      },
    ],
  };
  await repository.review(
    approvedTask,
    approvedTask.statusHistory.at(-1) ?? failMissingRecord(),
    approvedTask.operationLogs.at(-1) ?? failMissingRecord(),
  );
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    [
      '$transaction.begin',
      'application.update',
      'statusHistory.create',
      'operationLog.create',
      'disabledMemberProfile.upsert',
      '$transaction.commit',
    ],
  );
  assert.equal((operations[1]?.args.data as Record<string, unknown>).status, AuditStatus.Approved);
  assert.equal((operations[2]?.args.data as Record<string, unknown>).toStatus, AuditStatus.Approved);
  assert.equal((operations[3]?.args.data as Record<string, unknown>).operation, DisabilityCertificationLogOperations.Approve);
}

function runMapperSecurityContract() {
  const mapped = mapPrismaDisabilityCertificationRowToTask(createRow(new Date('2026-07-03T10:00:00.000Z')));
  const serialized = JSON.stringify(mapped);

  assert.equal(mapped.certificateNumberMasked, '3301********1234');
  assert.equal(mapped.materials[0]?.fileUrl, 'https://assets.example.com/disability-certification-1/material.png');
  assert.equal(serialized.includes('private/object-key'), false);
  assert.equal(serialized.includes('signature'), false);
  assert.equal(serialized.includes('secret'), false);
}

function createRecordingTransaction(operations: Array<{ delegate: string; args: Record<string, unknown> }>) {
  return {
    disabilityCertificationApplication: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.create', args });
        return createRow(new Date('2026-07-03T10:00:00.000Z'));
      },
      update: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.update', args });
        return createRow(new Date('2026-07-03T10:00:00.000Z'));
      },
      upsert: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.upsert', args });
        return createRow(new Date('2026-07-03T10:00:00.000Z'));
      },
    },
    disabilityCertificationMaterial: {
      createMany: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'material.createMany', args });
      },
      deleteMany: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'material.deleteMany', args });
      },
      findFirst: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'material.findFirst', args });
        return {
          id: 'material-1',
          application: {
            auditTaskId: 'disability-certification-audit-task-1',
            userId: 'user-disability-1',
          },
        };
      },
    },
    file: {
      upsert: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'file.upsert', args });
      },
    },
    disabilityCertificationStatusHistory: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'statusHistory.create', args });
      },
    },
    disabilityCertificationOperationLog: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'operationLog.create', args });
      },
    },
    disabledMemberProfile: {
      upsert: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'disabledMemberProfile.upsert', args });
      },
    },
  };
}

function createRow(now: Date): PrismaDisabilityCertificationApplicationRowLike {
  return {
    id: 'disability-certification-1',
    auditTaskId: 'disability-certification-audit-task-1',
    auditType: AuditType.DisabilityCertificate,
    userId: 'user-disability-1',
    applicantName: '林小暖',
    applicantMobile: '13812345678',
    applicantMobileMasked: '138****5678',
    applicantRealName: '林小暖',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    certificateNumber: '330106199001011234',
    certificateNumberMasked: '3301********1234',
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    status: AuditStatus.PlatformPending,
    rejectReason: null,
    submittedAt: now,
    reviewedAt: null,
    latestUpdatedAt: now,
    reviewerId: null,
    riskResult: null,
    materials: [
      {
        id: 'material-1',
        applicationId: 'disability-certification-1',
        fileName: 'material.png',
        fileUrl: 'https://assets.example.com/disability-certification-1/material.png',
        mimeType: 'image/png',
        fileSize: 1024,
        storageProvider: 'oss',
        storageRef: 'private/object-key',
        uploadedAt: now,
      },
    ],
    statusHistory: [
      {
        id: 'history-submit',
        applicationId: 'disability-certification-1',
        fromStatus: null,
        toStatus: AuditStatus.PlatformPending,
        operatorId: 'user-disability-1',
        remark: '用户提交残疾证审核',
        createdAt: now,
      },
    ],
    operationLogs: [
      {
        id: 'log-submit',
        applicationId: 'disability-certification-1',
        operation: DisabilityCertificationLogOperations.Submit,
        operatorId: 'user-disability-1',
        remark: null,
        createdAt: now,
      },
    ],
  };
}

function toTask(row: PrismaDisabilityCertificationApplicationRowLike): DisabilityCertificationPrismaTask {
  return mapPrismaDisabilityCertificationRowToTask(row);
}

function failMissingRecord(): never {
  throw new Error('Expected disability certification history/log fixture');
}

async function main() {
  runSchemaContract();
  await runRepositoryContract();
  runMapperSecurityContract();
  console.log('disability certification prisma contract passed');
}

if (process.argv[1]?.endsWith('disability-certification-prisma-contract.test.ts')) {
  void main();
}

export { runSchemaContract as runDisabilityCertificationPrismaSchemaContract };
