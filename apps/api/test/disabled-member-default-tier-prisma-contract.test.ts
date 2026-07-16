import assert from 'node:assert/strict';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { DisabilityCertificationPrismaRepository } from '../src/modules/domain/disability-certification/disability-certification.prisma-repository';

const calls: unknown[] = [];
const repository = new DisabilityCertificationPrismaRepository({
  $transaction: async (callback) => callback({
    disabilityCertificationApplication: { update: async () => ({}), create: async () => ({}), upsert: async () => ({}) },
    disabilityCertificationMaterial: { createMany: async () => ({}), deleteMany: async () => ({}) },
    disabilityCertificationStatusHistory: { create: async () => ({}) },
    disabilityCertificationOperationLog: { create: async () => ({}) },
    disabledMemberProfile: { upsert: async (args: unknown) => { calls.push(args); } },
  }),
} as never);

void repository.review({ auditTaskId: 'audit-1', applicationId: 'application-1', status: AuditStatus.Approved, latestUpdatedAt: '2026-07-16T01:00:00.000Z', applicant: { userId: 'user-1' } } as never, {} as never, {} as never).then(() => {
  assert.deepEqual(calls, [{ where: { userId: 'user-1' }, create: { userId: 'user-1', tierCode: 'normal', tierUpdatedAt: new Date('2026-07-16T01:00:00.000Z') }, update: {} }]);
  console.log('disabled member default tier prisma contract passed');
});
