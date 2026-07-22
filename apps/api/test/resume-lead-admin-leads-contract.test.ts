import assert from 'node:assert/strict';
import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { EnterpriseInterviewApplicationService } from '../src/modules/apps/enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../src/modules/apps/enterprise/interviews/interview.controller';
import { MiniappApplicationApplicationService } from '../src/modules/apps/miniapp/applications/application.application-service';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../src/modules/apps/miniapp/interviews/interview.controller';
import { MiniappResumeApplicationService } from '../src/modules/apps/miniapp/resume/resume.application-service';
import {
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  InterviewReadModel,
} from '../src/modules/domain/applications/resume-lead.contracts';
import {
  createResumeLeadPersistenceDiagnostic,
  createResumeLeadReadRepositoryProviderForMode,
  createResumeLeadWriteRepositoryProviderForMode,
} from '../src/modules/domain/applications/resume-lead.persistence';
import {
  applicationLeadReadPrismaInclude,
  applicationLeadReadPrismaOrderBy,
  applicationReadPrismaInclude,
  applicationReadPrismaOrderBy,
  buildAdminApplicationLeadReadDetailWhere,
  buildAdminApplicationLeadReadWhere,
  buildEnterpriseApplicationReadDetailWhere,
  buildEnterpriseApplicationReadWhere,
  buildCandidateInterviewReadDetailWhere,
  buildCandidateInterviewReadWhere,
  buildEnterpriseInterviewReadDetailWhere,
  buildEnterpriseInterviewReadWhere,
  interviewReadPrismaInclude,
  interviewReadPrismaOrderBy,
  mapPrismaApplicationLeadReadRowToReadModel,
  mapPrismaInterviewReadRowToReadModel,
} from '../src/modules/domain/applications/resume-lead.prisma-mapper';
import {
  createResumeLeadReadRepositoryProvider,
  createResumeLeadReadRepositoryProviderFromUnknown,
  createResumeLeadReadPaginationPlan,
  resolveResumeLeadPersistenceMode,
  RESUME_LEAD_PRISMA_READ_REPOSITORY,
  ResumeLeadPrismaReadRepositoryPort,
  ResumeLeadPrismaReadRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-read-repository';
import {
  createResumeLeadWriteRepositoryProvider,
  createResumeLeadWriteRepositoryProviderFromUnknown,
  RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
  ResumeLeadPrismaWriteRepositoryPort,
  ResumeLeadPrismaWriteRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-write-repository';
import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';

import {
  assertModelContains,
  createDomain,
  PrismaReadyReadBoundaryRepository,
  readWorkspaceDirectory,
  readWorkspaceFile,
  RecordingReadRepository,
  RecordingWriteRepository,
} from './support/resume-lead-test-support';

function adminContext(accountId = 'admin-demo-1') {
  return createRequestContext({
    source: 'admin',
    actor: { actorId: accountId, actorType: 'platform_admin', accountId },
    roles: [PlatformRoleCode.PlatformAdmin],
    permissions: Object.values(PlatformPermissionCode),
  });
}

async function runAdminApplicationLeadsContract() {
  const domain = createDomain();
  const service = new AdminApplicationLeadApplicationService(domain);

  await assert.rejects(() => service.list(adminContext(''), {}), /Admin scope is required/);

  const list = await service.list(adminContext(), { page: 1, pageSize: 10 });
  assert.equal(list.items.length, 3);
  assert.equal(list.items[0]?.leadId, 'lead-demo-3');
  assert.equal(list.items[0]?.applicationStatus, 'viewed');
  assert.equal(list.items[0]?.leadStatus, 'following');
  assert.equal(list.items[0]?.job.title, '运营助理');
  assert.equal(list.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(list.items[0]?.candidate.mobileMasked, '138****5678');
  assert.equal(typeof list.items[0]?.latestUpdatedAt, 'string');
  assert.equal(typeof list.items[0]?.statusStartedAt, 'string');
  assert.equal(typeof list.items[0]?.statusDurationDays, 'number');

  const pageTwo = await service.list(adminContext(), { page: 2, pageSize: 1 });
  assert.equal(pageTwo.pagination.totalItems, 3);
  assert.equal(pageTwo.pagination.totalPages, 3);
  assert.equal(pageTwo.items[0]?.leadId, 'lead-demo-2');

  const filtered = await service.list(
    adminContext(),
    {
      candidateNameOrMobile: '13812345678',
      companyName: '暖益科技',
      jobTitle: '客服',
      status: 'pending_assignment',
      city: '杭州市',
      submittedFrom: '2026-07-01T00:00:00.000Z',
      submittedTo: '2026-07-01T23:59:59.999Z',
      page: 1,
      pageSize: 10,
    },
  );
  assert.deepEqual(
    filtered.items.map((item) => item.leadId),
    ['lead-demo-1'],
  );

  const statusTab = await service.list(adminContext(), {
    status: 'pending_assignment',
    slaStatus: 'overdue',
    page: 1,
    pageSize: 1,
  });
  assert.deepEqual(statusTab.items.map((item) => item.leadId), ['lead-demo-1']);
  assert.equal(statusTab.pagination.totalItems, 1);
  assert.deepEqual(statusTab.statusCounts, {
    total: 2,
    pending_assignment: 1,
    pending_follow: 0,
    following: 1,
    completed: 0,
  });

  const detail = await service.getDetail(adminContext(), 'lead-demo-1');
  assert.equal(detail.leadId, 'lead-demo-1');
  assert.equal(detail.resumeSummary.name, '林小暖');
  assert.equal(detail.followRecords.length, 0);
  assert.equal(detail.followUpRecords.length, 0);
  assert.equal(detail.statusHistory[0]?.toStatus, 'submitted');
  assert.equal(JSON.stringify(detail).includes('13812345678'), false);
  assert.equal(JSON.stringify(detail).includes('330106199001011234'), false);
}

async function runAdminLeadStateMachineContract() {
  const domain = createDomain();
  const service = new AdminApplicationLeadApplicationService(domain);
  const scope = adminContext();

  const assigned = await service.assign(scope, 'lead-demo-1', { assignedTo: 'service-staff-1' });
  assert.equal(assigned.leadStatus, 'pending_follow');
  assert.equal(assigned.assignedTo, 'service-staff-1');
  assert.equal(assigned.assignedStaffId, 'service-staff-1');
  assert.equal(assigned.statusDurationDays, 0);
  assert.equal(typeof assigned.statusStartedAt, 'string');

  const reassigned = await service.assign(scope, 'lead-demo-1', { assignedTo: 'service-staff-2' });
  assert.equal(reassigned.leadStatus, 'pending_follow');
  assert.equal(reassigned.assignedTo, 'service-staff-2');
  assert.equal(reassigned.followUpRecords.length, 0);

  const firstFollow = await service.follow(scope, 'lead-demo-1', {
    contactTarget: 'candidate',
    note: '已电话沟通，候选人愿意等待企业反馈',
    demandTags: ['稳定就业'],
    nextFollowAt: '2026-07-03T09:00:00.000Z',
  });
  assert.equal(firstFollow.leadStatus, 'following');
  assert.equal(firstFollow.followUpRecords.length, 1);
  assert.equal(firstFollow.followRecords.length, 1);
  assert.equal(firstFollow.followUpRecords[0]?.contactResult, 'follow_recorded');
  assert.equal(firstFollow.followUpRecords[0]?.operatorId, 'admin-demo-1');
  assert.equal(firstFollow.latestRemark, '已电话沟通，候选人愿意等待企业反馈');

  const secondFollow = await service.follow(scope, 'lead-demo-1', {
    contactTarget: 'enterprise',
    note: '企业 HR 表示明天查看简历',
  });
  assert.equal(secondFollow.leadStatus, 'following');
  assert.equal(secondFollow.followUpRecords.length, 2);

  const completed = await service.complete(scope, 'lead-demo-1', { completionReason: 'matched_success' });
  assert.equal(completed.leadStatus, 'completed');
  assert.equal(completed.completionReason, 'matched_success');
  assert.equal(completed.followUpRecords.length, 2);
}

async function runAdminLeadOverrideContract() {
  const domain = createDomain();
  const service = new AdminApplicationLeadApplicationService(
    domain,
    new InProcessAuditLogWriter(),
    new StationMessageService(new StationMessageRepository()),
  );
  const messageService = new StationMessageService(new StationMessageRepository());
  const miniappApplicationService = new MiniappApplicationApplicationService(domain, messageService);
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain, null, undefined, messageService);
  const scope = adminContext();
  await enterpriseApplicationService.markSuitable(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
    { remark: '平台代录前先进入待邀约' },
  );

  const platformViewed = await service.overrideStatus(scope, 'lead-demo-3', {
    targetStatus: ApplicationStatus.Viewed,
    reason: '平台电话确认企业已查看简历',
    operatorName: '客服小王',
    contactTarget: 'enterprise',
  });
  assert.equal(platformViewed.applicationStatus, ApplicationStatus.Viewed);
  assert.equal(platformViewed.statusHistory.at(-1)?.sourceType, 'platform');
  assert.equal(platformViewed.statusHistory.at(-1)?.remark, '客服小王：平台电话确认企业已查看简历');
  assert.equal(platformViewed.followRecords.at(-1)?.note, '客服小王：平台电话确认企业已查看简历');
  assert.equal(platformViewed.followRecords.at(-1)?.contactTarget, 'enterprise');

  const miniappOverrideDetail = await miniappApplicationService.getDetail({ userId: 'user-demo-3' }, 'application-demo-3');
  assert.equal(miniappOverrideDetail.status, ApplicationStatus.Viewed);
  assert.equal(miniappOverrideDetail.statusHistory.at(-1)?.sourceType, 'platform');
  assert.equal(miniappOverrideDetail.statusHistory.at(-1)?.remark, '客服小王：平台电话确认企业已查看简历');

  const enterpriseOverrideDetail = await enterpriseApplicationService.getDetail(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-3',
  );
  assert.equal(enterpriseOverrideDetail.status, ApplicationStatus.Viewed);
  assert.equal(enterpriseOverrideDetail.statusHistory.at(-1)?.sourceType, 'platform');

  const invited = await service.overrideStatus(scope, 'lead-demo-1', {
    targetStatus: 'interview_invited',
    reason: '平台电话代录面试邀约',
    operatorName: '客服小王',
    interviewInfo: {
      interviewTime: '2026-07-12T10:00:00.000Z',
      interviewMethod: 'online',
      interviewAddress: 'https://meeting.example.com/override',
      contactName: '企业HR',
      contactMobile: '13900002222',
    },
  });
  assert.equal(invited.applicationStatus, 'interview_invited');
  assert.equal(invited.statusHistory.at(-1)?.toStatus, 'interview_invited');
  assert.equal(invited.followRecords.at(-1)?.note, '客服小王：平台电话代录面试邀约');

  const interviewId = domain.listCandidateInterviews({ userId: 'user-demo-1' }, {}).items[0]?.interview.interviewId;
  assert.ok(interviewId);
  await domain.transitionCandidateInterview({ userId: 'user-demo-1' }, interviewId, {
    status: InterviewStatus.PendingInterview,
    remark: '候选人接受面试',
  });

  const passed = await service.overrideStatus(scope, 'lead-demo-1', {
    targetStatus: 'interview_passed',
    reason: '平台回访确认面试通过',
    operatorName: '客服小王',
  });
  assert.equal(passed.applicationStatus, 'interview_invited');
  assert.equal(passed.followRecords.at(-1)?.note, '客服小王：平台回访确认面试通过');

  const detail = await service.getDetail(scope, 'lead-demo-1');
  assert.equal(detail.applicationStatus, 'interview_invited');
  assert.equal(detail.followRecords.at(-1)?.note, '客服小王：平台回访确认面试通过');
}

async function runAdminLeadUnifiedFollowupContract() {
  const domain = createDomain();
  const auditLogWriter = new InProcessAuditLogWriter();
  const service = new AdminApplicationLeadApplicationService(domain, auditLogWriter);
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const scope = adminContext();

  const assigned = await service.assign(scope, 'lead-demo-1', { assignedTo: 'service-staff-1' });
  assert.equal(assigned.leadStatus, 'pending_follow');

  const contentOnly = await service.unifiedFollowup(scope, 'application-demo-1', {
    contactTarget: 'candidate',
    note: '统一入口补录首次电话跟进',
  });
  assert.equal(contentOnly.applicationStatus, ApplicationStatus.Submitted);
  assert.equal(contentOnly.leadStatus, DeliveryLeadStatus.Following);
  assert.equal(contentOnly.followRecords.length, 1);
  assert.equal(contentOnly.followRecords[0]?.note, '统一入口补录首次电话跟进');

  const statusOnly = await service.unifiedFollowup(scope, 'application-demo-2', {
    contactTarget: 'enterprise',
    applicationStatus: ApplicationStatus.Viewed,
  });
  assert.equal(statusOnly.applicationStatus, ApplicationStatus.Viewed);
  assert.equal(statusOnly.followRecords.length, 0);
  assert.equal(statusOnly.statusHistory.at(-1)?.toStatus, ApplicationStatus.Viewed);

  const suitable = await enterpriseApplicationService.markSuitable(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
    { remark: '进入统一邀约前先标记合适' },
  );
  assert.equal(suitable.status, ApplicationStatus.SuitablePendingInvite);

  const invited = await service.unifiedFollowup(scope, 'application-demo-1', {
    contactTarget: 'enterprise',
    applicationStatus: ApplicationStatus.InterviewInvited,
    note: '统一入口代录面试邀约',
    interviewInfo: {
      interviewTime: '2026-07-18T10:00:00.000Z',
      interviewMethod: 'online',
      interviewAddress: 'https://meeting.example.com/unified-followup',
      contactName: '企业HR',
      contactMobile: '13900002222',
    },
  });
  assert.equal(invited.applicationStatus, ApplicationStatus.InterviewInvited);
  assert.equal(invited.followRecords.at(-1)?.note, '统一入口代录面试邀约');
  assert.equal(invited.latestInterview?.interviewTime, '2026-07-18T10:00:00.000Z');
  const invitedInterviewId = invited.latestInterview?.interviewId;
  assert.ok(invitedInterviewId);

  const reinvited = await service.unifiedFollowup(scope, 'application-demo-1', {
    contactTarget: 'enterprise',
    applicationStatus: ApplicationStatus.InterviewInvited,
    interviewInfo: {
      interviewTime: '2026-07-19T15:30:00.000Z',
      interviewMethod: 'onsite',
      interviewAddress: '杭州市西湖区学院路 1 号',
      contactName: '新 HR',
      contactMobile: '13900003333',
      remark: '平台更新面试邀约信息',
    },
  });
  assert.equal(reinvited.applicationStatus, ApplicationStatus.InterviewInvited);
  assert.equal(reinvited.latestInterview?.interviewId, invitedInterviewId);
  assert.equal(reinvited.latestInterview?.interviewTime, '2026-07-19T15:30:00.000Z');
  assert.equal(reinvited.latestInterview?.interviewMethod, 'onsite');
  assert.equal(reinvited.latestInterview?.interviewAddress, '杭州市西湖区学院路 1 号');
  assert.equal(reinvited.latestInterview?.contactName, '新 HR');
  assert.equal(reinvited.latestInterview?.contactMobile, '13900003333');

  await assert.rejects(
    () => service.unifiedFollowup(scope, 'application-demo-1', {
      contactTarget: 'candidate',
    }),
    /至少提供跟进内容或新的投递状态/,
  );
  assert.equal(
    auditLogWriter.listEnvelopes().filter(
      (item) =>
        item.category === 'leadWriteActions'
        && item.module === 'admin.application-leads'
        && item.targetObject === 'lead-demo-1'
        && item.outcome === 'accepted',
    ).length,
    3,
  );
}

export async function runResumeLeadAdminLeadsContract() {
  await runAdminApplicationLeadsContract();
  await runAdminLeadStateMachineContract();
  await runAdminLeadOverrideContract();
  await runAdminLeadUnifiedFollowupContract();
}

if (process.argv[1]?.endsWith('resume-lead-admin-leads-contract.test.ts')) {
  void runResumeLeadAdminLeadsContract().then(() => {
    console.log('resume lead admin leads contract passed');
  });
}
