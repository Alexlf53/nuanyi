import assert from 'node:assert/strict';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { HealthController } from '../src/modules/foundation/health/health.controller';
import {
  readWorkspaceFile,
} from './support/resume-lead-test-support';

function runSourceBoundaryGuard() {
  const prismaRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts',
  );
  const domainModuleSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.module.ts',
  );
  const miniappServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.application-service.ts',
  );
  const schemaSource = readWorkspaceFile('prisma/schema.prisma');
  const migrationSource = readWorkspaceFile(
    'prisma/migrations/20260703010000_disability_certification_schema/migration.sql',
  );

  assert.equal(
    prismaRepositorySource.includes("NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION === '1'"),
    true,
    'Dev seed must be guarded by an explicit opt-in env flag',
  );
  assert.equal(
    domainModuleSource.includes("decision.provider === 'prisma' && shouldSeedDisabilityCertificationPrismaDevRecords()"),
    true,
    'Dev seed must only run when the runtime provider is Prisma',
  );
  assert.equal(
    prismaRepositorySource.includes('storageRef:') || prismaRepositorySource.includes('storageProvider:'),
    false,
    'Prisma material mapper must not return private storage fields',
  );
  assert.equal(
    miniappServiceSource.includes("status: 'not_submitted'"),
    true,
    'not_submitted should only be assembled in miniapp current view',
  );
  assert.equal(schemaSource.includes('not_submitted'), false);
  assert.equal(migrationSource.includes('not_submitted'), false);
  assert.equal(prismaRepositorySource.includes('DisabilityCertificationRepository') && domainModuleSource.includes('DISABILITY_CERTIFICATION_REPOSITORY'), true);
}

function runStatusAndSecretValueGuard() {
  const prismaRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts',
  );
  const allowedStatuses = [
    AuditStatus.PlatformPending,
    AuditStatus.Approved,
    AuditStatus.Rejected,
  ];

  assert.deepEqual(allowedStatuses, ['platform_pending', 'approved', 'rejected']);
  for (const forbidden of ['not_submitted', 'objectKey', 'signature=', 'secret=', 'oss://']) {
    assert.equal(
      prismaRepositorySource.includes(forbidden),
      false,
      `Production Prisma runtime source must not contain ${forbidden}`,
    );
  }
}

async function runHealthStartupGuard() {
  const controller = new HealthController({
    collect: async () => {
      throw new Error('diagnostics provider unavailable');
    },
  });

  const health = await controller.getHealth();
  assert.equal(health.ok, true);
  assert.equal(health.service, 'nuanyi-api');
  assert.equal(health.sampleStatus, 'submitted');
  assert.deepEqual(health.diagnostics, [
    {
      key: 'foundation.diagnostics',
      status: 'degraded',
      details: {
        reason: 'diagnostics collect failed',
      },
    },
  ]);
}

function runSmokeDocGuard() {
  const smokeDoc = readWorkspaceFile('docs/tasks/api/disability-certification-smoke.md');

  for (const expected of [
    'NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1',
    'x-miniapp-session-user-id: user-disability-dev-pending',
    'x-admin-session-account-id: admin-disability-dev',
    'GET /api/v1/miniapp/disability-certification/current',
    'GET /api/v1/admin/disability-certification-audit-tasks',
    'POST /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/reviews',
    'GET /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/logs',
    'GET /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/status-history',
  ]) {
    assert.equal(smokeDoc.includes(expected), true, `Smoke doc should mention ${expected}`);
  }
}

async function main() {
  runSourceBoundaryGuard();
  runStatusAndSecretValueGuard();
  await runHealthStartupGuard();
  runSmokeDocGuard();
  console.log('disability certification production guard passed');
}

void main();
