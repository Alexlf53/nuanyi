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
  const viewedApplication = await createDomain().markEnterpriseApplicationViewed(
    enterpriseScope,
    'application-demo-1',
    { remark: '企业查看简历' },
  );
  const notSuitableApplication = await createDomain().markEnterpriseApplicationNotSuitable(
    enterpriseScope,
    'application-demo-3',
    { reason: '岗位经验不匹配' },
  );
  const inviteDomain = createDomain();
  const invited = await inviteDomain.inviteEnterpriseApplicationInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/prisma-write',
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
      update: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLead.update', args });
      },
      updateMany: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLead.updateMany', args });
      },
    },
    applicationLeadFollowRecord: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLeadFollowRecord.create', args });
      },
    },
    interview: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'interview.create', args });
      },
      update: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'interview.update', args });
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
  transactionCalls.length = 0;
  operations.length = 0;
  await assert.rejects(
    () => repository.createApplicationWithLead({
      application,
      lead,
      afterPersist: () => {
        throw new Error('station message write failed');
      },
    }),
    /station message write failed/,
  );
  assert.deepEqual(transactionCalls, ['begin']);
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
  const updatedApplication = await repository.updateApplicationStatus({ application: viewedApplication });
  assert.equal(updatedApplication.status, ApplicationStatus.Viewed);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.update', 'applicationStatusHistory.create', 'applicationLead.updateMany'],
  );
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, viewedApplication.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.Viewed);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).fromStatus, ApplicationStatus.Submitted);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.Viewed);
  assertLeadStatusSyncOperation(operations[2], viewedApplication);

  operations.length = 0;
  transactionCalls.length = 0;
  await assert.rejects(
    () => repository.updateApplicationStatus({
      application: viewedApplication,
      afterPersist: () => {
        throw new Error('station message write failed');
      },
    }),
    /station message write failed/,
  );
  assert.deepEqual(transactionCalls, ['begin']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.update', 'applicationStatusHistory.create', 'applicationLead.updateMany'],
  );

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

  operations.length = 0;
  transactionCalls.length = 0;
  await assert.rejects(
    () => repository.inviteEnterpriseApplicationInterview({
      ...invited,
      afterPersist: () => {
        throw new Error('station message write failed');
      },
    }),
    /station message write failed/,
  );
  assert.deepEqual(transactionCalls, ['begin']);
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

  assert.equal(createResumeLeadWriteRepositoryProvider(prisma) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown(prisma) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown({}), null);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown({
    ...prisma,
    applicationLeadFollowRecord: undefined,
  }), null);
  assert.equal(createResumeLeadWriteRepositoryProvider(undefined), null);
  assert.equal(typeof RESUME_LEAD_PRISMA_WRITE_REPOSITORY, 'symbol');

  operations.length = 0;
  transactionCalls.length = 0;
  const interviewTransition = await inviteDomain.transitionInterview(
    enterpriseScope,
    invited.interview.interviewId,
    { status: InterviewStatus.PendingInterview, remark: '候选人接受面试' },
  );
  await repository.updateInterviewStatus({ interview: interviewTransition });
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['interview.update', 'interviewStatusHistory.create'],
  );
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, interviewTransition.interviewId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, InterviewStatus.PendingInterview);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).interviewId, interviewTransition.interviewId);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, InterviewStatus.PendingInterview);

  const leadDomain = createDomain();
  const assigned = await leadDomain.assignAdminLead(
    { accountId: 'admin-demo-1' },
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );
  operations.length = 0;
  transactionCalls.length = 0;
  await repository.updateAdminLead({ lead: assigned.lead });
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(operations.map((operation) => operation.delegate), ['applicationLead.update']);
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, assigned.lead.leadId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).leadStatus, DeliveryLeadStatus.PendingFollow);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).assignedStaffId, 'service-staff-1');

  const followed = await leadDomain.followAdminLead(
    { accountId: 'admin-demo-1' },
    'lead-demo-1',
    { contactTarget: 'candidate', note: '已电话沟通', demandTags: ['稳定就业'] },
  );
  const latestFollowRecord = followed.lead.followRecords.at(-1);
  operations.length = 0;
  transactionCalls.length = 0;
  await repository.updateAdminLead({ lead: followed.lead, followRecord: latestFollowRecord });
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['applicationLead.update', 'applicationLeadFollowRecord.create'],
  );
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).leadStatus, DeliveryLeadStatus.Following);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).leadId, followed.lead.leadId);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).contactResult, 'follow_recorded');

  const completed = await leadDomain.completeAdminLead(
    { accountId: 'admin-demo-1' },
    'lead-demo-1',
    { completionReason: 'matched_success' },
  );
  operations.length = 0;
  transactionCalls.length = 0;
  await repository.updateAdminLead({ lead: completed.lead });
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(operations.map((operation) => operation.delegate), ['applicationLead.update']);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).leadStatus, DeliveryLeadStatus.Completed);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).completionReason, 'matched_success');
}

