import assert from 'node:assert/strict';
import { BadRequestException, ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { AdminDisabilityCertificationApplicationService } from '../src/modules/apps/admin/disability-certifications/disability-certification.application-service';
import { MiniappDisabilityCertificationApplicationService } from '../src/modules/apps/miniapp/disability-certification/disability-certification.application-service';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { MaterialAccessController } from '../src/modules/foundation/files/material-access.controller';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

function createHarness() {
  const domain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());
  const messageService = new StationMessageService(new StationMessageRepository());

  return {
    admin: new AdminDisabilityCertificationApplicationService(
      domain,
      new AdminSessionService(new HeaderSessionAdapter()),
      messageService,
    ),
    miniapp: new MiniappDisabilityCertificationApplicationService(
      domain,
      new MiniappSessionService(new HeaderSessionAdapter()),
      new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    ),
  };
}

function validSubmission(overrides = {}) {
  return {
    disabilityType: '视力残疾',
    disabilityLevel: '二级',
    certificateNumber: '330106199005055678',
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    materials: [
      {
        fileName: 'certification.png',
        fileUrl: 'https://assets.example.com/disability/user-acceptance/certification.png',
        mimeType: 'image/png',
        fileSize: 2048,
      },
    ],
    ...overrides,
  };
}

function assertNoSensitiveLeak(value: unknown) {
  const text = JSON.stringify(value);

  assert.equal(text.includes('330106199005055678'), false);
  assert.equal(text.includes('objectKey'), false);
  assert.equal(text.includes('bucket'), false);
  assert.equal(text.includes('signedUrl'), false);
  assert.equal(text.includes('internalPath'), false);
  assert.equal(text.includes('storageRef'), false);
  assert.equal(text.includes('signature'), false);
  assert.equal(text.includes('secret'), false);
  assert.equal(text.includes('oss://'), false);
}

function assertNoPrivateStorageLeak(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of [
    'objectKey',
    'bucket',
    'signedUrl',
    'internalPath',
    'storageRef',
    'signature',
    'secret',
    'oss://',
  ]) {
    assert.equal(text.includes(forbidden), false, `dev upload response must not include ${forbidden}`);
  }
}

function assertPublicMaterialMetadata(material: unknown) {
  assert.deepEqual(Object.keys(material as Record<string, unknown>).sort(), [
    'fileName',
    'fileSize',
    'materialId',
    'mimeType',
    'uploadedAt',
  ]);
}

function assertUnauthorizedShape(error: unknown, expected: { code: string; message: string }) {
  assert.equal(error instanceof UnauthorizedException, true);
  const response = (error as UnauthorizedException).getResponse();

  assert.deepEqual(response, {
    success: false,
    error: expected,
  });
  assertNoSensitiveLeak(response);
}

function assertAscendingCreatedAt(entries: Array<{ createdAt: string }>) {
  for (let index = 1; index < entries.length; index += 1) {
    assert.equal(entries[index - 1].createdAt <= entries[index].createdAt, true);
  }
}

async function runMiniappAdminAcceptanceFlow() {
  const { admin, miniapp } = createHarness();

  const submitted = await miniapp.submit({ userId: 'user-acceptance-1' }, validSubmission());
  assert.equal(submitted.certification.status, AuditStatus.PlatformPending);

  const pendingList = await admin.list({
    status: AuditStatus.PlatformPending,
    disabilityType: '视力残疾',
    disabilityLevel: '二级',
    page: 1,
    pageSize: 20,
  }, { accountId: 'admin-acceptance-1' });
  assert.equal(pendingList.items.some((item) => item.userId === 'user-acceptance-1'), true);
  assert.equal(pendingList.statusCounts[AuditStatus.PlatformPending] >= 1, true);
  assert.equal(pendingList.statusCounts.total >= 1, true);

  const auditTaskId = submitted.certification.auditTaskId;
  assert.ok(auditTaskId);

  const detail = await admin.get(auditTaskId, { accountId: 'admin-acceptance-1' });
  assert.equal(detail.materials.length, 1);
  assertPublicMaterialMetadata(detail.materials[0]);
  assert.equal(detail.statusHistory[0]?.toStatus, AuditStatus.PlatformPending);
  assert.equal(detail.statusHistory[0]?.action, 'submit');
  assert.equal(detail.statusHistory[0]?.actorType, 'miniapp_user');
  assert.equal(detail.statusHistory[0]?.source, 'miniapp');
  assertNoSensitiveLeak(detail);

  const approved = await admin.review(auditTaskId, { accountId: 'admin-acceptance-1' }, { result: 'approved' });
  assert.equal(approved.auditTask.status, AuditStatus.Approved);

  const current = await miniapp.getCurrent({ userId: 'user-acceptance-1' });
  assert.equal(current.status, AuditStatus.Approved);
  assert.equal(current.statusHistory.at(-1)?.fromStatus, AuditStatus.PlatformPending);
  assert.equal(current.statusHistory.at(-1)?.toStatus, AuditStatus.Approved);
  assert.equal(current.statusHistory.at(-1)?.action, 'approve');
  assertAscendingCreatedAt(current.statusHistory);

  const logs = await admin.getLogs(auditTaskId, { page: 1, pageSize: 10 }, { accountId: 'admin-acceptance-1' });
  assertAscendingCreatedAt(logs.logs);
  assert.equal(logs.logs.at(-1)?.action, 'approve');
  assert.equal(logs.logs.at(-1)?.actorId, 'admin-acceptance-1');
  assert.equal(logs.logs.at(-1)?.actorType, 'platform_admin');
  assert.equal(logs.logs.at(-1)?.fromStatus, AuditStatus.PlatformPending);
  assert.equal(logs.logs.at(-1)?.toStatus, AuditStatus.Approved);
  assert.equal(logs.logs.at(-1)?.source, 'admin');
  assertNoSensitiveLeak(logs);
}

