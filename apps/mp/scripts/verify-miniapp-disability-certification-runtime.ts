import assert from 'node:assert/strict';
import { requireRunningApi } from './miniapp-verification-preflight.ts';

const API_BASE_URL = process.env.NUNYI_MP_CERT_RUNTIME_API_BASE_URL ?? 'http://127.0.0.1:3001';
const RUN_ID = process.env.NUNYI_MP_CERT_RUNTIME_RUN_ID ?? `mp-cert-runtime-${Date.now()}`;
const ADMIN_ACCOUNT_ID = process.env.NUNYI_MP_CERT_RUNTIME_ADMIN_ID ?? `admin-${RUN_ID}`;

type HttpMethod = 'GET' | 'POST';

interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  ok?: boolean;
  diagnostics?: unknown[];
}

interface CertificationCurrent {
  status: string;
  statusMeta: {
    label: string;
    tone: string;
    description: string;
  };
  canResubmit: boolean;
  resubmitMessage: string | null;
  auditTaskId: string | null;
  applicationId: string | null;
  certificateNumberMasked: string | null;
  materials: Array<{
    fileId: string;
    fileName: string;
    fileSize?: number;
    mimeType?: string;
    uploadedAt: string;
  }>;
  rejectReason: string | null;
  statusHistory: Array<{
    toStatus: string;
    action?: string;
    reason?: string;
  }>;
}

interface MaterialInput {
  materialType: 'certificate_front' | 'certificate_back' | 'supplementary';
  fileName: string;
  mimeType: 'image/png';
  fileSize: number;
}

interface UploadPreparation {
  fileId: string;
  uploadUrl: string;
  uploadToken: string;
  headers: Record<string, string>;
}

interface SubmissionResponse {
  certification: CertificationCurrent;
}

function api(path: string) {
  return new URL(`/api/v1${path}`, API_BASE_URL).toString();
}

async function request<T>(
  method: HttpMethod,
  path: string,
  input: {
    miniappUserId?: string;
    adminAccountId?: string;
    body?: unknown;
  } = {},
) {
  const response = await fetch(api(path), {
    method,
    headers: {
      ...(input.body ? { 'content-type': 'application/json' } : {}),
      ...(input.miniappUserId ? { 'x-miniapp-session-user-id': input.miniappUserId } : {}),
      ...(input.adminAccountId ? { 'x-admin-session-account-id': input.adminAccountId } : {}),
    },
    body: input.body ? JSON.stringify(input.body) : undefined,
  });
  const payload = await response.json().catch(() => undefined) as ApiResponse<T> | undefined;

  if (!response.ok) {
    throw new Error(`${method} ${path} failed with HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  return payload;
}

function unwrap<T>(payload: ApiResponse<T> | undefined, label: string): T {
  assert.equal(payload?.success, true, `${label} should return success envelope`);
  assert.ok(payload.data, `${label} should include data`);

  return payload.data;
}

async function getCurrent(userId: string) {
  return unwrap<CertificationCurrent>(
    await request<CertificationCurrent>('GET', '/miniapp/disability-certification/current', { miniappUserId: userId }),
    `current ${userId}`,
  );
}

async function registerMaterial(userId: string, input: MaterialInput) {
  const prepared = unwrap<UploadPreparation>(
    await request<UploadPreparation>('POST', '/miniapp/disability-certification/upload-preparations', {
      miniappUserId: userId,
      body: input,
    }),
    `prepare ${input.fileName}`,
  );
  const upload = await fetch(`${API_BASE_URL}${prepared.uploadUrl}`, {
    method: 'POST',
    headers: { ...prepared.headers, 'x-upload-token': prepared.uploadToken, 'content-type': 'application/octet-stream' },
    body: Buffer.alloc(input.fileSize, input.fileName),
  });
  assert.equal(upload.status, 201, `upload ${input.fileName} should succeed`);
  await request<CertificationCurrent>('POST', '/miniapp/disability-certification/materials', {
    miniappUserId: userId,
    body: { ...input, fileId: prepared.fileId, uploadToken: prepared.uploadToken },
  });
}

async function submit(userId: string, materials = [material(`${userId}-front.png`, 2048), material(`${userId}-back.png`, 2048)]) {
  for (const input of materials) {
    await registerMaterial(userId, input);
  }
  return unwrap<SubmissionResponse>(
    await request<SubmissionResponse>('POST', '/miniapp/disability-certification/submissions', {
      miniappUserId: userId,
      body: {
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        certificateNumber: '330106199001011234',
        certificateValidFrom: '2026-01-01',
        certificateValidTo: '2031-01-01',
      },
    }),
    `submit ${userId}`,
  ).certification;
}

async function review(auditTaskId: string, body: { result: 'approved' } | { result: 'rejected'; rejectReason: string }) {
  return unwrap<unknown>(
    await request('POST', `/admin/disability-certification-audit-tasks/${encodeURIComponent(auditTaskId)}/reviews`, {
      adminAccountId: ADMIN_ACCOUNT_ID,
      body,
    }),
    `review ${auditTaskId}`,
  );
}

function material(fileName: string, fileSize: number): MaterialInput {
  return {
    materialType: fileName.includes('back') ? 'certificate_back' : fileName.includes('supplement') ? 'supplementary' : 'certificate_front',
    fileName,
    fileUrl: `https://assets.example.com/mp-cert-runtime/${encodeURIComponent(fileName)}`,
    mimeType: 'image/png',
    fileSize,
  };
}

function assertNoPrivateFields(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of ['objectKey', 'bucket', 'signedUrl', 'storageRef', 'internalPath', 'secret', 'oss://']) {
    assert.equal(text.includes(forbidden), false, `runtime response must not expose ${forbidden}`);
  }
}

