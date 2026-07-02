import assert from 'node:assert/strict';
import { ApplicationRecord } from '../src/modules/domain/applications/resume-lead.contracts';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import {
  createResumeLeadWriteRepositoryProvider,
  createResumeLeadWriteRepositoryProviderFromUnknown,
  RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
  ResumeLeadPrismaWriteRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-write-repository';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { ApplicationStatus, DeliveryLeadStatus, InterviewStatus } from '@nuanyi/shared-kernel';

import {
  createDomain,
  RecordingReadRepository,
  RecordingWriteRepository,
} from './support/resume-lead-test-support';

async function runApplicationPrismaWriteUowContract() {
  const domain = createDomain();
  const { application, lead } = await domain.createMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
  const suitableApplication = await createDomain().markEnterpriseApplicationSuitable(
    enterpriseScope,
    'application-demo-1',
    { remark: '候选人与岗位匹配' },
  );
  const notSuitableApplication = await createDomain().markEnterpriseApplicationNotSuitable(
    enterpriseScope,
    'application-demo-3',
    { reason: '岗位经验不匹配' },
  );
  const inviteDomain = createDomain();
  await inviteDomain.markEnterpriseApplicationSuitable(enterpriseScope, 'application-demo-1', {
    remark: '进入邀约前置状态',
  });
  const invited = await inviteDomain.inviteEnterpriseApplicationInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    remark: '线上初面',
  });
  const operations: Array<{ delegate: string; args: Record<string, unknown> }> = [];
  const transactionBoundClient = {
    application: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.create', args });
      },
      update: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.update', args });
      },
    },
    applicationStatusHistory: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationStatusHistory.create', args });
      },
    },
    applicationLead: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLead.create', args });
      },
      updateMany: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLead.updateMany', args });
      },
    },
    interview: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'interview.create', args });
      },
    },
    interviewStatusHistory: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'interviewStatusHistory.create', args });
      },
    },
  };
  const transactionCalls: string[] = [];
  const prisma = {
    ...transactionBoundClient,
    $transaction: async <T>(callback: (tx: typeof transactionBoundClient) => Promise<T>) => {
      transactionCalls.push('begin');
      const result = await callback(transactionBoundClient);
      transactionCalls.push('commit');

      return result;
    },
  };
  const repository = new ResumeLeadPrismaWriteRepository(prisma);
  const result = await repository.createApplicationWithLead({ application, lead });

  assert.equal(result.application.applicationId, application.applicationId);
  assert.equal(result.lead.leadId, lead.leadId);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.create', 'applicationStatusHistory.create', 'applicationLead.create'],
  );
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).id, application.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).resumeSnapshot, application.resumeSnapshot);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).applicationId, application.applicationId);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.Submitted);
  assert.deepEqual((operations[2]?.args.data as Record<string, unknown>).id, lead.leadId);
  assert.deepEqual((operations[2]?.args.data as Record<string, unknown>).leadStatus, DeliveryLeadStatus.PendingAssignment);

  operations.length = 0;
  transactionCalls.length = 0;
  const updatedApplication = await repository.updateApplicationStatus({ application: suitableApplication });
  assert.equal(updatedApplication.status, ApplicationStatus.SuitablePendingInvite);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.update', 'applicationStatusHistory.create', 'applicationLead.updateMany'],
  );
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, suitableApplication.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.SuitablePendingInvite);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).fromStatus, ApplicationStatus.Submitted);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.SuitablePendingInvite);
  assertLeadStatusSyncOperation(operations[2], suitableApplication);

  operations.length = 0;
  transactionCalls.length = 0;
  const notSuitableUpdate = await repository.updateApplicationStatus({ application: notSuitableApplication });
  assert.equal(notSuitableUpdate.status, ApplicationStatus.NotSuitable);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.update', 'applicationStatusHistory.create', 'applicationLead.updateMany'],
  );
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, notSuitableApplication.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.NotSuitable);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).fromStatus, ApplicationStatus.Viewed);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.NotSuitable);
  assertLeadStatusSyncOperation(operations[2], notSuitableApplication);

  operations.length = 0;
  transactionCalls.length = 0;
  const inviteResult = await repository.inviteEnterpriseApplicationInterview(invited);
  assert.equal(inviteResult.application.status, ApplicationStatus.InterviewInvited);
  assert.equal(inviteResult.interview.status, InterviewStatus.PendingConfirmation);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    [
      'application.update',
      'applicationStatusHistory.create',
      'applicationLead.updateMany',
      'interview.create',
      'interviewStatusHistory.create',
    ],
  );
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.InterviewInvited);
  assertLeadStatusSyncOperation(operations[2], invited.application);
  assert.deepEqual((operations[3]?.args.data as Record<string, unknown>).id, invited.interview.interviewId);
  assert.deepEqual((operations[3]?.args.data as Record<string, unknown>).applicationId, invited.application.applicationId);
  assert.deepEqual((operations[3]?.args.data as Record<string, unknown>).status, InterviewStatus.PendingConfirmation);
  assert.deepEqual(
    (operations[4]?.args.data as Record<string, unknown>).interviewId,
    invited.interview.interviewId,
  );
  assert.deepEqual(
    (operations[4]?.args.data as Record<string, unknown>).toStatus,
    InterviewStatus.PendingConfirmation,
  );
  assert.equal(createResumeLeadWriteRepositoryProvider(prisma) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown(prisma) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown({}), null);
  assert.equal(createResumeLeadWriteRepositoryProvider(undefined), null);
  assert.equal(typeof RESUME_LEAD_PRISMA_WRITE_REPOSITORY, 'symbol');
}