async function runRejectedCurrentAndHistoryFlow() {
  const { admin, miniapp } = createHarness();

  const submitted = await miniapp.submit({ userId: 'user-acceptance-2' }, validSubmission());
  assert.ok(submitted.certification.auditTaskId);

  await admin.review(submitted.certification.auditTaskId, { accountId: 'admin-acceptance-2' }, {
    result: 'rejected',
    rejectReason: '证件照片不清晰',
  });

  const rejectedCurrent = await miniapp.getCurrent({ userId: 'user-acceptance-2' });
  assert.equal(rejectedCurrent.status, AuditStatus.Rejected);
  assert.equal(rejectedCurrent.rejectReason, '证件照片不清晰');
  assert.equal(rejectedCurrent.canResubmit, true);
  assert.equal(rejectedCurrent.resubmitMessage?.includes('重新提交'), true);
  assert.equal(rejectedCurrent.statusHistory.at(-1)?.action, 'reject');
  assert.equal(rejectedCurrent.statusHistory.at(-1)?.reason, '证件照片不清晰');
  assert.equal(JSON.stringify(rejectedCurrent.statusHistory).includes('not_submitted'), false);
}

async function runErrorAcceptanceContract() {
  const { admin, miniapp } = createHarness();

  await assert.rejects(
    () => miniapp.getCurrent({ userId: undefined }),
    (error) => {
      assertUnauthorizedShape(error, {
        code: 'AUTH_MINIAPP_SESSION_REQUIRED',
        message: '小程序登录状态必填',
      });

      return true;
    },
  );
  await assert.rejects(
    () =>
      miniapp.submit(
        { userId: 'user-error-material' },
        validSubmission({
          materials: [
            {
              fileName: 'certification.png',
              fileUrl: 'https://assets.example.com/private.png?objectKey=private&signature=secret',
            },
          ],
        }),
      ),
    BadRequestException,
  );

  const submitted = await miniapp.submit({ userId: 'user-error-review' }, validSubmission());
  assert.ok(submitted.certification.auditTaskId);
  await admin.review(submitted.certification.auditTaskId, { accountId: 'admin-error-1' }, { result: 'approved' });
  await assert.rejects(
    () => admin.review(submitted.certification.auditTaskId!, { accountId: 'admin-error-1' }, { result: 'approved' }),
    ConflictException,
  );
  await assert.rejects(
    () => admin.review('missing-disability-certification-audit', { accountId: 'admin-error-1' }, { result: 'approved' }),
    NotFoundException,
  );
  await assert.rejects(
    () => admin.review(submitted.certification.auditTaskId!, { accountId: undefined }, { result: 'approved' }),
    (error) => {
      assertUnauthorizedShape(error, {
        code: 'AUTH_ADMIN_SESSION_REQUIRED',
        message: '平台登录状态必填',
      });

      return true;
    },
  );

  const uploadPreparation = await miniapp.prepareUpload(
    { userId: 'user-upload-acceptance' },
    {
      fileName: 'disability-certificate.png',
      mimeType: 'image/png',
      fileSize: 1024,
    },
  );
  assert.equal(uploadPreparation.mode, 'dev');
  assert.equal(uploadPreparation.fileId.startsWith('file-user-upload-acceptance-'), true);
  assert.match(uploadPreparation.uploadToken, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(uploadPreparation.uploadToken.includes('user-upload-acceptance'), false);
  assert.equal(uploadPreparation.headers['x-upload-token'], uploadPreparation.uploadToken);
  assert.equal(uploadPreparation.uploadMethod, 'POST');
  assert.equal(uploadPreparation.fileName, 'disability-certificate.png');
  assert.equal(uploadPreparation.fileUrl, '/materials/dev/user-upload-acceptance/disability-certificate.png');
  assert.equal(uploadPreparation.uploadUrl.includes('/api/v1/materials/uploads/dev/user-upload-acceptance/'), true);
  assertNoSensitiveLeak(uploadPreparation);

  const uploadUrl = new URL(uploadPreparation.uploadUrl, 'https://nuanyi.local');
  const pathMatch = uploadUrl.pathname.match(/^\/api\/v1\/materials\/uploads\/dev\/([^/]+)\/([^/]+)$/);
  assert.ok(pathMatch, 'upload preparation uploadUrl should target the dev upload endpoint');

  const materialController = new MaterialAccessController(
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    new AdminSessionService(),
    new MiniappSessionService(new HeaderSessionAdapter()),
  );
  const uploaded = await materialController.uploadDevMaterial(
    decodeURIComponent(pathMatch[1]),
    decodeURIComponent(pathMatch[2]),
    {
      mimeType: 'image/png',
      fileSize: 1024,
    },
    uploadPreparation.uploadToken,
    (async function* () { yield Buffer.alloc(1024); })(),
  );
  assert.equal(uploaded.success, true);
  assert.equal(uploaded.data.fileUrl, '/materials/dev/user-upload-acceptance/disability-certificate.png');
  assertNoPrivateStorageLeak(uploaded);
}

async function main() {
  await runMiniappAdminAcceptanceFlow();
  await runRejectedCurrentAndHistoryFlow();
  await runErrorAcceptanceContract();
  console.log('disability certification acceptance contract passed');
}

void main();