async function main() {
  await requireRunningApi(API_BASE_URL, '小程序残疾证 runtime smoke', { requirePrismaDiagnostics: true });

  const notSubmitted = await getCurrent(`${RUN_ID}-not-submitted`);
  assert.equal(notSubmitted.status, 'not_submitted');
  assert.equal(notSubmitted.materials.length, 0);

  const pendingUserId = `${RUN_ID}-pending`;
  const pendingSubmitted = await submit(pendingUserId);
  assert.equal(pendingSubmitted.status, 'platform_pending');
  const pendingCurrent = await getCurrent(pendingUserId);
  assert.equal(pendingCurrent.status, 'platform_pending');
  assert.equal(pendingCurrent.materials[0]?.fileName, `${pendingUserId}-front.png`);

  const approvedUserId = `${RUN_ID}-approved`;
  const approvedSubmitted = await submit(approvedUserId);
  assert.ok(approvedSubmitted.auditTaskId);
  await review(approvedSubmitted.auditTaskId, { result: 'approved' });
  const approvedCurrent = await getCurrent(approvedUserId);
  assert.equal(approvedCurrent.status, 'approved');
  assert.equal(approvedCurrent.canResubmit, false);

  const rejectedUserId = `${RUN_ID}-rejected`;
  const rejectedSubmitted = await submit(rejectedUserId);
  assert.ok(rejectedSubmitted.auditTaskId);
  await review(rejectedSubmitted.auditTaskId, { result: 'rejected', rejectReason: '证件照片不清晰' });
  const rejectedCurrent = await getCurrent(rejectedUserId);
  assert.equal(rejectedCurrent.status, 'rejected');
  assert.equal(rejectedCurrent.rejectReason, '证件照片不清晰');
  assert.equal(rejectedCurrent.canResubmit, true);
  assert.match(rejectedCurrent.resubmitMessage ?? '', /重新提交/);

  const resubmittedCurrent = await submit(rejectedUserId, [material(`${rejectedUserId}-resubmit.png`, 3072)]);
  assert.equal(resubmittedCurrent.status, 'platform_pending');
  assert.equal(resubmittedCurrent.rejectReason, null);
  assert.equal(resubmittedCurrent.canResubmit, false);
  assert.equal(resubmittedCurrent.materials[0]?.fileName, `${rejectedUserId}-resubmit.png`);
  assert.equal(resubmittedCurrent.statusHistory.some((item) => item.toStatus === 'rejected'), true);

  const multiMaterialUserId = `${RUN_ID}-multi-material`;
  await submit(multiMaterialUserId, [
    material(`${multiMaterialUserId}-front.png`, 2048),
    material(`${multiMaterialUserId}-back.png`, 4096),
  ]);
  const multiMaterialCurrent = await getCurrent(multiMaterialUserId);
  assert.equal(multiMaterialCurrent.status, 'platform_pending');
  assert.deepEqual(
    multiMaterialCurrent.materials.map((item) => item.fileName),
    [`${multiMaterialUserId}-front.png`, `${multiMaterialUserId}-back.png`],
  );

  assertNoPrivateFields({
    notSubmitted,
    pendingCurrent,
    approvedCurrent,
    rejectedCurrent,
    resubmittedCurrent,
    multiMaterialCurrent,
  });

  console.info(`miniapp disability certification runtime verification passed (${RUN_ID})`);
}

await main();
