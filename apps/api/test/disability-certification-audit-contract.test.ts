import assert from 'node:assert/strict';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuditStatus, AuditType, PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AdminDisabilityCertificationApplicationService } from '../src/modules/apps/admin/disability-certifications/disability-certification.application-service';
import { AdminDisabilityCertificationController } from '../src/modules/apps/admin/disability-certifications/disability-certification.controller';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import {
  DisabilityCertificationRepository,
  shouldSeedDisabilityCertificationMemoryDemoRecords,
} from '../src/modules/domain/disability-certification/disability-certification.repository';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import {
  HeaderSessionAdapter,
  SessionAdapterPort,
} from '../src/modules/foundation/auth/session-adapter';
import { RequestActor, RequestContext, createRequestContext } from '../src/modules/foundation/auth/request-context';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

function createService() {
  return new AdminDisabilityCertificationApplicationService(
    new DisabilityCertificationDomainService(new DisabilityCertificationRepository()),
    new AdminSessionService(new HeaderSessionAdapter()),
    new StationMessageService(new StationMessageRepository()),
  );
}

function createBearerSessionService() {
  return new AdminDisabilityCertificationApplicationService(
    new DisabilityCertificationDomainService(new DisabilityCertificationRepository()),
    new AdminSessionService(new StaticBearerAdminSessionAdapter()),
    new StationMessageService(new StationMessageRepository()),
  );
}

class StaticBearerAdminSessionAdapter implements SessionAdapterPort {
  resolveAdmin(headers: { authorization?: string }) {
    if (headers.authorization !== 'Bearer admin-read-real-token') {
      return null;
    }
    const actor: RequestActor = {
      actorId: 'admin-demo-1',
      actorType: 'platform_admin',
      accountId: 'admin-demo-1',
    };
    const roles = [PlatformRoleCode.PlatformAdmin];
    const permissions = [PlatformPermissionCode.AuditRead, PlatformPermissionCode.AuditReview];
    return {
      accountId: 'admin-demo-1',
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({ actor, source: 'admin', roles, permissions }),
    };
  }

  resolveEnterprise() { return null; }

  resolveMiniapp() { return null; }
}

const DEFAULT_ADMIN_SCOPE = createAdminRequestContext();

function createAdminRequestContext(accountId = 'admin-demo-1', roleCode: PlatformRoleCode = PlatformRoleCode.PlatformAdmin): RequestContext {
  return createRequestContext({
    source: 'admin',
    actor: { actorId: accountId, actorType: 'platform_admin', accountId },
    roles: [roleCode],
    permissions: [PlatformPermissionCode.AuditRead, PlatformPermissionCode.AuditReview],
  });
}

