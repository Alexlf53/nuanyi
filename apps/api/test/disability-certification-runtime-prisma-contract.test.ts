import assert from 'node:assert/strict';
import { ConflictException } from '@nestjs/common';
import { AuditStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminDisabilityCertificationApplicationService } from '../src/modules/apps/admin/disability-certifications/disability-certification.application-service';
import { CandidateProfileReader, MiniappDisabilityCertificationApplicationService } from '../src/modules/apps/miniapp/disability-certification/disability-certification.application-service';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import {
  DisabilityCertificationRepository,
} from '../src/modules/domain/disability-certification/disability-certification.repository';
import {
  createDisabilityCertificationRepositoryProviderForMode,
  DISABILITY_CERTIFICATION_PRISMA_REPOSITORY,
  seedDisabilityCertificationPrismaDevRecords,
  shouldSeedDisabilityCertificationPrismaDevRecords,
} from '../src/modules/domain/disability-certification/disability-certification.prisma-repository';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';

function validSubmission(overrides = {}) {
  return {
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    certificateNumber: '330106199001011234',
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    ...overrides,
  };
}

function miniappContext(userId: string) { return createRequestContext({ source: 'miniapp', actor: { actorId: userId, actorType: 'miniapp_user', accountId: userId, userId } }); }
function adminContext(accountId: string) { return createRequestContext({ source: 'admin', actor: { actorId: accountId, actorType: 'platform_admin', accountId }, permissions: [PlatformPermissionCode.AuditRead, PlatformPermissionCode.AuditReview] }); }

const candidateProfiles: CandidateProfileReader = {
  get: async () => ({ basicInfo: { name: '林小暖', mobile: '13812345678' } }),
};
const draftRepository = {
  list: async () => [
    { id: 'runtime-front-file', materialType: 'certificate_front', fileName: 'disability-certificate.png', fileUrl: 'https://assets.example.com/uploads/disability-certificate.png', mimeType: 'image/png', fileSize: 1024, uploadToken: 'runtime-front-token', createdAt: new Date('2026-07-30T00:00:00.000Z') },
    { id: 'runtime-back-file', materialType: 'certificate_back', fileName: 'disability-certificate-back.png', fileUrl: 'https://assets.example.com/uploads/disability-certificate-back.png', mimeType: 'image/png', fileSize: 1024, uploadToken: 'runtime-back-token', createdAt: new Date('2026-07-30T00:00:00.000Z') },
  ],
  clear: async () => undefined,
};

function assertNoPublicMaterialUrlLeak(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of ['fileUrl', 'objectKey', 'bucket', 'signedUrl', 'secret', 'internalPath', 'storageRef']) {
    assert.equal(text.includes(forbidden), false, `public disability response must not include ${forbidden}`);
  }
}

function assertPublicMaterialMetadata(material: unknown) {
  assert.deepEqual(Object.keys(material as Record<string, unknown>).sort(), [
    'fileId',
    'fileName',
    'fileSize',
    'materialType',
    'mimeType',
    'uploadedAt',
  ]);
}

async function runProviderSwitchContract() {
  const memoryProvider = createDisabilityCertificationRepositoryProviderForMode(undefined, {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
  });
  assert.equal(memoryProvider.provider, 'memory');
  assert.equal(memoryProvider.repository instanceof DisabilityCertificationRepository, true);

  const prismaProvider = createDisabilityCertificationRepositoryProviderForMode(createPrismaDouble(), {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
    DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
  });
  assert.equal(prismaProvider.provider, 'prisma');
  assert.equal(prismaProvider.token, DISABILITY_CERTIFICATION_PRISMA_REPOSITORY);

  assert.throws(
    () =>
      createDisabilityCertificationRepositoryProviderForMode(undefined, {
        NUNYI_API_PERSISTENCE_MODE: 'prisma',
        DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
      }),
    /Disability certification Prisma delegates are incomplete/,
  );
  assert.throws(
    () =>
      createDisabilityCertificationRepositoryProviderForMode(createPrismaDouble(), {
        NUNYI_API_PERSISTENCE_MODE: 'invalid',
        DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
      }),
    /Unsupported NUNYI_API_PERSISTENCE_MODE: invalid/,
  );
}

