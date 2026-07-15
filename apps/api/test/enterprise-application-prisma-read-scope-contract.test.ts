import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import {
  PrismaApplicationReadRowLike,
  ResumeLeadPrismaReadRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-read-repository';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { createDomain } from './support/resume-lead-test-support';

function createApplicationReadRow(): PrismaApplicationReadRowLike {
  const application = createDomain().getEnterpriseApplication(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
  );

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
    statusHistory: application.statusHistory.map((item) => ({
      id: item.historyId,
      fromStatus: item.fromStatus ?? null,
      toStatus: item.toStatus,
      sourceType: item.sourceType,
      operatorId: item.operatorId ?? null,
      remark: item.remark ?? null,
      createdAt: item.createdAt,
    })),
    resumeAttachments: [],
  };
}

async function runEnterpriseApplicationPrismaReadScopeContract() {
  const row = createApplicationReadRow();
  const readRepository = new ResumeLeadPrismaReadRepository({
    application: {
      async findMany() {
        return [];
      },
      async findFirst(args) {
        const where = (args.where ?? {}) as { applicationId?: string; companyId?: string };
        if (where.applicationId !== row.id) {
          return null;
        }
        if (where.companyId && where.companyId !== row.companyId) {
          return null;
        }
        return row;
      },
      async count(args) {
        const where = (args.where ?? {}) as { applicationId?: string };
        return where.applicationId === row.id ? 1 : 0;
      },
      async groupBy() {
        return [];
      },
    },
    interview: {
      async findMany() {
        return [];
      },
      async findFirst() {
        return null;
      },
      async count() {
        return 0;
      },
      async groupBy() {
        return [];
      },
    },
    applicationLead: {
      async findMany() {
        return [];
      },
      async findFirst() {
        return null;
      },
      async groupBy() {
        return [];
      },
    },
  });
  const domain = new ResumeLeadDomainService(new ResumeLeadRepository(), readRepository);
  const service = new EnterpriseApplicationApplicationService(domain);

  await assert.rejects(
    () => service.getDetail({ companyId: 'company-other', accountId: 'enterprise-account-2' }, row.id),
    ForbiddenException,
  );
  await assert.rejects(
    () => service.cancel({ companyId: 'company-other', accountId: 'enterprise-account-2' }, row.id, { reason: '越权取消' }),
    ForbiddenException,
  );
  await assert.rejects(
    () => service.getDetail({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, 'missing-application'),
    NotFoundException,
  );
}

void runEnterpriseApplicationPrismaReadScopeContract().then(() => {
  console.log('enterprise application prisma read scope contract passed');
});