function assertLeadStatusSyncOperation(
  operation: { delegate: string; args: Record<string, unknown> } | undefined,
  application: ApplicationRecord,
) {
  assert.equal(operation?.delegate, 'applicationLead.updateMany');
  assert.deepEqual(operation?.args.where, { applicationId: application.applicationId });
  assert.deepEqual(operation?.args.data, {
    applicationStatus: application.status,
    updatedAt: application.updatedAt,
  });
  assert.equal(Object.hasOwn(operation?.args.data as Record<string, unknown>, 'leadStatus'), false);
  assert.equal(Object.hasOwn(operation?.args.data as Record<string, unknown>, 'completionReason'), false);
  assert.equal(Object.hasOwn(operation?.args.data as Record<string, unknown>, 'followRecords'), false);
}

async function runApplicationPrismaWriteWiringContract() {
  const fallbackDomain = createDomain();
  const fallbackCreated = await fallbackDomain.createMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  assert.equal(
    fallbackDomain.getEnterpriseApplication(
      { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
      fallbackCreated.application.applicationId,
    ).applicationId,
    fallbackCreated.application.applicationId,
  );
  assert.equal(fallbackDomain.getAdminLead({ accountId: 'admin-demo-1' }, fallbackCreated.lead.leadId).lead.leadId, fallbackCreated.lead.leadId);

  const writeRepository = new RecordingWriteRepository();
  const writeDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, writeRepository);
  const created = await writeDomain.createMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );

  assert.equal(writeRepository.calls.length, 1);
  assert.equal(writeRepository.calls[0]?.action, 'createApplicationWithLead');
  assert.equal(writeRepository.calls[0]?.application.applicationId, created.application.applicationId);
  assert.equal(writeRepository.calls[0]?.lead.leadId, created.lead.leadId);
  assert.throws(
    () => writeDomain.getEnterpriseApplication(
      { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
      created.application.applicationId,
    ),
    /Application not found/,
  );

  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
  const suitableWriteRepository = new RecordingWriteRepository();
  const suitableDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, suitableWriteRepository);
  const suitable = await suitableDomain.markEnterpriseApplicationSuitable(
    enterpriseScope,
    'application-demo-1',
    { remark: '候选人与岗位匹配' },
  );
  assert.equal(suitableWriteRepository.calls.at(-1)?.action, 'updateApplicationStatus');
  assert.equal(suitableWriteRepository.calls.at(-1)?.application.applicationId, 'application-demo-1');
  assert.equal(suitableWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.SuitablePendingInvite);
  assert.equal(suitable.statusHistory.at(-1)?.toStatus, ApplicationStatus.SuitablePendingInvite);
  assert.equal(
    suitableDomain.getEnterpriseApplication(enterpriseScope, 'application-demo-1').status,
    ApplicationStatus.Submitted,
  );

  const notSuitableWriteRepository = new RecordingWriteRepository();
  const notSuitableDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, notSuitableWriteRepository);
  const notSuitable = await notSuitableDomain.markEnterpriseApplicationNotSuitable(
    enterpriseScope,
    'application-demo-3',
    { reason: '岗位经验不匹配' },
  );
  assert.equal(notSuitableWriteRepository.calls.at(-1)?.action, 'updateApplicationStatus');
  assert.equal(notSuitableWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.NotSuitable);
  assert.equal(notSuitable.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Viewed);

  const inviteReadRepository = new RecordingReadRepository({
    application: suitable,
    interviewModel: {
      interview: {
        interviewId: 'interview-unused',
        applicationId: suitable.applicationId,
        status: InterviewStatus.PendingConfirmation,
        statusHistory: [],
        createdAt: suitable.updatedAt,
        updatedAt: suitable.updatedAt,
      },
      application: suitable,
    },
    leadModel: { lead: createDomain().getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1').lead, application: suitable },
  });
  const inviteWriteRepository = new RecordingWriteRepository();
  const inviteWriteDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), inviteReadRepository, inviteWriteRepository);
  const invited = await inviteWriteDomain.inviteEnterpriseApplicationInterview(
    enterpriseScope,
    suitable.applicationId,
    { interviewTime: '2026-07-04T10:00:00.000Z', interviewMethod: 'online' },
  );
  assert.equal(inviteReadRepository.calls.at(-1), `getEnterpriseApplicationReadModel:company-demo-1:${suitable.applicationId}`);
  assert.equal(inviteWriteRepository.calls.at(-1)?.action, 'inviteEnterpriseApplicationInterview');
  assert.equal(inviteWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.InterviewInvited);
  assert.equal(inviteWriteRepository.calls.at(-1)?.interview?.status, InterviewStatus.PendingConfirmation);
  assert.equal(invited.interview.applicationId, suitable.applicationId);
  assert.equal(inviteWriteDomain.listEnterpriseInterviews(enterpriseScope, {}).pagination.totalItems, 0);
}

export async function runResumeLeadPrismaWriteContract() {
  await runApplicationPrismaWriteUowContract();
  await runApplicationPrismaWriteWiringContract();
}

if (process.argv[1]?.endsWith('resume-lead-prisma-write-contract.test.ts')) {
  void runResumeLeadPrismaWriteContract().then(() => {
    console.log('resume lead prisma write contract passed');
  });
}
