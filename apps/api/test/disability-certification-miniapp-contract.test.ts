import assert from 'node:assert/strict';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { MiniappDisabilityCertificationApplicationService } from '../src/modules/apps/miniapp/disability-certification/disability-certification.application-service';
import { MiniappDisabilityCertificationController } from '../src/modules/apps/miniapp/disability-certification/disability-certification.controller';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { MaterialAccessController } from '../src/modules/foundation/files/material-access.controller';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

function createService() {
  return new MiniappDisabilityCertificationApplicationService(
    new DisabilityCertificationDomainService(new DisabilityCertificationRepository()),
    new MiniappSessionService(new HeaderSessionAdapter()),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
  );
}

function miniappContext(userId: string) {
  return createRequestContext({
    source: 'miniapp',
    actor: { actorId: userId, actorType: 'miniapp_user', userId },
  });
}

function createServiceWithDomain() {
  const domain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());

  return {
    domain,
    service: new MiniappDisabilityCertificationApplicationService(
      domain,
      new MiniappSessionService(new HeaderSessionAdapter()),
      new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    ),
  };
}

function validSubmission(overrides = {}) {
  return {
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    certificateNumber: '330106199001011234',
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    materials: [
      {
        fileName: 'disability-certificate.png',
        fileUrl: 'https://assets.example.com/uploads/disability-certificate.png',
        mimeType: 'image/png',
        fileSize: 1024,
      },
    ],
    ...overrides,
  };
}

function assertNoSensitiveLeak(value: unknown) {
  const text = JSON.stringify(value);

  assert.equal(text.includes('330106199001011234'), false);
  assert.equal(text.includes('objectKey'), false);
  assert.equal(text.includes('bucket'), false);
  assert.equal(text.includes('signedUrl'), false);
  assert.equal(text.includes('internalPath'), false);
  assert.equal(text.includes('storageRef'), false);
  assert.equal(text.includes('ossObjectKey'), false);
  assert.equal(text.includes('signature'), false);
  assert.equal(text.includes('secret'), false);
}

