import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success?: false;
  error?: {
    code?: string;
    message?: string;
  } | string;
  message?: string;
  statusCode?: number;
}

interface MiniappResumeDto {
  userId: string;
  completion: {
    score: number;
    missingItems: string[];
  };
}

interface MiniappApplicationCreateResultDto {
  applicationId: string;
  leadId: string;
  status: string;
  leadStatus: string;
  job: {
    jobId: string;
    title: string;
  };
}

interface PageResponse<T> {
  items: T[];
  pagination: {
    totalItems: number;
  };
}

interface AdminApplicationLeadListItemDto {
  leadId: string;
  applicationId: string;
  candidateName?: string;
  jobId: string;
  jobTitle: string;
  leadStatus: string;
}

interface AdminApplicationLeadDetailDto extends AdminApplicationLeadListItemDto {
  applicationStatus: string;
}

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const JOB_ID = process.env.NUNYI_API_APPLICATION_LEAD_RUNTIME_JOB_ID?.trim() || 'job-demo-1';

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for application lead runtime smoke');

  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';
  process.env.NUNYI_API_AUDIT_LOG_WRITER = 'memory';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

function assertSuccess<T>({ status, body }: { status: number; body: ApiSuccess<T> | ApiFailure }): T {
  assert.equal(status >= 200 && status < 300, true, `expected 2xx response, got ${status}: ${JSON.stringify(body)}`);
  assert.equal(body.success, true);

  return (body as ApiSuccess<T>).data;
}

async function main() {
  const { app, baseUrl } = await createApp();
  const unique = Date.now();
  const userId = `user-runtime-${unique}`;
  const candidateName = `投递线索${unique}`;
  const miniappHeaders = {
    'content-type': 'application/json',
    'x-miniapp-session-user-id': userId,
  };
  const adminHeaders = {
    'x-admin-session-account-id': 'admin-application-lead-runtime-smoke',
  };

  try {
    const resume = assertSuccess<MiniappResumeDto>(
      await requestJson<ApiSuccess<MiniappResumeDto> | ApiFailure>(
        baseUrl,
        '/api/v1/miniapp/resume/current',
        {
          method: 'PUT',
          headers: miniappHeaders,
          body: JSON.stringify({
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
                expectationId: `expectation-runtime-${unique}`,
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
          }),
        },
      ),
    );
    assert.equal(resume.userId, userId);
    assert.deepEqual(resume.completion.missingItems, []);

    const created = assertSuccess<MiniappApplicationCreateResultDto>(
      await requestJson<ApiSuccess<MiniappApplicationCreateResultDto> | ApiFailure>(
        baseUrl,
        '/api/v1/miniapp/applications',
        {
          method: 'POST',
          headers: miniappHeaders,
          body: JSON.stringify({ jobId: JOB_ID }),
        },
      ),
    );
    assert.equal(created.status, 'submitted');
    assert.equal(created.leadStatus, 'pending_assignment');
    assert.equal(created.job.jobId, JOB_ID);

    const leadList = assertSuccess<PageResponse<AdminApplicationLeadListItemDto>>(
      await requestJson<ApiSuccess<PageResponse<AdminApplicationLeadListItemDto>> | ApiFailure>(
        baseUrl,
        `/api/v1/admin/application-leads?keyword=${encodeURIComponent(candidateName)}&page=1&pageSize=20`,
        {
          headers: adminHeaders,
        },
      ),
    );
    const leadItem = leadList.items.find((item) => item.leadId === created.leadId);
    assert.ok(leadItem, 'admin lead list should read the created lead from Prisma');
    assert.equal(leadItem.applicationId, created.applicationId);
    assert.equal(leadItem.leadStatus, 'pending_assignment');

    const leadDetail = assertSuccess<AdminApplicationLeadDetailDto>(
      await requestJson<ApiSuccess<AdminApplicationLeadDetailDto> | ApiFailure>(
        baseUrl,
        `/api/v1/admin/application-leads/${created.leadId}`,
        {
          headers: adminHeaders,
        },
      ),
    );
    assert.equal(leadDetail.leadId, created.leadId);
    assert.equal(leadDetail.applicationId, created.applicationId);
    assert.equal(leadDetail.applicationStatus, 'submitted');
  } finally {
    await app.close();
  }
}

void main().then(() => {
  console.log('application lead runtime smoke passed');
});
