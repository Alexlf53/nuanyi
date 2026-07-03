import assert from 'node:assert/strict';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { MiniappDisabilityCertificationApplicationService } from '../src/modules/apps/miniapp/disability-certification/disability-certification.application-service';
import { MiniappDisabilityCertificationController } from '../src/modules/apps/miniapp/disability-certification/disability-certification.controller';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';

function createService() {
  return new MiniappDisabilityCertificationApplicationService(
    new DisabilityCertificationDomainService(new DisabilityCertificationRepository()),
    new MiniappSessionService(),
  );
}

function createServiceWithDomain() {
  const domain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());

  return {
    domain,
    service: new MiniappDisabilityCertificationApplicationService(domain, new MiniappSessionService()),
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
  assert.equal(text.includes('fileUrl'), false);
  assert.equal(text.includes('objectKey'), false);
  assert.equal(text.includes('bucket'), false);
  assert.equal(text.includes('signedUrl'), false);
  assert.equal(text.includes('internalPath'), false);
  assert.equal(text.includes('storageRef'), false);
  assert.equal(text.includes('ossObjectKey'), false);
  assert.equal(text.includes('signature'), false);
  assert.equal(text.includes('secret'), false);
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

  const unsubmitted = await service.getCurrent({ userId: 'user-without-certification' });
  assert.equal(unsubmitted.status, 'not_submitted');
  assert.equal(unsubmitted.statusMeta.label, '未提交');
  assert.equal(unsubmitted.materials.length, 0);
  assert.equal(unsubmitted.statusHistory.length, 0);

  const pending = await service.getCurrent({ userId: 'user-disability-1' });
  assert.equal(pending.status, AuditStatus.PlatformPending);
  assert.equal(pending.statusMeta.label, '待审核');
  assert.equal(pending.certificateNumberMasked, '3301********1234');
  assert.equal(pending.materials.length, 1);
  assertNoSensitiveLeak(pending);

  const approved = await service.getCurrent({ userId: 'user-disability-2' });
  assert.equal(approved.status, AuditStatus.Approved);
  assert.equal(approved.statusMeta.label, '审核通过');
  assertNoSensitiveLeak(approved);
}

async function runSubmitAndResubmitContract() {
  const service = createService();

  const submitted = await service.submit(
    { userId: 'user-new-certification' },
    validSubmission(),
  );
  assert.equal(submitted.certification.status, AuditStatus.PlatformPending);
  assert.equal(submitted.certification.statusHistory[0]?.toStatus, AuditStatus.PlatformPending);
  assertPublicMaterialMetadata(submitted.certification.materials[0]);
  assertNoSensitiveLeak(submitted);

  await assert.rejects(
    () => service.submit({ userId: 'user-new-certification' }, validSubmission()),
    ConflictException,
  );

  const { domain, service: rejectedService } = createServiceWithDomain();
  await rejectedService.submit({ userId: 'user-resubmit' }, validSubmission());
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
    { userId: 'user-resubmit' },
    validSubmission({ certificateNumber: '330106199009099999' }),
  );
  assert.equal(resubmitted.certification.status, AuditStatus.PlatformPending);
  assert.equal(resubmitted.certification.rejectReason, null);
  assert.equal(resubmitted.certification.statusHistory.some((entry) => entry.toStatus === AuditStatus.Rejected), true);
  assert.equal(resubmitted.certification.statusHistory.at(-1)?.toStatus, AuditStatus.PlatformPending);
  assertNoSensitiveLeak(resubmitted);
}

async function runValidationContract() {
  const service = createService();

  await assert.rejects(
    () => service.submit({ userId: 'user-invalid-1' }, validSubmission({ disabilityType: '' })),
    BadRequestException,
  );
  await assert.rejects(
    () => service.submit({ userId: 'user-invalid-2' }, validSubmission({ certificateNumber: '' })),
    BadRequestException,
  );
  await assert.rejects(
    () => service.submit({ userId: 'user-invalid-3' }, validSubmission({ materials: [] })),
    BadRequestException,
  );
  await assert.rejects(
    () =>
      service.submit(
        { userId: 'user-invalid-4' },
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
        { userId: 'user-invalid-4b' },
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
      { userId: 'user-invalid-5' },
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

  const current = await controller.getCurrent('user-without-certification');
  assert.equal(current.success, true);
  assert.equal(current.data.status, 'not_submitted');

  const submitted = await controller.submit('user-controller-1', validSubmission());
  assert.equal(submitted.data.certification.status, AuditStatus.PlatformPending);
  assertNoSensitiveLeak(submitted);
}

async function main() {
  await runCurrentContract();
  await runSubmitAndResubmitContract();
  await runValidationContract();
  await runControllerContract();
  console.log('disability certification miniapp contract passed');
}

void main();