function assertNoPrivateStorageLeak(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of [
    'objectKey',
    'bucket',
    'signedUrl',
    'internalPath',
    'storageRef',
    'ossObjectKey',
    'signature',
    'secret',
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

async function runCurrentContract() {
  const service = createService();

  const unsubmitted = await service.getCurrent(miniappContext('user-without-certification'));
  assert.equal(unsubmitted.status, 'not_submitted');
  assert.equal(unsubmitted.statusMeta.label, '未提交');
  assert.equal(unsubmitted.canResubmit, false);
  assert.equal(unsubmitted.resubmitMessage, null);
  assert.equal(unsubmitted.materials.length, 0);
  assert.equal(unsubmitted.statusHistory.length, 0);

  const pending = await service.getCurrent(miniappContext('user-disability-1'));
  assert.equal(pending.status, AuditStatus.PlatformPending);
  assert.equal(pending.statusMeta.label, '待审核');
  assert.equal(pending.canResubmit, false);
  assert.equal(pending.certificateNumberMasked, '3301********1234');
  assert.equal(pending.materials.length, 1);
  assertNoSensitiveLeak(pending);

  const approved = await service.getCurrent(miniappContext('user-disability-2'));
  assert.equal(approved.status, AuditStatus.Approved);
  assert.equal(approved.statusMeta.label, '审核通过');
  assert.equal(approved.canResubmit, false);
  assertNoSensitiveLeak(approved);
}

async function runSubmitAndResubmitContract() {
  const service = createService();

  const submitted = await service.submit(
    miniappContext('user-new-certification'),
    validSubmission(),
  );
  assert.equal(submitted.certification.status, AuditStatus.PlatformPending);
  assert.equal(submitted.certification.statusHistory[0]?.toStatus, AuditStatus.PlatformPending);
  assertPublicMaterialMetadata(submitted.certification.materials[0]);
  assertNoSensitiveLeak(submitted);

  const submittedWithoutCertificateNumber = await service.submit(
    miniappContext('user-new-certification-without-certificate-number'),
    validSubmission({ certificateNumber: undefined }),
  );
  assert.equal(submittedWithoutCertificateNumber.certification.status, AuditStatus.PlatformPending);

  await assert.rejects(
    () => service.submit(miniappContext('user-new-certification'), validSubmission()),
    ConflictException,
  );

  const { domain, service: rejectedService } = createServiceWithDomain();
  await rejectedService.submit(miniappContext('user-resubmit'), validSubmission());
  const pendingTask = await domain.getCurrentByUserId('user-resubmit');
  assert.ok(pendingTask);
  const rejectedTask = await domain.review({
    auditTaskId: pendingTask.auditTaskId,
    result: 'rejected',
    rejectReason: '证件照片不清晰',
    reviewerId: 'admin-test',
  });
  assert.equal(rejectedTask.status, AuditStatus.Rejected);

  const resubmitted = await rejectedService.submit(
    miniappContext('user-resubmit'),
    validSubmission({ certificateNumber: '330106199009099999' }),
  );
  assert.equal(resubmitted.certification.status, AuditStatus.PlatformPending);
  assert.equal(resubmitted.certification.rejectReason, null);
  assert.equal(resubmitted.certification.canResubmit, false);
  assert.equal(resubmitted.certification.statusHistory.some((entry) => entry.toStatus === AuditStatus.Rejected), true);
  assert.equal(resubmitted.certification.statusHistory.at(-1)?.toStatus, AuditStatus.PlatformPending);
  assertNoSensitiveLeak(resubmitted);
}

async function runPrepareUploadContract() {
  const service = createService();

  const prepared = await service.prepareUpload(
    miniappContext('user-upload-1'),
    {
      fileName: 'disability-certificate.png',
      mimeType: 'image/png',
      fileSize: 1024,
    },
  );

  assert.equal(prepared.mode, 'dev');
  assert.equal(prepared.fileId.startsWith('file-user-upload-1-'), true);
  assert.match(prepared.uploadToken, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(prepared.uploadToken.includes('user-upload-1'), false);
  assert.equal(prepared.headers['x-upload-token'], prepared.uploadToken);
  assert.equal(prepared.uploadMethod, 'POST');
  assert.equal(prepared.fileUrl, '/materials/dev/user-upload-1/disability-certificate.png');
  assert.equal(prepared.uploadUrl.includes('/api/v1/materials/uploads/dev/user-upload-1/disability-certificate.png'), true);
  assert.equal(prepared.fileName, 'disability-certificate.png');
  assert.equal(prepared.allowedMimeTypes.includes('image/png'), true);
  assert.equal(prepared.maxFileSizeBytes, 10 * 1024 * 1024);
  assert.equal(prepared.note.includes('开发态上传准备口'), true);
  assertNoSensitiveLeak(prepared);

  const uploadUrl = new URL(prepared.uploadUrl, 'https://nuanyi.local');
  const pathMatch = uploadUrl.pathname.match(/^\/api\/v1\/materials\/uploads\/dev\/([^/]+)\/([^/]+)$/);
  assert.ok(pathMatch, 'uploadUrl should point to the dev materials upload endpoint');

  const materialController = new MaterialAccessController(
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    new AdminSessionService(),
    new MiniappSessionService(),
  );
  const uploadResponse = await materialController.uploadDevMaterial(
    decodeURIComponent(pathMatch[1]),
    decodeURIComponent(pathMatch[2]),
    {
      mimeType: 'image/png',
      fileSize: 1024,
    },
    prepared.uploadToken,
    (async function* () { yield Buffer.alloc(1024); })(),
  );
  assert.equal(uploadResponse.success, true);
  assert.equal(uploadResponse.data.mode, 'dev');
  assert.equal(uploadResponse.data.fileName, 'disability-certificate.png');
  assert.equal(uploadResponse.data.fileUrl, '/materials/dev/user-upload-1/disability-certificate.png');
  assertNoPrivateStorageLeak(uploadResponse);

  await assert.rejects(
    () =>
      service.prepareUpload(
        miniappContext('user-upload-2'),
        {
          fileName: '   ',
        },
      ),
    BadRequestException,
  );
}

async function runValidationContract() {
  const service = createService();

  await assert.rejects(
    () => service.submit(miniappContext('user-invalid-1'), validSubmission({ disabilityType: '' })),
    BadRequestException,
  );
  await assert.rejects(
    () => service.submit(miniappContext('user-invalid-3'), validSubmission({ materials: [] })),
    BadRequestException,
  );
  await assert.rejects(
    () =>
      service.submit(
        miniappContext('user-invalid-4'),
        validSubmission({
          materials: [
            {
              fileName: 'disability-certificate.png',
              fileUrl: 'oss://private-bucket/object-key',
            },
          ],
        }),
    ),
    BadRequestException,
  );
  await assert.rejects(
    () =>
      service.submit(
        miniappContext('user-invalid-4b'),
        validSubmission({
          materials: [
            {
              fileName: 'disability-certificate.png',
              fileUrl: 'https://assets.example.com/private.png?signature=secret',
            },
          ],
        }),
      ),
    BadRequestException,
  );

  try {
    await service.submit(
      miniappContext('user-invalid-5'),
      validSubmission({
        certificateNumber: '330106199001011234',
        materials: [{ fileName: 'x.png', fileUrl: 'oss://private-bucket/object-key' }],
      }),
    );
  } catch (error) {
    assert.equal(error instanceof BadRequestException, true);
    assertNoSensitiveLeak((error as BadRequestException).getResponse());
  }
}

async function runControllerContract() {
  const controller = new MiniappDisabilityCertificationController(createService());

  const current = await controller.getCurrent({ requestContext: miniappContext('user-without-certification') });
  assert.equal(current.success, true);
  assert.equal(current.data.status, 'not_submitted');

  const submitted = await controller.submit({ requestContext: miniappContext('user-controller-1') }, validSubmission());
  assert.equal(submitted.data.certification.status, AuditStatus.PlatformPending);
  assertNoSensitiveLeak(submitted);

  const prepared = await controller.prepareUpload({ requestContext: miniappContext('user-controller-2') }, {
    fileName: 'certificate.pdf',
    mimeType: 'application/pdf',
    fileSize: 2048,
  });
  assert.equal(prepared.data.mode, 'dev');
}

async function main() {
  await runCurrentContract();
  await runSubmitAndResubmitContract();
  await runPrepareUploadContract();
  await runValidationContract();
  await runControllerContract();
  console.log('disability certification miniapp contract passed');
}

void main();