async function runRuntimePrismaSmokeContract() {
  const provider = createDisabilityCertificationRepositoryProviderForMode(createPrismaDouble(), {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
    DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
  });
  const domain = new DisabilityCertificationDomainService(provider.repository);
  const miniapp = new MiniappDisabilityCertificationApplicationService(domain, new MiniappSessionService(), undefined, draftRepository, candidateProfiles);
  const admin = new AdminDisabilityCertificationApplicationService(domain, new AdminSessionService(), { push: async () => undefined } as never);

  const emptyCurrent = await miniapp.getCurrent(miniappContext('user-runtime-1'));
  assert.equal(emptyCurrent.status, 'not_submitted');

  const submitted = await miniapp.submit(miniappContext('user-runtime-1'), validSubmission());
  assert.equal(submitted.certification.status, AuditStatus.PlatformPending);
  assert.equal(submitted.certification.statusHistory.at(-1)?.toStatus, AuditStatus.PlatformPending);

  const current = await miniapp.getCurrent(miniappContext('user-runtime-1'));
  assert.equal(current.status, AuditStatus.PlatformPending);
  assertPublicMaterialMetadata(current.materials[0]);
  assertNoPublicMaterialUrlLeak(current);

  const taskList = await admin.list({ page: 1, pageSize: 20 }, adminContext('admin-prisma-runtime-1'));
  const auditTask = taskList.items.find((item) => item.userId === 'user-runtime-1');
  assert.ok(auditTask);
  assert.equal(auditTask.applicant.realName, '林小暖');
  assert.equal(auditTask.applicant.mobileMasked, '138****5678');

  const detail = await admin.get(submitted.certification.auditTaskId ?? '', adminContext('admin-prisma-runtime-1'));
  assert.equal(detail.applicant.realName, '林小暖');
  assert.equal(detail.applicant.mobileMasked, '138****5678');

  const reviewed = await admin.review(
    submitted.certification.auditTaskId ?? '',
    adminContext('admin-runtime-1'),
    { result: 'approved' },
  );
  assert.equal(reviewed.auditTask.status, AuditStatus.Approved);

  await assert.rejects(
    () =>
      admin.review(
        submitted.certification.auditTaskId ?? '',
        adminContext('admin-runtime-1'),
        { result: 'rejected', rejectReason: '重复审核' },
      ),
    ConflictException,
  );

  const logs = await admin.getLogs(
    submitted.certification.auditTaskId ?? '',
    { page: 1, pageSize: 10 },
    adminContext('admin-runtime-1'),
  );
  assert.equal(logs.logs.some((entry) => entry.operation === '平台审核通过'), true);
  assert.equal(JSON.stringify(logs).includes('330106199001011234'), false);
  assert.equal(JSON.stringify(logs).includes('object-key'), false);
}

async function runDevSeedSmokeContract() {
  assert.equal(
    shouldSeedDisabilityCertificationPrismaDevRecords({
      NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION: '1',
    }),
    true,
  );
  assert.equal(shouldSeedDisabilityCertificationPrismaDevRecords({}), false);

  const unseededProvider = createDisabilityCertificationRepositoryProviderForMode(createPrismaDouble(), {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
    DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
  });
  assert.equal(await unseededProvider.repository.findById('disability-certification-audit-dev-pending'), null);

  const provider = createDisabilityCertificationRepositoryProviderForMode(createPrismaDouble(), {
    NUNYI_API_PERSISTENCE_MODE: 'auto',
    DATABASE_URL: 'postgresql://nuanyi:nuanyi@localhost:5432/nuanyi',
  });
  await seedDisabilityCertificationPrismaDevRecords(provider.repository);

  const domain = new DisabilityCertificationDomainService(provider.repository);
  const miniapp = new MiniappDisabilityCertificationApplicationService(domain, new MiniappSessionService(), undefined, draftRepository, candidateProfiles);
  const admin = new AdminDisabilityCertificationApplicationService(domain, new AdminSessionService(), { push: async () => undefined } as never);

  const pendingCurrent = await miniapp.getCurrent(miniappContext('user-disability-dev-pending'));
  assert.equal(pendingCurrent.status, AuditStatus.PlatformPending);
  assert.equal(pendingCurrent.auditTaskId, 'disability-certification-audit-dev-pending');

  const tasks = await admin.list({ page: 1, pageSize: 20 }, adminContext('admin-prisma-seed-1'));
  assert.equal(tasks.items.some((task) => task.auditTaskId === 'disability-certification-audit-dev-pending'), true);

  const reviewed = await admin.review(
    'disability-certification-audit-dev-pending',
    adminContext('admin-disability-dev'),
    { result: 'approved' },
  );
  assert.equal(reviewed.auditTask.status, AuditStatus.Approved);
}

