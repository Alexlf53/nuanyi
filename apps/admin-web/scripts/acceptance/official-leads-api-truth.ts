import {
  companyOnboardingOfficialLeadsApi,
  disabilityRegistrationOfficialLeadsApi,
} from '../../src/features/platform-pages/official-leads/official-leads-api';

const requests: string[] = [];

Object.assign(globalThis, {
  window: {
    localStorage: {
      getItem: (key: string) => key === 'nuanyi.admin.session'
        ? JSON.stringify({
          accountId: 'admin-api-truth',
          token: 'official-leads-source-test-token',
          roles: ['platform_admin'],
          permissions: ['platform:lead:read', 'platform:lead:assign', 'platform:lead:follow'],
        })
        : null,
      setItem: () => undefined,
    },
  },
});

const companyLead = {
  leadId: 'api-company-lead',
  identity: 'enterprise' as const,
  status: 'pending_assignment' as const,
  phone: '13800000000',
  companyName: 'API 企业',
  contactName: 'API 联系人',
  position: '招聘负责人',
  createdAt: '2026-07-13 10:00',
  latestUpdatedAt: '2026-07-13 10:00',
};

const disabilityLead = {
  leadId: 'api-disability-lead',
  identity: 'jobseeker' as const,
  status: 'pending_assignment' as const,
  phone: '13900000000',
  jobseekerName: 'API 求职者',
  createdAt: '2026-07-13 10:00',
  latestUpdatedAt: '2026-07-13 10:00',
};

function respond(data: unknown, status = 200) {
  return Response.json({ success: status < 400, data }, { status });
}

function installFetch(handler: (path: string) => Response) {
  requests.length = 0;
  globalThis.fetch = async (input) => {
    const path = typeof input === 'string' ? input : input.toString();
    requests.push(path);
    return handler(path);
  };
}

async function expectRejected(operation: () => Promise<unknown>, label: string) {
  try {
    await operation();
  } catch {
    return;
  }
  throw new Error(`${label} must reject instead of returning mock data`);
}

async function main() {
  const listQuery = { leadStatus: 'all' as const, page: 1, pageSize: 20 };
  installFetch((path) => {
    const item = path.includes('identity=enterprise') ? companyLead : path.includes('identity=jobseeker') ? disabilityLead : null;
    if (item) {
      return respond({
        items: [item],
        pagination: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1 },
        statusCounts: { pending_assignment: 1, pending_follow: 0, following: 0, completed: 0 },
      });
    }
    throw new Error(`Unexpected list request: ${path}`);
  });

  const companyRows = await companyOnboardingOfficialLeadsApi.list(listQuery);
  const disabilityRows = await disabilityRegistrationOfficialLeadsApi.list(listQuery);
  if (companyRows.rows[0]?.leadId !== companyLead.leadId || disabilityRows.rows[0]?.leadId !== disabilityLead.leadId) {
    throw new Error('默认官网线索列表未消费 API 响应');
  }

  installFetch(() => respond({ message: 'API unavailable' }, 503));
  await expectRejected(() => companyOnboardingOfficialLeadsApi.list(listQuery), '官网线索读取失败');

  installFetch((path) => {
    if (path.endsWith('/assign')) return respond({ ...companyLead, followRecords: [] });
    if (path.endsWith(`/${companyLead.leadId}`)) {
      return respond({ ...companyLead, assignedTo: 'api-staff', followRecords: [] });
    }
    throw new Error(`Unexpected write request: ${path}`);
  });

  const assignedLead = await companyOnboardingOfficialLeadsApi.assign({
    leadId: companyLead.leadId,
    assignedTo: 'api-staff',
  });
  if (assignedLead.currentStaff !== 'api-staff' || requests.filter((path) => path.endsWith(`/${companyLead.leadId}`)).length !== 1) {
    throw new Error('官网线索写成功后必须真实读回详情');
  }

  installFetch(() => respond({ message: 'API unavailable' }, 503));
  await expectRejected(
    () => companyOnboardingOfficialLeadsApi.complete({ leadId: companyLead.leadId, reason: 'other' }),
    '官网线索写入失败',
  );

  console.log('official leads API truth regression passed');
}

void main();