function assertNoMaterialUrlLeak(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of ['fileUrl', 'objectKey', 'bucket', 'signedUrl', 'secret', 'internalPath', 'storageRef']) {
    assert.equal(text.includes(forbidden), false, `admin disability response must not include ${forbidden}`);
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

async function runSharedDtoShapeContract() {
  const service = createService();
  const list = await service.list({ status: AuditStatus.PlatformPending, page: 1, pageSize: 20 }, DEFAULT_ADMIN_SCOPE);

  assert.equal(list.items.length, 1);
  assert.equal(list.statusCounts.total, 2);
  assert.equal(list.statusCounts[AuditStatus.PlatformPending], 1);
  assert.equal(list.statusCounts[AuditStatus.Approved], 1);
  assert.equal(list.statusCounts[AuditStatus.Rejected], 0);
  assert.equal(list.items[0]?.auditType, AuditType.DisabilityCertificate);
  assert.equal(list.items[0]?.status, AuditStatus.PlatformPending);
  assert.equal(list.items[0]?.applicant.mobileMasked, '138****5678');
  assert.equal(JSON.stringify(list.items[0]).includes('13812345678'), false);
  assert.equal(list.items[0]?.certificateNumberMasked, '3301********1234');
  assert.equal(list.items[0]?.materialCount, 1);
  assertPublicMaterialMetadata(list.items[0]?.materials[0]);

  const detail = await service.get('disability-certification-audit-1', DEFAULT_ADMIN_SCOPE);
  assert.equal(detail.materials.length, 1);
  assertPublicMaterialMetadata(detail.materials[0]);
  assert.equal(detail.statusHistory[0]?.toStatus, AuditStatus.PlatformPending);
  assert.equal(detail.statusHistory[0]?.action, 'submit');
  assert.equal(detail.statusHistory[0]?.source, 'miniapp');
  assert.equal(detail.statusHistory[0]?.actorId, 'user-disability-1');
  assert.equal(JSON.stringify(detail).includes('330106199001011234'), false);
  assertNoMaterialUrlLeak(detail);
}

async function runDisableDefaultDevSeedContract() {
  const unseeded = new DisabilityCertificationRepository({ seedDemoRecords: false });

  assert.deepEqual(await unseeded.list(), []);
  assert.equal(shouldSeedDisabilityCertificationMemoryDemoRecords({}), true);
  assert.equal(
    shouldSeedDisabilityCertificationMemoryDemoRecords({ NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1' }),
    false,
  );
}

async function runFilteringAndStatusCountsContract() {
  const service = createService();

  const typeFiltered = await service.list({
    disabilityType: '听力残疾',
    page: 1,
    pageSize: 20,
  }, DEFAULT_ADMIN_SCOPE);
  assert.equal(typeFiltered.items.length, 1);
  assert.equal(typeFiltered.items[0]?.disabilityType, '听力残疾');
  assert.equal(typeFiltered.statusCounts.total, 1);
  assert.equal(typeFiltered.statusCounts[AuditStatus.Approved], 1);

  const levelFiltered = await service.list({
    disabilityLevel: '三级',
    page: 1,
    pageSize: 20,
  }, DEFAULT_ADMIN_SCOPE);
  assert.equal(levelFiltered.items.length, 1);
  assert.equal(levelFiltered.items[0]?.disabilityLevel, '三级');

  const pendingByType = await service.list({
    status: AuditStatus.PlatformPending,
    disabilityType: '听力残疾',
    page: 1,
    pageSize: 20,
  }, DEFAULT_ADMIN_SCOPE);
  assert.equal(pendingByType.items.length, 0);
  assert.equal(pendingByType.statusCounts.total, 1);
  assert.equal(pendingByType.statusCounts[AuditStatus.Approved], 1);

  for (const keyword of [
    '林小暖',
    '138****5678',
    '3301********1234',
    'disability-certification-audit-1',
  ]) {
    const keywordResult = await service.list({ keyword, page: 1, pageSize: 20 }, DEFAULT_ADMIN_SCOPE);
    assert.equal(keywordResult.items.length, 1, `keyword ${keyword} should match one task`);
    assert.equal(keywordResult.statusCounts.total, 1, `keyword ${keyword} count should use base filters`);
  }

  const approvedTabForPendingKeyword = await service.list({
    keyword: '林小暖',
    status: AuditStatus.Approved,
    page: 1,
    pageSize: 20,
  }, DEFAULT_ADMIN_SCOPE);
  assert.equal(approvedTabForPendingKeyword.items.length, 0);
  assert.equal(approvedTabForPendingKeyword.statusCounts.total, 1);
  assert.equal(approvedTabForPendingKeyword.statusCounts[AuditStatus.PlatformPending], 1);

  const emptyKeyword = await service.list({ keyword: '不存在的残疾证审核', page: 1, pageSize: 20 }, DEFAULT_ADMIN_SCOPE);
  assert.equal(emptyKeyword.items.length, 0);
  assert.equal(emptyKeyword.pagination.totalItems, 0);
  assert.equal(emptyKeyword.statusCounts.total, 0);
}

async function runPaginationBoundaryContract() {
  const service = createService();

  const firstPage = await service.list({ page: 1, pageSize: 1 }, DEFAULT_ADMIN_SCOPE);
  const secondPage = await service.list({ page: 2, pageSize: 1 }, DEFAULT_ADMIN_SCOPE);
  const emptyPage = await service.list({ page: 3, pageSize: 1 }, DEFAULT_ADMIN_SCOPE);

  assert.equal(firstPage.items.length, 1);
  assert.equal(secondPage.items.length, 1);
  assert.equal(firstPage.items[0]?.auditTaskId === secondPage.items[0]?.auditTaskId, false);
  assert.equal(emptyPage.items.length, 0);
  assert.deepEqual(emptyPage.pagination, {
    page: 3,
    pageSize: 1,
    totalItems: 2,
    totalPages: 2,
  });

  await assert.rejects(() => service.list({ page: 0, pageSize: 20 }, DEFAULT_ADMIN_SCOPE), BadRequestException);
  await assert.rejects(
    () => service.list({ page: 'abc' as unknown as number, pageSize: 20 }, DEFAULT_ADMIN_SCOPE),
    BadRequestException,
  );
  await assert.rejects(() => service.list({ page: 1.5, pageSize: 20 }, DEFAULT_ADMIN_SCOPE), BadRequestException);
  await assert.rejects(() => service.list({ page: 1, pageSize: 0 }, DEFAULT_ADMIN_SCOPE), BadRequestException);
  await assert.rejects(() => service.list({ page: 1, pageSize: 101 }, DEFAULT_ADMIN_SCOPE), BadRequestException);
}

async function runReviewActionContract() {
  const service = createService();

  const approved = await service.review(
    'disability-certification-audit-1',
    { accountId: 'admin-auditor-1' },
    { result: 'approved' },
  );
  assert.equal(approved.auditTask.status, AuditStatus.Approved);
  assert.equal(approved.auditTask.reviewerId, 'admin-auditor-1');
  assert.equal(approved.auditTask.rejectReason, null);
  const approveHistory = approved.auditTask.statusHistory.find((entry) => entry.toStatus === AuditStatus.Approved);
  assert.equal(approveHistory?.fromStatus, AuditStatus.PlatformPending);

  const logs = await service.getLogs(
    'disability-certification-audit-1',
    { page: 1, pageSize: 10 },
    { accountId: 'admin-auditor-1' },
  );
  assert.equal(logs.auditTaskId, 'disability-certification-audit-1');
  assert.equal(logs.applicant.mobileMasked, '138****5678');
  assert.equal(logs.logs.some((entry) => entry.operation === '平台审核通过'), true);
  const reviewLog = logs.logs.find((entry) => entry.operation === '平台审核通过');
  assert.equal(reviewLog?.action, 'approve');
  assert.equal(reviewLog?.actorId, 'admin-auditor-1');
  assert.equal(reviewLog?.actorType, 'platform_admin');
  assert.equal(reviewLog?.fromStatus, AuditStatus.PlatformPending);
  assert.equal(reviewLog?.toStatus, AuditStatus.Approved);
  assert.equal(reviewLog?.source, 'admin');
  assert.equal(logs.pagination.totalItems, 2);

  await assert.rejects(
    () => service.review('disability-certification-audit-1', { accountId: 'admin-auditor-1' }, { result: 'approved' }),
    ConflictException,
  );
}

async function runRejectActionContract() {
  const service = createService();

  const rejected = await service.review(
    'disability-certification-audit-1',
    { accountId: 'admin-auditor-2' },
    { result: 'rejected', rejectReason: '证件照片不清晰' },
  );
  assert.equal(rejected.auditTask.status, AuditStatus.Rejected);
  assert.equal(rejected.auditTask.rejectReason, '证件照片不清晰');
  const rejectHistory = rejected.auditTask.statusHistory.find((entry) => entry.toStatus === AuditStatus.Rejected);
  assert.equal(rejectHistory?.remark, '证件照片不清晰');
  assert.equal(rejectHistory?.action, 'reject');
  assert.equal(rejectHistory?.reason, '证件照片不清晰');
}

async function runErrorMappingContract() {
  const service = createService();

  await assert.rejects(() => service.list({ status: 'third_party_pending' }, DEFAULT_ADMIN_SCOPE), BadRequestException);
  await assert.rejects(() => service.get('missing-audit-task', DEFAULT_ADMIN_SCOPE), NotFoundException);
  await assert.rejects(
    () => service.list({ page: 1, pageSize: 20 }, {
      accountId: 'admin-low-permission',
      roleCode: PlatformRoleCode.ServiceStaff,
    }),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.deepEqual((error as ForbiddenException).getResponse(), {
        success: false,
        error: {
          code: 'AUTH_PERMISSION_DENIED',
          message: '没有操作权限',
        },
      });
      assertNoMaterialUrlLeak((error as ForbiddenException).getResponse());

      return true;
    },
  );
  await assert.rejects(
    () => service.review('disability-certification-audit-1', { accountId: 'admin-auditor-3' }, { result: 'rejected' }),
    BadRequestException,
  );
  await assert.rejects(
    () =>
      service.review(
        'disability-certification-audit-1',
        { accountId: 'admin-auditor-3' },
        { result: 'rejected', rejectReason: 'x'.repeat(101) },
      ),
    BadRequestException,
  );
  await assert.rejects(
    () =>
      service.review(
        'disability-certification-audit-1',
        { accountId: 'admin-auditor-4' },
        { result: 'approved', reviewerId: 'other-admin' },
      ),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.deepEqual((error as ForbiddenException).getResponse(), {
        success: false,
        error: {
          code: 'AUTH_REVIEWER_SCOPE_MISMATCH',
          message: '审核人只能使用当前平台账号',
        },
      });

      return true;
    },
  );
  await assert.rejects(
    () => service.get('disability-certification-audit-2', { accountId: 'admin-other-reviewer' }),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.deepEqual((error as ForbiddenException).getResponse(), {
        success: false,
        error: {
          code: 'AUTH_DATA_SCOPE_DENIED',
          message: '无权操作当前数据',
        },
      });
      return true;
    },
  );
}

