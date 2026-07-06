import assert from 'node:assert/strict';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { AdminDisabilityCertificationApplicationService } from '../src/modules/apps/admin/disability-certifications/disability-certification.application-service';
import { MiniappDisabilityCertificationApplicationService } from '../src/modules/apps/miniapp/disability-certification/disability-certification.application-service';
import { DisabilityCertificationErrorCode } from '../src/modules/domain/disability-certification/disability-certification.errors';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';

function createHarness() {
  const domain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());

  return {
    admin: new AdminDisabilityCertificationApplicationService(domain, new AdminSessionService()),
    miniapp: new MiniappDisabilityCertificationApplicationService(domain, new MiniappSessionService()),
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

  for (const forbidden of [
    '330106199001011234',
    'fileUrl',
    'objectKey',
    'bucket',
    'signedUrl',
    'internalPath',
    'storageRef',
    'signature',
    'secret',
    'oss://',
  ]) {
    assert.equal(text.includes(forbidden), false, `error response must not include ${forbidden}`);
  }
}

function assertErrorShape(error: unknown, expected: {
  exception: typeof BadRequestException | typeof NotFoundException | typeof ConflictException;
  code: DisabilityCertificationErrorCode;
  message: string;
}) {
  assert.equal(error instanceof expected.exception, true);
  const response = (error as BadRequestException | NotFoundException | ConflictException).getResponse();

  assert.deepEqual(response, {
    success: false,
    error: {
      code: expected.code,
      message: expected.message,
    },
  });
  assertNoSensitiveLeak(response);
}

async function runMiniappErrorShapeContract() {
  const { miniapp } = createHarness();

  await assert.rejects(
    () =>
      miniapp.submit(
        { userId: 'user-error-shape-400' },
        validSubmission({
          materials: [
            {
              fileName: 'disability-certificate.png',
              fileUrl: 'https://assets.example.com/private.png?objectKey=330106199001011234&signature=secret',
            },
          ],
        }),
      ),
    (error) => {
      assertErrorShape(error, {
        exception: BadRequestException,
        code: DisabilityCertificationErrorCode.InvalidSubmission,
        message: '残疾证证明材料不合法',
      });

      return true;
    },
  );

  await miniapp.submit({ userId: 'user-error-shape-409' }, validSubmission());
  await assert.rejects(
    () => miniapp.submit({ userId: 'user-error-shape-409' }, validSubmission()),
    (error) => {
      assertErrorShape(error, {
        exception: ConflictException,
        code: DisabilityCertificationErrorCode.SubmissionConflict,
        message: '仅未提交或审核驳回的残疾证认证可提交',
      });

      return true;
    },
  );
}

async function runAdminErrorShapeContract() {
  const { admin } = createHarness();

  await assert.rejects(
    () => admin.get('missing-disability-certification-audit', { accountId: 'admin-error-shape-1' }),
    (error) => {
      assertErrorShape(error, {
        exception: NotFoundException,
        code: DisabilityCertificationErrorCode.AuditTaskNotFound,
        message: '残疾证审核任务不存在',
      });

      return true;
    },
  );

  await assert.rejects(
    () => admin.list({ status: 'third_party_pending' }, { accountId: 'admin-error-shape-1' }),
    (error) => {
      assertErrorShape(error, {
        exception: BadRequestException,
        code: DisabilityCertificationErrorCode.InvalidQuery,
        message: '残疾证审核状态仅支持 platform_pending/approved/rejected',
      });

      return true;
    },
  );
}

async function main() {
  await runMiniappErrorShapeContract();
  await runAdminErrorShapeContract();
  console.log('disability certification error shape contract passed');
}

void main();
