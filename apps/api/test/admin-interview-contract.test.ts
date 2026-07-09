import assert from 'node:assert/strict';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { InterviewStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminInterviewApplicationService } from '../src/modules/apps/admin/interviews/interview.application-service';
import { AdminInterviewController } from '../src/modules/apps/admin/interviews/interview.controller';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { EnterpriseInterviewApplicationService } from '../src/modules/apps/enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../src/modules/apps/enterprise/interviews/interview.controller';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../src/modules/apps/miniapp/interviews/interview.controller';
import { createDomain } from './support/resume-lead-test-support';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

class LimitedAdminSessionAdapter extends HeaderSessionAdapter {
  constructor(private readonly permissions: PlatformPermissionCode[]) {
    super();
  }

  override resolveAdmin(headers: { accountId?: string }) {
    const session = super.resolveAdmin(headers);
    if (!session) {
      return null;
    }
    return {
      ...session,
      permissions: this.permissions,
      requestContext: {
        ...session.requestContext,
        permissions: this.permissions,
      },
    };
  }
}

function assertHttpErrorShape(
  error: unknown,
  expectedCode: string,
  expectedMessage: string,
  expectedStatus: number,
) {
  assert.equal(error instanceof BadRequestException || error instanceof NotFoundException, true);
  assert.equal((error as BadRequestException | NotFoundException).getStatus(), expectedStatus);
  assert.deepEqual((error as BadRequestException | NotFoundException).getResponse(), {
    success: false,
    error: {
      code: expectedCode,
      message: expectedMessage,
    },
  });
  const text = JSON.stringify((error as BadRequestException | NotFoundException).getResponse()).toLowerCase();
  for (const forbidden of ['stack', 'domain', 'raw']) {
    assert.equal(text.includes(forbidden), false);
  }
}

