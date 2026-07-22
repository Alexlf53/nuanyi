import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type TalentSearchItem = {
  candidateId: string;
  candidateName?: string;
  matchScore: number;
  updatedAt: string;
};

type TalentSearchResponse = {
  data: {
    items: TalentSearchItem[];
    pagination: {
      page: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
  };
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: (await response.json()) as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function token(prisma: PrismaService, baseUrl: string, companyId: string, role = true) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `talent-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });

  if (role) {
    const preset = await prisma.rbacRole.findFirstOrThrow({
      where: { surface: 'enterprise', code: 'enterprise_admin' },
    });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: preset.id } });
  }

  const login = await request<{ token: string }>(
    baseUrl,
    '/api/v1/enterprise/auth/login/password',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: account.phone, password: '123456' }),
    },
  );
  assert.equal(login.status, 201);

  return { id: account.id, token: login.body.token };
}

function talentPath(query: Record<string, string | string[]>) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        params.append(key, item);
      }
      continue;
    }

    params.set(key, value);
  }

  return `/api/v1/enterprise/talent-search/keyword?${params.toString()}`;
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const suffix = randomUUID();
  const runtime = await boot();
  const accounts: string[] = [];
  const users = {
    topScore: `talent-${suffix}-a`,
    latestTie: `talent-${suffix}-b`,
    olderTie: `talent-${suffix}-c`,
    wrongEducation: `talent-${suffix}-d`,
    salaryMiss: `talent-${suffix}-e`,
  };

  try {
    const admin = await token(runtime.prisma, runtime.baseUrl, `company-${suffix}`);
    const denied = await token(runtime.prisma, runtime.baseUrl, `company-${suffix}`, false);
    accounts.push(admin.id, denied.id);

    await runtime.prisma.candidateProfile.createMany({
      data: [
        {
          userId: users.topScore,
          resume: {
            basicInfo: { name: '张双技', workYears: '3-5年', highestEducation: '本科' },
            experienceSummary: {
              skills: ['TypeScript', 'Java'],
              educationExperiences: [{ school: '浙大', major: '计算机' }],
              workExperiences: [{ company: '暖益科技' }],
            },
            jobExpectations: [{ salaryExpectation: '9000-11500' }],
          } as never,
        },
        {
          userId: users.latestTie,
          resume: {
            basicInfo: { name: '李新排', workYears: '3-5年', highestEducation: '本科' },
            experienceSummary: {
              skills: ['TypeScript'],
              educationExperiences: [{ school: '杭电', major: '软件' }],
              workExperiences: [{ company: '其他公司' }],
            },
            jobExpectations: [{ salaryExpectation: '8500-10500' }],
          } as never,
        },
        {
          userId: users.olderTie,
          resume: {
            basicInfo: { name: '王旧排', workYears: '3-5年', highestEducation: '本科' },
            experienceSummary: {
              skills: ['Java'],
              educationExperiences: [{ school: '浙工大', major: '信息' }],
              workExperiences: [{ company: '另一家公司' }],
            },
            jobExpectations: [{ salaryExpectation: '10000-14000' }],
          } as never,
        },
        {
          userId: users.wrongEducation,
          resume: {
            basicInfo: { name: '赵跨字段', workYears: '3-5年', highestEducation: '大专' },
            experienceSummary: {
              skills: ['TypeScript', 'Java'],
              educationExperiences: [{ school: '浙大', major: '计算机' }],
              workExperiences: [{ company: '暖益科技' }],
            },
            jobExpectations: [{ salaryExpectation: '9000-11000' }],
          } as never,
        },
        {
          userId: users.salaryMiss,
          resume: {
            basicInfo: { name: '钱不重叠', workYears: '3-5年', highestEducation: '本科' },
            experienceSummary: {
              skills: ['TypeScript', 'Java'],
              educationExperiences: [{ school: '宁大', major: '计算机' }],
              workExperiences: [{ company: '暖益科技' }],
            },
            jobExpectations: [{ salaryExpectation: '15000-18000' }],
          } as never,
        },
      ],
    });

    await runtime.prisma.$executeRawUnsafe(
      `
        UPDATE candidate_profiles
        SET "updatedAt" = CASE "userId"
          WHEN $1 THEN $6::timestamptz
          WHEN $2 THEN $7::timestamptz
          WHEN $3 THEN $8::timestamptz
          WHEN $4 THEN $9::timestamptz
          WHEN $5 THEN $10::timestamptz
        END
        WHERE "userId" IN ($1, $2, $3, $4, $5)
      `,
      users.topScore,
      users.latestTie,
      users.olderTie,
      users.wrongEducation,
      users.salaryMiss,
      '2026-07-22T10:00:00.000Z',
      '2026-07-22T09:00:00.000Z',
      '2026-07-22T08:00:00.000Z',
      '2026-07-22T11:00:00.000Z',
      '2026-07-22T07:00:00.000Z',
    );

    const matchPath = talentPath({
      workYears: '3-5年',
      education: '本科',
      skills: ['TypeScript', 'Java'],
      salaryMin: '9000',
      salaryMax: '11000',
      page: '1',
      pageSize: '10',
    });

    assert.equal((await request<unknown>(runtime.baseUrl, matchPath)).status, 401);
    assert.equal(
      (
        await request<unknown>(runtime.baseUrl, matchPath, {
          headers: { authorization: `Bearer ${denied.token}` },
        })
      ).status,
      403,
    );

    const match = await request<TalentSearchResponse>(runtime.baseUrl, matchPath, {
      headers: { authorization: `Bearer ${admin.token}` },
    });
    assert.equal(match.status, 200, JSON.stringify(match.body));
    assert.deepEqual(
      match.body.data.items.map((item) => ({
        candidateId: item.candidateId,
        matchScore: item.matchScore,
      })),
      [
        { candidateId: users.topScore, matchScore: 5 },
        { candidateId: users.latestTie, matchScore: 4 },
        { candidateId: users.olderTie, matchScore: 4 },
      ],
    );
    assert.deepEqual(match.body.data.pagination, {
      page: 1,
      pageSize: 10,
      totalItems: 3,
      totalPages: 1,
    });

    const updatedAtSorted = await request<TalentSearchResponse>(
      runtime.baseUrl,
      talentPath({
        skills: ['TypeScript', 'Java'],
        sort: 'updated_at',
        page: '1',
        pageSize: '10',
      }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(updatedAtSorted.status, 200, JSON.stringify(updatedAtSorted.body));
    assert.deepEqual(
      updatedAtSorted.body.data.items.map((item) => item.candidateId),
      [
        users.wrongEducation,
        users.topScore,
        users.latestTie,
        users.olderTie,
        users.salaryMiss,
      ],
    );

    const salaryOverlap = await request<TalentSearchResponse>(
      runtime.baseUrl,
      talentPath({
        salaryMin: '11200',
        salaryMax: '11300',
        page: '1',
        pageSize: '10',
      }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(salaryOverlap.status, 200, JSON.stringify(salaryOverlap.body));
    assert.deepEqual(
      salaryOverlap.body.data.items.map((item) => item.candidateId),
      [users.topScore, users.olderTie],
    );

    const emptyPage = await request<TalentSearchResponse>(
      runtime.baseUrl,
      talentPath({
        workYears: '3-5年',
        education: '本科',
        page: '101',
        pageSize: '10',
      }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(emptyPage.status, 200, JSON.stringify(emptyPage.body));
    assert.equal(emptyPage.body.data.items.length, 0);
    assert.equal(emptyPage.body.data.pagination.page, 101);

    assert.equal(
      (
        await request<unknown>(
          runtime.baseUrl,
          talentPath({ page: '1', pageSize: '101' }),
          { headers: { authorization: `Bearer ${admin.token}` } },
        )
      ).status,
      400,
    );
  } finally {
    await runtime.prisma.candidateProfile.deleteMany({
      where: { userId: { in: Object.values(users) } },
    });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main()
  .then(() => console.log('enterprise talent keyword search HTTP contract passed'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
