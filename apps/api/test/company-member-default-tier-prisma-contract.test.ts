import assert from 'node:assert/strict';
import { CompanyOnboardingPrismaRepository } from '../src/modules/domain/company-onboarding/company-onboarding.prisma-repository';

const calls: Array<{ update?: unknown; upsert?: unknown }> = [];
const repository = new CompanyOnboardingPrismaRepository({
  $transaction: async (callback) => callback({
    companyOnboardingAuditTask: { update: async (args: unknown) => { calls.push({ update: args }); }, create: async () => {}, findFirst: async () => null, findUnique: async () => null, findMany: async () => [], count: async () => 0 },
    companyMemberProfile: { upsert: async (args: unknown) => { calls.push({ upsert: args }); } },
    file: { upsert: async () => {}, findUnique: async () => null },
    companyOnboardingAuditHistory: { create: async () => {} },
    companyOnboardingOperationLog: { create: async () => {} },
  }),
} as never);

void repository.saveReview({ auditTaskId: 'audit-1', auditType: 'company_onboarding', authStatus: 'approved', status: 'approved', rejectReason: null, submittedAt: '2026-07-16T00:00:00.000Z', reviewedAt: '2026-07-16T01:00:00.000Z', latestUpdatedAt: '2026-07-16T01:00:00.000Z', uniqueKey: 'key', reviewerId: 'admin-1', company: { companyId: 'company-1' } } as never).then(() => { assert.equal(calls.length, 2); assert.deepEqual(calls[1].upsert, { where: { companyId: 'company-1' }, create: { companyId: 'company-1', tierCode: 'normal', tierUpdatedAt: new Date('2026-07-16T01:00:00.000Z') }, update: {} }); console.log('company member default tier prisma contract passed'); });