async function runAdminInterviewContract() {
  const domain = createDomain();
  const messageService = new StationMessageService(new StationMessageRepository());
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const miniappInterviewController = new MiniappInterviewController(new MiniappInterviewApplicationService(domain, messageService));
  const adminController = new AdminInterviewController(
    new AdminInterviewApplicationService(
      domain,
      new AdminSessionService(
        new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead, PlatformPermissionCode.LeadFollow]),
      ),
      new AuthorizationPolicyService(),
    ),
  );
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备 admin 面试聚合' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewAddress: 'https://meeting.example.com/nuanyi',
    remark: '平台跟进主链',
  });
  const interviewId = invited.interview?.interviewId as string;

  const pendingList = await adminController.list('admin-demo-1', {
    status: InterviewStatus.PendingConfirmation,
    page: 1,
    pageSize: 10,
  });
  assert.equal(pendingList.success, true);
  assert.equal(pendingList.data.items[0]?.interviewId, interviewId);
  assert.equal(pendingList.data.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(pendingList.data.items[0]?.job.title, '客服专员');
  assert.equal(pendingList.data.items[0]?.candidate.name, '林小暖');

  const detail = await adminController.get(interviewId, 'admin-demo-1');
  assert.equal(detail.data.interviewId, interviewId);
  assert.equal(detail.data.status, InterviewStatus.PendingConfirmation);
  assert.equal(detail.data.followRecords.length, 0);
  assert.equal(detail.data.addressOrLink, 'https://meeting.example.com/nuanyi');
  assert.equal(detail.data.contactMethod, 'online');

  const followed = await adminController.follow(
    interviewId,
    'admin-demo-1',
    'supervisor',
    { note: '平台已电话确认候选人会参加面试' },
  );
  assert.equal(followed.data.followRecords.length, 1);
  assert.equal(followed.data.latestRemark, '平台已电话确认候选人会参加面试');
  assert.equal(followed.data.status, InterviewStatus.PendingConfirmation);

  await miniappInterviewController.accept(interviewId, 'user-demo-1', { remark: '接受邀约' });
  const acceptedDetail = await adminController.get(interviewId, 'admin-demo-1');
  assert.equal(acceptedDetail.data.status, InterviewStatus.PendingInterview);

  const passed = await adminController.markPassed(interviewId, 'admin-demo-1', 'supervisor', { remark: '平台记录通过' });
  assert.equal(passed.data.interview.status, InterviewStatus.Passed);
  const passedDetail = await adminController.get(interviewId, 'admin-demo-1');
  assert.equal(passedDetail.data.status, InterviewStatus.Passed);

  const rejectDomain = createDomain();
  const rejectMessageService = new StationMessageService(new StationMessageRepository());
  const rejectEnterpriseService = new EnterpriseApplicationApplicationService(rejectDomain);
  const rejectMiniappController = new MiniappInterviewController(new MiniappInterviewApplicationService(rejectDomain, rejectMessageService));
  const rejectAdminController = new AdminInterviewController(
    new AdminInterviewApplicationService(
      rejectDomain,
      new AdminSessionService(
        new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead, PlatformPermissionCode.LeadFollow]),
      ),
      new AuthorizationPolicyService(),
    ),
  );
  await rejectEnterpriseService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备 not passed' });
  const rejectInvited = await rejectEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', {});
  const rejectInterviewId = rejectInvited.interview?.interviewId as string;
  await rejectMiniappController.accept(rejectInterviewId, 'user-demo-1', {});
  const notPassed = await rejectAdminController.markNotPassed(rejectInterviewId, 'admin-demo-1', 'supervisor', {
    remark: '平台记录未通过',
  });
  assert.equal(notPassed.data.interview.status, InterviewStatus.NotPassed);

  await assert.rejects(
    () => adminController.markPassed('missing-interview', 'admin-demo-1', 'supervisor', { remark: '缺失' }),
    (error) => {
      assertHttpErrorShape(error, 'ADMIN_INTERVIEW_NOT_FOUND', '面试不存在', 404);
      return true;
    },
  );
  await assert.rejects(
    () => adminController.follow(interviewId, 'admin-demo-1', 'supervisor', { note: ' ' }),
    (error) => {
      assertHttpErrorShape(error, 'ADMIN_INTERVIEW_FOLLOW_NOTE_REQUIRED', '请先填写跟进备注', 400);
      return true;
    },
  );
  await assert.rejects(
    () => adminController.markNotPassed(interviewId, 'admin-demo-1', 'supervisor', { remark: '重复记录' }),
    (error) => {
      assertHttpErrorShape(error, 'ADMIN_INTERVIEW_SET_STATUS_INVALID', '平台不可变更到目标面试状态', 400);
      return true;
    },
  );

  const pendingConfirmationDomain = createDomain();
  const pendingConfirmationEnterpriseService = new EnterpriseApplicationApplicationService(pendingConfirmationDomain);
  const pendingConfirmationAdminController = new AdminInterviewController(
    new AdminInterviewApplicationService(
      pendingConfirmationDomain,
      new AdminSessionService(
        new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead, PlatformPermissionCode.LeadFollow]),
      ),
      new AuthorizationPolicyService(),
    ),
  );
  await pendingConfirmationEnterpriseService.markSuitable(enterpriseScope, 'application-demo-1', {
    remark: '准备 pending confirmation 错误形态',
  });
  const pendingConfirmationInvite = await pendingConfirmationEnterpriseService.inviteInterview(
    enterpriseScope,
    'application-demo-1',
    {},
  );
  await assert.rejects(
    () =>
      pendingConfirmationAdminController.markPassed(
        pendingConfirmationInvite.interview?.interviewId as string,
        'admin-demo-1',
        'supervisor',
        { remark: '越权记录结果' },
      ),
    (error) => {
      assertHttpErrorShape(error, 'ADMIN_INTERVIEW_SET_STATUS_INVALID', '平台不可变更到目标面试状态', 400);
      return true;
    },
  );

  const cancelledDomain = createDomain();
  const cancelledEnterpriseService = new EnterpriseApplicationApplicationService(cancelledDomain);
  const cancelledEnterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(cancelledDomain, new StationMessageService(new StationMessageRepository())),
  );
  const cancelledAdminController = new AdminInterviewController(
    new AdminInterviewApplicationService(
      cancelledDomain,
      new AdminSessionService(
        new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead, PlatformPermissionCode.LeadFollow]),
      ),
      new AuthorizationPolicyService(),
    ),
  );
  await cancelledEnterpriseService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备取消态' });
  const cancelledInvite = await cancelledEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', {});
  const cancelledInterviewId = cancelledInvite.interview?.interviewId as string;
  const cancelled = await cancelledEnterpriseInterviewController.cancel(
    cancelledInterviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '候选人改约，先取消本次面试' },
  );
  assert.equal(cancelled.data.interview.status, InterviewStatus.Cancelled);

  const cancelledList = await cancelledAdminController.list('admin-demo-1', {
    status: InterviewStatus.Cancelled,
    page: 1,
    pageSize: 10,
  });
  assert.equal(cancelledList.data.items.length, 1);
  assert.equal(cancelledList.data.items[0]?.interviewId, cancelledInterviewId);

  const cancelledDetail = await cancelledAdminController.get(cancelledInterviewId, 'admin-demo-1');
  assert.equal(cancelledDetail.data.status, InterviewStatus.Cancelled);

  const platformRejectDomain = createDomain();
  const platformRejectEnterpriseService = new EnterpriseApplicationApplicationService(platformRejectDomain);
  const platformRejectAdminController = new AdminInterviewController(
    new AdminInterviewApplicationService(
      platformRejectDomain,
      new AdminSessionService(
        new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead, PlatformPermissionCode.LeadFollow]),
      ),
      new AuthorizationPolicyService(),
    ),
  );
  await platformRejectEnterpriseService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备平台改拒绝态' });
  const platformRejectInvite = await platformRejectEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', {});
  const platformRejectInterviewId = platformRejectInvite.interview?.interviewId as string;
  const rejectedByPlatform = await platformRejectAdminController.setStatus(
    platformRejectInterviewId,
    'admin-demo-1',
    'supervisor',
    {
      status: InterviewStatus.Rejected,
      remark: '平台记录候选人拒绝',
    },
  );
  assert.equal(rejectedByPlatform.data.interview.status, InterviewStatus.Rejected);

  const rejectedList = await platformRejectAdminController.list('admin-demo-1', {
    status: InterviewStatus.Rejected,
    page: 1,
    pageSize: 10,
  });
  assert.equal(rejectedList.data.items.some((item) => item.interviewId === platformRejectInterviewId), true);

  await assert.rejects(
    () => platformRejectAdminController.setStatus(platformRejectInterviewId, 'admin-demo-1', 'supervisor', {
      status: InterviewStatus.Passed,
      remark: '拒绝后误记通过',
    }),
    (error) => {
      assertHttpErrorShape(error, 'ADMIN_INTERVIEW_SET_STATUS_INVALID', '平台不可变更到目标面试状态', 400);
      return true;
    },
  );

  await assert.rejects(
    () => platformRejectAdminController.setStatus(platformRejectInterviewId, 'admin-demo-1', 'supervisor', {
      remark: '缺少目标状态',
    }),
    (error) => {
      assertHttpErrorShape(error, 'ADMIN_INTERVIEW_SET_STATUS_REQUIRED', '平台改状态目标不能为空', 400);
      return true;
    },
  );
}

void runAdminInterviewContract().then(() => {
  console.log('admin interview contract passed');
});
