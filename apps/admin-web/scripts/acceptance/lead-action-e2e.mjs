const apiBaseUrl = (process.env.ADMIN_LEAD_READBACK_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/, '');
const jobId = process.env.ADMIN_LEAD_E2E_JOB_ID ?? 'job-demo-1';
const runId = `${Date.now()}`;
const userId = `user-admin-e12-${runId}`;
const candidateName = `平台E2E${runId}`;
const assignedTo = `E2E客服${runId.slice(-6)}`;
const followNote = `E2E跟进记录${runId}`;
const completionReason = `E2E完单${runId}`;
const overrideReason = `E2E代录状态${runId}`;
const adminAccountId = process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? 'platform-auditor-demo';
const adminRoleCode = process.env.NEXT_PUBLIC_ADMIN_SESSION_ROLE_CODE ?? 'platform_admin';

async function requestApi(path, { method = 'GET', headers = {}, body } = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json();

  if (!response.ok || payload?.success !== true || !('data' in payload)) {
    throw new Error(`Invalid API response for ${method} ${path}: HTTP ${response.status} ${JSON.stringify(payload)}`);
  }

  return payload.data;
}

function miniappHeaders() {
  return { 'x-miniapp-session-user-id': userId };
}

function adminHeaders() {
  return {
    'x-admin-session-account-id': adminAccountId,
    'x-admin-session-role-code': adminRoleCode,
  };
}

function expectEqual(label, actual, expected) {
  if (actual !== expected) {
    throw new Error(`${label} mismatch: expected ${expected}, got ${actual}`);
  }
}

function expectObject(label, value) {
  if (!value || typeof value !== 'object') {
    throw new Error(`${label} missing object: ${JSON.stringify(value)}`);
  }
  return value;
}

function getListItems(data) {
  const items = Array.isArray(data) ? data : data.items;
  if (!Array.isArray(items)) {
    throw new Error(`Invalid lead list shape: ${JSON.stringify(data)}`);
  }
  return items;
}

async function prepareResume() {
  const resume = await requestApi('/api/v1/miniapp/resume/current', {
    method: 'PUT',
    headers: miniappHeaders(),
    body: {
      basicInfo: {
        name: candidateName,
        mobile: '13900009999',
        gender: '女',
        birthMonth: '1993-09',
        highestEducation: '大专',
        workYears: '1-3年',
      },
      disabilityInfo: {
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        disabilityAuthStatus: 'approved',
      },
      jobExpectations: [
        {
          expectationId: `expectation-admin-e12-${runId}`,
          title: '客服专员',
          cities: ['杭州市'],
          salaryExpectation: '5000-8000',
          industries: ['生活服务'],
        },
      ],
      educationExperiences: [
        {
          school: '杭州职业技术学院',
          degree: '大专',
          major: '电子商务',
        },
      ],
      workExperiences: [],
      skills: ['普通话', '电脑操作'],
      accessibilityTags: ['无障碍办公'],
    },
  });

  expectEqual('resume userId', resume.userId, userId);
  expectEqual('resume missingItems count', resume.completion.missingItems.length, 0);
}

async function createLeadByApplication() {
  const created = await requestApi('/api/v1/miniapp/applications', {
    method: 'POST',
    headers: miniappHeaders(),
    body: { jobId },
  });

  expectObject('created application', created);
  expectEqual('created status', created.status, 'submitted');
  expectEqual('created leadStatus', created.leadStatus, 'pending_assignment');
  expectEqual('created jobId', created.job.jobId, jobId);
  return created;
}

async function readBack(step, leadId) {
  const listData = await requestApi(
    `/api/v1/admin/application-leads?keyword=${encodeURIComponent(candidateName)}&page=1&pageSize=20`,
    { headers: adminHeaders() },
  );
  const listItem = getListItems(listData).find((item) => item.leadId === leadId);
  if (!listItem) {
    throw new Error(`${step} list readback missing lead ${leadId}`);
  }

  const detail = await requestApi(`/api/v1/admin/application-leads/${encodeURIComponent(leadId)}`, {
    headers: adminHeaders(),
  });

  expectEqual(`${step} detail leadId`, detail.leadId, leadId);
  expectEqual(`${step} list/detail applicationStatus`, listItem.applicationStatus, detail.applicationStatus);
  expectEqual(`${step} list/detail leadStatus`, listItem.leadStatus, detail.leadStatus);
  return { listItem, detail };
}

async function writeLeadAction(leadId, actionPath, body) {
  await requestApi(`/api/v1/admin/application-leads/${encodeURIComponent(leadId)}${actionPath}`, {
    method: 'POST',
    headers: adminHeaders(),
    body,
  });
}

function findFollowRecord(detail, note) {
  return expectObject(
    `follow record ${note}`,
    detail.followRecords.find((item) => item.note === note),
  );
}

await prepareResume();
const created = await createLeadByApplication();
const { leadId, applicationId } = created;
expectEqual('created leadId present', Boolean(leadId), true);
expectEqual('created applicationId present', Boolean(applicationId), true);

const createdRead = await readBack('created', leadId);
expectEqual('created applicationId', createdRead.detail.applicationId, applicationId);
expectEqual('created applicationStatus', createdRead.detail.applicationStatus, 'submitted');
expectEqual('created leadStatus', createdRead.detail.leadStatus, 'pending_assignment');

await writeLeadAction(leadId, '/assign', { assignedTo });
const assignedRead = await readBack('assigned', leadId);
expectEqual('assigned leadStatus', assignedRead.detail.leadStatus, 'pending_follow');
expectEqual('assigned detail assignedTo', assignedRead.detail.assignedTo, assignedTo);
expectEqual('assigned list assignedTo', assignedRead.listItem.assignedTo, assignedTo);

await writeLeadAction(leadId, '/follow-records', {
  contactTarget: 'candidate',
  note: followNote,
});
const followedRead = await readBack('followed', leadId);
expectEqual('followed leadStatus', followedRead.detail.leadStatus, 'following');
expectEqual('followed latestRemark', followedRead.detail.latestRemark, followNote);
expectEqual('followed contactTarget', findFollowRecord(followedRead.detail, followNote).contactTarget, 'candidate');

await writeLeadAction(leadId, '/complete', { completionReason });
const completedRead = await readBack('completed', leadId);
expectEqual('completed leadStatus', completedRead.detail.leadStatus, 'completed');
expectEqual('completed detail completionReason', completedRead.detail.completionReason, completionReason);
expectEqual('completed list completionReason', completedRead.listItem.completionReason, completionReason);

await writeLeadAction(leadId, '/override-status', {
  applicationStatus: 'interview_invited',
  reason: overrideReason,
  operatorName: assignedTo,
  contactTarget: 'candidate',
  interviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  interviewMode: 'online',
  interviewLocation: '腾讯会议',
});
const overriddenRead = await readBack('overridden', leadId);
expectEqual('overridden applicationStatus', overriddenRead.detail.applicationStatus, 'interview_invited');
expectEqual('overridden leadStatus', overriddenRead.detail.leadStatus, 'following');
expectObject(
  'overridden status history',
  overriddenRead.detail.statusHistory.find((item) => item.toStatus === 'interview_invited'),
);
findFollowRecord(overriddenRead.detail, `${assignedTo}：${overrideReason}`);

console.log(JSON.stringify({
  status: 'ok',
  apiBaseUrl,
  leadId,
  applicationId,
  userId,
  readbacks: ['created', 'assigned', 'followed', 'completed', 'overridden'],
}));
