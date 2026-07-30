import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DisabilityCertificationAuditTask,
  DisabilityCertificationSubmittedAuditTask,
  DisabilityCertificationAuditType,
  DisabilityCertificationLogOperations,
} from './disability-certification.contracts';
import { DisabilityCertificationRepositoryPort } from './disability-certification.repository';

export async function seedDisabilityCertificationPrismaDevRecords(
  repository: DisabilityCertificationRepositoryPort,
): Promise<void> {
  if (await repository.findById('disability-certification-audit-dev-pending')) {
    return;
  }

  await repository.submit(
    createDevSeedTask({
      auditTaskId: 'disability-certification-audit-dev-pending',
      applicationId: 'disability-certification-dev-pending',
      userId: 'user-disability-dev-pending',
      name: '陈小暖',
      mobile: '13700001234',
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      certificateNumber: '330106199003033456',
      status: AuditStatus.PlatformPending,
      submittedAt: '2026-07-03T10:00:00.000Z',
      reviewedAt: null,
      reviewerId: null,
      rejectReason: null,
    }),
    {
      historyId: 'disability-certification-audit-dev-pending:history-submit',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: 'user-disability-dev-pending',
      remark: '用户提交残疾证审核',
      createdAt: '2026-07-03T10:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-pending',
      actorType: 'miniapp_user',
      reason: null,
      source: 'miniapp',
    },
    {
      logId: 'disability-certification-audit-dev-pending:log-submit',
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: 'user-disability-dev-pending',
      remark: null,
      createdAt: '2026-07-03T10:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-pending',
      actorType: 'miniapp_user',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      reason: null,
      source: 'miniapp',
    },
  );

  if (await repository.findById('disability-certification-audit-dev-approved')) {
    return;
  }

  const approvedSeed = createDevSeedTask({
    auditTaskId: 'disability-certification-audit-dev-approved',
    applicationId: 'disability-certification-dev-approved',
    userId: 'user-disability-dev-approved',
    name: '王小益',
    mobile: '13600001234',
    disabilityType: '听力残疾',
    disabilityLevel: '四级',
    certificateNumber: '330106199004044567',
    status: AuditStatus.PlatformPending,
    submittedAt: '2026-07-03T09:00:00.000Z',
    reviewedAt: null,
    reviewerId: null,
    rejectReason: null,
  });
  await repository.submit(
    approvedSeed,
    {
      historyId: 'disability-certification-audit-dev-approved:history-submit',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: 'user-disability-dev-approved',
      remark: '用户提交残疾证审核',
      createdAt: '2026-07-03T09:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-approved',
      actorType: 'miniapp_user',
      reason: null,
      source: 'miniapp',
    },
    {
      logId: 'disability-certification-audit-dev-approved:log-submit',
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: 'user-disability-dev-approved',
      remark: null,
      createdAt: '2026-07-03T09:00:00.000Z',
      action: 'submit',
      actorId: 'user-disability-dev-approved',
      actorType: 'miniapp_user',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      reason: null,
      source: 'miniapp',
    },
  );
  await repository.review(
    {
      ...approvedSeed,
      status: AuditStatus.Approved,
      reviewerId: 'admin-disability-dev',
      reviewedAt: '2026-07-03T09:30:00.000Z',
      latestUpdatedAt: '2026-07-03T09:30:00.000Z',
    },
    {
      historyId: 'disability-certification-audit-dev-approved:history-review',
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Approved,
      operatorId: 'admin-disability-dev',
      remark: null,
      createdAt: '2026-07-03T09:30:00.000Z',
      action: 'approve',
      actorId: 'admin-disability-dev',
      actorType: 'platform_admin',
      reason: null,
      source: 'admin',
    },
    {
      logId: 'disability-certification-audit-dev-approved:log-review',
      operation: DisabilityCertificationLogOperations.Approve,
      operatorId: 'admin-disability-dev',
      remark: null,
      createdAt: '2026-07-03T09:30:00.000Z',
      action: 'approve',
      actorId: 'admin-disability-dev',
      actorType: 'platform_admin',
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Approved,
      reason: null,
      source: 'admin',
    },
  );
}

export function shouldSeedDisabilityCertificationPrismaDevRecords(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION === '1';
}

function createDevSeedTask(input: {
  auditTaskId: string;
  applicationId: string;
  userId: string;
  name: string;
  mobile: string;
  disabilityType: string;
  disabilityLevel: string;
  certificateNumber: string;
  status: DisabilityCertificationAuditTask['status'];
  submittedAt: string;
  reviewedAt: string | null;
  reviewerId: string | null;
  rejectReason: string | null;
}): DisabilityCertificationSubmittedAuditTask {
  return {
    auditTaskId: input.auditTaskId,
    auditType: DisabilityCertificationAuditType,
    applicationId: input.applicationId,
    applicant: {
      userId: input.userId,
      name: input.name,
      mobile: input.mobile,
      mobileMasked: input.mobile.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'),
      realName: input.name,
    },
    disabilityType: input.disabilityType,
    disabilityLevel: input.disabilityLevel,
    certificateNumber: input.certificateNumber,
    certificateNumberMasked: maskCertificateNumber(input.certificateNumber),
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    materials: [
      {
        materialId: `${input.applicationId}-material-1`,
        fileName: 'disability-certificate.png',
        fileUrl: `https://assets.example.com/${input.applicationId}/disability-certificate.png`,
        mimeType: 'image/png',
        fileSize: 1024,
        uploadedAt: input.submittedAt,
      },
    ],
    status: input.status,
    rejectReason: input.rejectReason,
    submittedAt: input.submittedAt,
    reviewedAt: input.reviewedAt,
    latestUpdatedAt: input.reviewedAt ?? input.submittedAt,
    reviewerId: input.reviewerId,
    riskResult: null,
  };
}

function maskCertificateNumber(certificateNumber: string): string {
  if (certificateNumber.length <= 8) {
    return '********';
  }

  return `${certificateNumber.slice(0, 4)}********${certificateNumber.slice(-4)}`;
}