function assertLeadStatusSyncOperation(
  operation: { delegate: string; args: Record<string, unknown> } | undefined,
  application: ApplicationRecord,
) {
  assert.equal(operation?.delegate, 'applicationLead.updateMany');
  assert.deepEqual(operation?.args.where, { applicationId: application.applicationId });
  assert.deepEqual(operation?.args.data, {
    applicationStatus: application.status,
    statusStartedAt: application.statusHistory.at(-1)?.createdAt ?? application.updatedAt,
    latestRemark: application.statusHistory.at(-1)?.remark,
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
  const viewedWriteRepository = new RecordingWriteRepository();
  const viewedDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, viewedWriteRepository);
  const viewed = await viewedDomain.markEnterpriseApplicationViewed(
    enterpriseScope,
    'application-demo-1',
    { remark: '企业查看简历' },
  );
  assert.equal(viewedWriteRepository.calls.at(-1)?.action, 'updateApplicationStatus');
  assert.equal(viewedWriteRepository.calls.at(-1)?.application.applicationId, 'application-demo-1');
  assert.equal(viewedWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.Viewed);
  assert.equal(viewed.statusHistory.at(-1)?.toStatus, ApplicationStatus.Viewed);
  assert.equal(
    viewedDomain.getEnterpriseApplication(enterpriseScope, 'application-demo-1').status,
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
    { interviewTime: '2026-07-04T10:00:00.000Z', interviewMethod: 'online', interviewLink: 'https://meeting.example.com/prisma-write-1' },
  );
  assert.equal(inviteReadRepository.calls.at(-1), `getEnterpriseApplicationReadModel:company-demo-1:${suitable.applicationId}`);
  assert.equal(inviteWriteRepository.calls.at(-1)?.action, 'inviteEnterpriseApplicationInterview');
  assert.equal(inviteWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.InterviewInvited);
  assert.equal(inviteWriteRepository.calls.at(-1)?.interview?.status, InterviewStatus.PendingConfirmation);
  assert.equal(invited.interview.applicationId, suitable.applicationId);
  assert.equal(inviteWriteDomain.listEnterpriseInterviews(enterpriseScope, {}).pagination.totalItems, 0);

  const interviewWriteRepository = new RecordingWriteRepository();
  const interviewReadRepository = new RecordingReadRepository({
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
  const interviewWriteDomain = new ResumeLeadDomainService(
    new ResumeLeadRepository(),
    interviewReadRepository,
    interviewWriteRepository,
  );
  const interviewCreated = await interviewWriteDomain.inviteEnterpriseApplicationInterview(
    enterpriseScope,
    suitable.applicationId,
    { interviewTime: '2026-07-04T10:00:00.000Z', interviewMethod: 'online', interviewLink: 'https://meeting.example.com/prisma-write-2' },
  );
  const accepted = await interviewWriteDomain.transitionInterview(
    enterpriseScope,
    interviewCreated.interview.interviewId,
    { status: InterviewStatus.PendingInterview, remark: '候选人接受面试' },
  );
  assert.equal(interviewWriteRepository.calls.at(-1)?.action, 'updateInterviewStatus');
  assert.equal(interviewWriteRepository.calls.at(-1)?.interview?.interviewId, accepted.interviewId);
  assert.equal(interviewWriteRepository.calls.at(-1)?.interview?.status, InterviewStatus.PendingInterview);
  assert.equal(interviewWriteDomain.listEnterpriseInterviews(enterpriseScope, {}).pagination.totalItems, 0);

  const passedInterview = {
    ...accepted,
    status: InterviewStatus.Passed,
  };
  const reinviteWriteRepository = new RecordingWriteRepository();
  const reinviteReadRepository = new RecordingReadRepository({
    application: suitable,
    interviewModel: {
      interview: passedInterview,
      application: suitable,
    },
    leadModel: { lead: createDomain().getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1').lead, application: suitable },
  });
  const reinviteWriteDomain = new ResumeLeadDomainService(
    new ResumeLeadRepository(),
    reinviteReadRepository,
    reinviteWriteRepository,
  );
  const reinvited = await reinviteWriteDomain.reinviteEnterpriseApplicationInterview(
    enterpriseScope,
    passedInterview.interviewId,
    { interviewTime: '2026-07-09T10:00:00.000Z', interviewMethod: 'onsite', interviewLocation: '合同现场地址' },
  );
  assert.equal(
    reinviteReadRepository.calls.includes(`getEnterpriseInterviewReadModel:company-demo-1:${passedInterview.interviewId}`),
    true,
  );
  assert.equal(reinviteReadRepository.calls.includes('listEnterpriseInterviewReadModels:company-demo-1'), true);
  assert.equal(reinviteWriteRepository.calls.at(-1)?.action, 'inviteEnterpriseApplicationInterview');
  assert.equal(reinviteWriteRepository.calls.at(-1)?.application?.status, ApplicationStatus.InterviewInvited);
  assert.equal(reinviteWriteRepository.calls.at(-1)?.interview?.status, InterviewStatus.PendingConfirmation);
  assert.equal(reinvited.previousInterview.status, InterviewStatus.Passed);
  assert.equal(reinvited.interview.status, InterviewStatus.PendingConfirmation);
  assert.equal(reinviteWriteDomain.listEnterpriseInterviews(enterpriseScope, {}).pagination.totalItems, 0);

  const leadWriteRepository = new RecordingWriteRepository();
  const leadWriteDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, leadWriteRepository);
  const leadAssigned = await leadWriteDomain.assignAdminLead(
    { accountId: 'admin-demo-1' },
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );
  assert.equal(leadWriteRepository.calls.at(-1)?.action, 'updateAdminLead');
  assert.equal(leadWriteRepository.calls.at(-1)?.lead?.leadStatus, DeliveryLeadStatus.PendingFollow);
  assert.equal(leadAssigned.lead.leadStatus, DeliveryLeadStatus.PendingFollow);
  assert.equal(
    leadWriteDomain.getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1').lead.leadStatus,
    DeliveryLeadStatus.PendingAssignment,
  );

  const followFixtureDomain = createDomain();
  const followFixture = followFixtureDomain.getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-2');
  const leadFollowReadRepository = new RecordingReadRepository({
    application: followFixture.application,
    interviewModel: {
      interview: {
        interviewId: 'interview-unused',
        applicationId: followFixture.application.applicationId,
        status: InterviewStatus.PendingConfirmation,
        statusHistory: [],
        createdAt: followFixture.application.updatedAt,
        updatedAt: followFixture.application.updatedAt,
      },
      application: followFixture.application,
    },
    leadModel: followFixture,
  });
  const leadFollowWriteRepository = new RecordingWriteRepository();
  const leadFollowWriteDomain = new ResumeLeadDomainService(
    new ResumeLeadRepository(),
    leadFollowReadRepository,
    leadFollowWriteRepository,
  );
  const leadFollowed = await leadFollowWriteDomain.followAdminLead(
    { accountId: 'admin-demo-1' },
    'lead-demo-2',
    { contactTarget: 'candidate', note: '已电话沟通' },
  );
  assert.equal(leadFollowReadRepository.calls.at(-1), 'getAdminLeadReadModel:lead-demo-2');
  assert.equal(leadFollowWriteRepository.calls.at(-1)?.action, 'updateAdminLead');
  assert.equal(leadFollowWriteRepository.calls.at(-1)?.lead?.leadStatus, DeliveryLeadStatus.Following);
  assert.equal(leadFollowWriteRepository.calls.at(-1)?.followRecord?.contactResult, 'follow_recorded');
  assert.equal(leadFollowed.lead.followRecords.length, 1);

  const failingWriteRepository = new RecordingWriteRepository();
  failingWriteRepository.updateAdminLead = async () => {
    throw new Error('write transaction failed');
  };
  const failingDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, failingWriteRepository);
  await assert.rejects(
    () => failingDomain.assignAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1', { assignedTo: 'service-staff-1' }),
    /write transaction failed/,
  );

  const failingInterviewWriteRepository = new RecordingWriteRepository();
  failingInterviewWriteRepository.updateInterviewStatus = async () => {
    throw new Error('interview transaction failed');
  };
  const failingInterviewDomain = new ResumeLeadDomainService(
    new ResumeLeadRepository(),
    inviteReadRepository,
    failingInterviewWriteRepository,
  );
  const failingInterviewCreated = await failingInterviewDomain.inviteEnterpriseApplicationInterview(
    enterpriseScope,
    suitable.applicationId,
    { interviewTime: '2026-07-04T10:00:00.000Z', interviewMethod: 'online', interviewLink: 'https://meeting.example.com/prisma-write-3' },
  );
  await assert.rejects(
    () => failingInterviewDomain.transitionInterview(
      enterpriseScope,
      failingInterviewCreated.interview.interviewId,
      { status: InterviewStatus.PendingInterview },
    ),
    /interview transaction failed/,
  );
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