async function runRealSessionReadContract() {
  const service = createBearerSessionService();
  const realSessionList = await service.list(
    { status: AuditStatus.PlatformPending, page: 1, pageSize: 20 },
    { authorization: 'Bearer admin-read-real-token' },
  );

  assert.equal(realSessionList.items.length, 1);
  assert.equal(realSessionList.statusCounts.total, 2);

  await assert.rejects(
    () => service.list({ page: 1, pageSize: 20 }, { accountId: 'admin-demo-1' }),
    (error) => {
      assert.equal(error instanceof UnauthorizedException, true);
      assert.deepEqual((error as UnauthorizedException).getResponse(), {
        success: false,
        error: {
          code: 'AUTH_ADMIN_SESSION_REQUIRED',
          message: '平台登录状态必填',
        },
      });
      assertNoMaterialUrlLeak((error as UnauthorizedException).getResponse());

      return true;
    },
  );
}

async function runControllerContract() {
  const controller = new AdminDisabilityCertificationController(createService());
  const request = { requestContext: createAdminRequestContext('admin-auditor-1', PlatformRoleCode.Auditor) };
  const reviewRequest = { requestContext: createAdminRequestContext('admin-controller-1', PlatformRoleCode.Auditor) };

  const listResponse = await controller.list(
    { keyword: '林小暖', page: 1, pageSize: 10 },
    request,
  );
  assert.equal(listResponse.success, true);
  assert.equal(listResponse.data.items.length, 1);
  assert.equal(listResponse.data.statusCounts.total, 1);

  const detailResponse = await controller.get(
    'disability-certification-audit-1',
    request,
  );
  assert.equal(detailResponse.data.auditTaskId, 'disability-certification-audit-1');

  const historyResponse = await controller.getStatusHistory(
    'disability-certification-audit-1',
    request,
  );
  assert.equal(historyResponse.data.length, 1);

  const reviewResponse = await controller.review(
    'disability-certification-audit-1',
    reviewRequest,
    { result: 'approved' },
  );
  assert.equal(reviewResponse.data.auditTask.status, AuditStatus.Approved);

  const logsResponse = await controller.getLogs(
    'disability-certification-audit-1',
    { page: '1', pageSize: '10' },
    reviewRequest,
  );
  assert.equal(logsResponse.data.logs.some((entry) => entry.operation === '平台审核通过'), true);
}

async function main() {
  await runDisableDefaultDevSeedContract();
  await runSharedDtoShapeContract();
  await runFilteringAndStatusCountsContract();
  await runPaginationBoundaryContract();
  await runReviewActionContract();
  await runRejectActionContract();
  await runErrorMappingContract();
  await runRealSessionReadContract();
  await runControllerContract();
  console.log('disability certification audit contract passed');
}

void main();