function createPrismaDouble() {
  const applications = new Map<string, Record<string, unknown>>();
  const materials = new Map<string, Array<Record<string, unknown>>>();
  const histories = new Map<string, Array<Record<string, unknown>>>();
  const logs = new Map<string, Array<Record<string, unknown>>>();

  const makeRow = (application: Record<string, unknown>) => {
    const applicationId = application.id as string;

    return {
      ...application,
      materials: materials.get(applicationId) ?? [],
      statusHistory: histories.get(applicationId) ?? [],
      operationLogs: logs.get(applicationId) ?? [],
    };
  };

  const tx = {
    disabilityCertificationApplication: {
      create: async (args: Record<string, unknown>) => {
        const data = args.data as Record<string, unknown>;
        applications.set(data.auditTaskId as string, data);
        return makeRow(data);
      },
      update: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        const data = args.data as Record<string, unknown>;
        const current = applications.get(where.auditTaskId as string);
        assert.ok(current);
        const updated = { ...current, ...data };
        applications.set(where.auditTaskId as string, updated);
        return makeRow(updated);
      },
      upsert: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        const existing = applications.get(where.auditTaskId as string);
        const data = existing
          ? { ...existing, ...(args.update as Record<string, unknown>) }
          : args.create as Record<string, unknown>;
        applications.set(where.auditTaskId as string, data);
        return makeRow(data);
      },
    },
    disabilityCertificationMaterial: {
      deleteMany: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        materials.set(where.applicationId as string, []);
      },
      createMany: async (args: Record<string, unknown>) => {
        const rows = args.data as Array<Record<string, unknown>>;
        for (const row of rows) {
          const applicationId = row.applicationId as string;
          materials.set(applicationId, [...(materials.get(applicationId) ?? []), row]);
        }
      },
      findFirst: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        const materialId = where.id as string | undefined;

        for (const [applicationId, rows] of materials.entries()) {
          const row = rows.find((material) => material.id === materialId);
          const application = applications.get(applicationId);

          if (row && application) {
            return {
              id: row.id as string,
              application: {
                auditTaskId: application.auditTaskId as string,
                userId: application.userId as string,
              },
            };
          }
        }

        return null;
      },
    },
    file: { upsert: async () => ({}) },
    disabilityCertificationStatusHistory: {
      create: async (args: Record<string, unknown>) => {
        const data = args.data as Record<string, unknown>;
        const applicationId = data.applicationId as string;
        histories.set(applicationId, [...(histories.get(applicationId) ?? []), data]);
      },
    },
    disabilityCertificationOperationLog: {
      create: async (args: Record<string, unknown>) => {
        const data = args.data as Record<string, unknown>;
        const applicationId = data.applicationId as string;
        logs.set(applicationId, [...(logs.get(applicationId) ?? []), data]);
      },
    },
    disabledMemberProfile: { upsert: async () => ({}) },
  };

  return {
    ...tx,
    disabilityCertificationApplication: {
      ...tx.disabilityCertificationApplication,
      findMany: async (args: Record<string, unknown> = {}) => {
        const where = (args.where ?? {}) as Record<string, unknown>;
        const skip = Number(args.skip ?? 0);
        const take = Number(args.take ?? Number.POSITIVE_INFINITY);

        return Array.from(applications.values())
          .filter((application) => matchesWhere(application, where))
          .map(makeRow)
          .sort((left, right) =>
            String(right.latestUpdatedAt).localeCompare(String(left.latestUpdatedAt)),
          )
          .slice(skip, skip + take);
      },
      count: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        return Array.from(applications.values()).filter((application) =>
          matchesWhere(application, where),
        ).length;
      },
      findFirst: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        const rows = Array.from(applications.values())
          .filter((application) => matchesWhere(application, where))
          .map(makeRow)
          .sort((left, right) =>
            String(right.latestUpdatedAt).localeCompare(String(left.latestUpdatedAt)),
          );

        return rows[0] ?? null;
      },
    },
    $transaction: async <T>(callback: (transaction: typeof tx) => Promise<T>) => callback(tx),
  };
}

function matchesWhere(application: Record<string, unknown>, where: Record<string, unknown>): boolean {
  return Object.entries(where).every(([key, value]) => {
    if (key === 'OR') {
      return (value as Array<Record<string, Record<string, string>>>).some((condition) =>
        Object.entries(condition).some(([field, matcher]) =>
          matcher === null
            ? application[field] === null || application[field] === undefined
            : String(application[field] ?? '').includes((matcher as { contains: string }).contains),
        ),
      );
    }
    if (key === 'AND') {
      return (value as Array<Record<string, unknown>>).every((condition) => matchesWhere(application, condition));
    }
    if (key === 'submittedAt') {
      const submittedAt = new Date(application.submittedAt as string | Date).getTime();
      const range = value as { gte?: Date; lte?: Date };
      return (!range.gte || submittedAt >= range.gte.getTime()) && (!range.lte || submittedAt <= range.lte.getTime());
    }
    if (typeof value === 'object' && value !== null && 'in' in value) {
      return ((value as { in: unknown[] }).in).includes(application[key]);
    }

    return application[key] === value;
  });
}

async function main() {
  await runProviderSwitchContract();
  await runRuntimePrismaSmokeContract();
  await runDevSeedSmokeContract();
  console.log('disability certification runtime prisma contract passed');
}

void main();
