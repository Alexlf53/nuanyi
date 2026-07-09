import assert from 'node:assert/strict';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { InterviewStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminInterviewApplicationService } from '../src/modules/apps/admin/interviews/interview.application-service';
import { AdminInterviewController } from '../src/modules/apps/admin/interviews/interview.controller';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../src/modules/apps/miniapp/interviews/interview.controller';
import { createDomain } from './support/resume-lead-test-support';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';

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

async function runAdminInterviewContract() {
  const domain = createDomain();
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const miniappInterviewController = new MiniappInterviewController(new MiniappInterviewApplicationService(domain));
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
  const rejectEnterpriseService = new EnterpriseApplicationApplicationService(rejectDomain);
  const rejectMiniappController = new MiniappInterviewController(new MiniappInterviewApplicationService(rejectDomain));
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
    NotFoundException,
  );
  await assert.rejects(
    () => adminController.follow(interviewId, 'admin-demo-1', 'supervisor', { note: ' ' }),
    BadRequestException,
  );
  await assert.rejects(
    () => adminController.markNotPassed(interviewId, 'admin-demo-1', 'supervisor', { remark: '重复记录' }),
    BadRequestException,
  );
}

void runAdminInterviewContract().then(() => {
  console.log('admin interview contract passed');
});
