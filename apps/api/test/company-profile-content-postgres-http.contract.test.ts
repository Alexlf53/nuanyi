import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { companyBenefitDisplayMeta, companyTalentDevelopmentDisplayMeta } from '@nuanyi/shared-kernel';

const headers = (token: string) => ({ 'content-type': 'application/json', authorization: `Bearer ${token}` });
async function boot() { const app = await NestFactory.create(AppModule, { logger: false }); app.setGlobalPrefix('api/v1'); await app.listen(0, '127.0.0.1'); return { app, url: await app.getUrl(), prisma: app.get(PrismaService) }; }
async function json<T>(url: string, path: string, init?: RequestInit) { const response = await fetch(`${url}${path}`, init); return { status: response.status, body: await response.json() as T }; }
async function enterpriseToken(prisma: PrismaService, url: string, companyId: string) {
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`; const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin' } });
  const account = await prisma.authAccount.create({ data: { surface: 'enterprise', accountKey: `company-content-${companyId}`, phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await json<{ token: string }>(url, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: '123456' }) });
  assert.equal(login.status, 201, JSON.stringify(login.body)); return { token: login.body.token, accountId: account.id };
}
async function createApprovedOnboarding(prisma: PrismaService, companyId: string, registeredAddress: string) {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({ data: { id: `company-content-onboarding-${randomUUID()}`, auditType: 'company_onboarding', companyId, adminMobile: '13812345678', companyName: '企业资料合同企业', unifiedSocialCreditCode: `credit-${randomUUID()}`, legalPersonName: '负责人', companyNature: 'private', industry: 'internet', registeredAddress, accessibilityTags: [], recruitmentContactName: '招聘负责人', recruitmentContactMobile: '13812345678', companyBenefits: [], authStatus: 'approved', status: 'approved', submittedAt: now, latestUpdatedAt: now, uniqueKey: `company-content-${randomUUID()}` } });
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real'; process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER = 'disabled';
  const a = `company-content-${randomUUID()}`; const b = `company-content-${randomUUID()}`;
  const allBenefits = companyBenefitDisplayMeta.groups.flatMap((group) => group.items.map((item) => item.code));
  const selectedBenefits = allBenefits.slice(0, 20);
  assert.equal(allBenefits.length, 29);
  assert.equal(allBenefits.at(-1), 'transportation_allowance');
  const [promotion, incentive, training] = companyTalentDevelopmentDisplayMeta.groups;
  assert.deepEqual(companyTalentDevelopmentDisplayMeta.groups.map((group) => group.items.length), [3, 9, 10]);
  let first = await boot(); let second: Awaited<ReturnType<typeof boot>> | undefined;
  try {
    await createApprovedOnboarding(first.prisma, a, '认证注册地址 100 号');
    const sessionA = await enterpriseToken(first.prisma, first.url, a); const sessionB = await enterpriseToken(first.prisma, first.url, b);
    const initial = await json<{ success: true; data: { companyId: string; address: string | null; benefitCodes: string[]; introduction: { overview?: string } | null; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
    assert.equal(initial.status, 200, JSON.stringify(initial.body)); assert.deepEqual(initial.body.data.benefitCodes, []); assert.equal(initial.body.data.companyId, a); assert.equal(initial.body.data.address, '认证注册地址 100 号'); assert.equal(initial.body.data.location, null);
    const saved = await json<{ success: true; data: { benefitCodes: string[]; introduction: { overview?: string } | null; workSchedule: { workStartTime?: string; workEndTime?: string; overtimePolicy?: string; restSchedule?: string } | null; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ benefitCodes: [...selectedBenefits].reverse(), introduction: { overview: '立即公开' }, workSchedule: { workStartTime: '09:00', overtimePolicy: 'no_overtime' }, location: { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' } }) });
    assert.equal(saved.status, 200); assert.equal(saved.body.data.introduction.overview, '立即公开');
    assert.deepEqual(saved.body.data.benefitCodes, selectedBenefits);
    assert.deepEqual(saved.body.data.workSchedule, { workStartTime: '09:00', overtimePolicy: 'no_overtime' });
    assert.deepEqual(saved.body.data.location, { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' });
    const talentSaved = await json<{ success: true; data: { talentDevelopment: { promotionCodes: string[]; incentiveCodes: string[]; trainingCodes: string[]; moreInfo?: string } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ talentDevelopment: { promotionCodes: [...promotion.items.map((item) => item.code)].reverse(), incentiveCodes: incentive.items.map((item) => item.code), trainingCodes: training.items.map((item) => item.code), moreInfo: '可换行\n更多信息' } }) });
    assert.equal(talentSaved.status, 200); assert.deepEqual(talentSaved.body.data.talentDevelopment?.promotionCodes, promotion.items.map((item) => item.code)); assert.equal(talentSaved.body.data.talentDevelopment?.moreInfo, '可换行\n更多信息');
    const talentMerged = await json<{ success: true; data: { talentDevelopment: { promotionCodes: string[]; incentiveCodes: string[]; trainingCodes: string[]; moreInfo?: string } } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ talentDevelopment: { promotionCodes: null, moreInfo: null } }) });
    assert.deepEqual(talentMerged.body.data.talentDevelopment.promotionCodes, []); assert.deepEqual(talentMerged.body.data.talentDevelopment.incentiveCodes, incentive.items.map((item) => item.code)); assert.equal('moreInfo' in talentMerged.body.data.talentDevelopment, false);
    const emptyMoreInfo = await json<{ success: true }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ talentDevelopment: { moreInfo: '' } }) });
    assert.equal(emptyMoreInfo.status, 200);
    const preservedEmptyMoreInfo = await json<{ success: true; data: { talentDevelopment: { trainingCodes: string[]; moreInfo?: string } } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ talentDevelopment: { trainingCodes: [training.items[0].code] } }) });
    assert.deepEqual(preservedEmptyMoreInfo.body.data.talentDevelopment.trainingCodes, [training.items[0].code]); assert.equal(preservedEmptyMoreInfo.body.data.talentDevelopment.moreInfo, '');
    for (const talentDevelopment of [{ incentiveCodes: [promotion.items[0].code] }, { trainingCodes: ['unknown'] }, { moreInfo: '超'.repeat(501) }, { moreInfo: 1 }, { moreInfo: { nested: true } }]) {
      const invalid = await json<{ success: false }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ talentDevelopment }) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
      const unchanged = await json<{ success: true; data: { talentDevelopment: { promotionCodes: string[]; incentiveCodes: string[]; trainingCodes: string[] } | null; workSchedule: unknown; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
      assert.deepEqual(unchanged.body.data.talentDevelopment?.promotionCodes, []); assert.deepEqual(unchanged.body.data.talentDevelopment?.incentiveCodes, incentive.items.map((item) => item.code)); assert.deepEqual(unchanged.body.data.workSchedule, { workStartTime: '09:00', overtimePolicy: 'no_overtime' }); assert.deepEqual(unchanged.body.data.location, { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' });
    }
    const introduction = { tagline: '标'.repeat(20), overview: '概'.repeat(1000), history: '历'.repeat(800), honors: '誉'.repeat(500), culture: '文'.repeat(500) };
    const introductionSaved = await json<{ success: true; data: { introduction: typeof introduction } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ introduction }) });
    assert.equal(introductionSaved.status, 200); assert.deepEqual(introductionSaved.body.data.introduction, introduction); assert.equal('mainBusiness' in introductionSaved.body.data, false); assert.equal('companyIntroduction' in introductionSaved.body.data, false);
    const introductionMerged = await json<{ success: true; data: { introduction: typeof introduction } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ introduction: { overview: '更新简介', honors: null } }) });
    assert.equal(introductionMerged.status, 200); assert.equal(introductionMerged.body.data.introduction.overview, '更新简介'); assert.equal('honors' in introductionMerged.body.data.introduction, false); assert.equal(introductionMerged.body.data.introduction.tagline, introduction.tagline);
    for (const introductionInput of [{ tagline: '超'.repeat(21) }, { overview: '超'.repeat(1001) }, { history: '超'.repeat(801) }, { honors: '超'.repeat(501) }, { culture: '超'.repeat(501) }, { tagline: 1 }, { tagline: { nested: true } }]) {
      const invalid = await json<{ success: false }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ introduction: introductionInput }) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
      const unchanged = await json<{ success: true; data: { introduction: { overview?: string; tagline?: string; honors?: string } | null; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
      assert.equal(unchanged.body.data.introduction?.overview, '更新简介'); assert.equal(unchanged.body.data.introduction?.tagline, introduction.tagline); assert.equal('honors' in (unchanged.body.data.introduction ?? {}), false); assert.deepEqual(unchanged.body.data.location, { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' });
    }
    const merged = await json<{ success: true; data: { workSchedule: { workStartTime?: string; workEndTime?: string; overtimePolicy?: string; restSchedule?: string } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ workSchedule: { workEndTime: '18:05', restSchedule: 'weekends_off', overtimePolicy: null } }) });
    assert.equal(merged.status, 200); assert.deepEqual(merged.body.data.workSchedule, { workStartTime: '09:00', workEndTime: '18:05', restSchedule: 'weekends_off' });
    for (const workSchedule of [{ workStartTime: '09:03' }, { workEndTime: '25:00' }, { overtimePolicy: 'unknown' }, { restSchedule: 'unknown' }]) {
      const invalid = await json<{ success: false }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ workSchedule }) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
      const unchanged = await json<{ success: true; data: { workSchedule: unknown; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
      assert.deepEqual(unchanged.body.data.workSchedule, { workStartTime: '09:00', workEndTime: '18:05', restSchedule: 'weekends_off' }); assert.deepEqual(unchanged.body.data.location, { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' });
    }
    const clearedField = await json<{ success: true; data: { workSchedule: { workStartTime?: string; workEndTime?: string } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ workSchedule: { workStartTime: null } }) });
    assert.deepEqual(clearedField.body.data.workSchedule, { workEndTime: '18:05', restSchedule: 'weekends_off' });
    const cleared = await json<{ success: true; data: { workSchedule: null } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ workSchedule: null }) });
    assert.equal(cleared.body.data.workSchedule, null);
    const restored = await json<{ success: true }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ workSchedule: { workStartTime: '09:00', workEndTime: '18:05' } }) }); assert.equal(restored.status, 200);
    for (const introduction of [{ nested: { bypass: true } }, 'x', 1, true]) {
      const invalid = await json<{ success: false; error: { code: string } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ introduction, benefitCodes: [1] }) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
      const unchanged = await json<{ success: true; data: { introduction: { overview?: string } | null; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
      assert.equal(unchanged.status, 200); assert.equal(unchanged.body.data.introduction?.overview, '更新简介'); assert.deepEqual(unchanged.body.data.location, { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' });
    }
    for (const benefitCodes of [[selectedBenefits[0], selectedBenefits[0]], ['unknown-benefit'], [...selectedBenefits, allBenefits[20]], ['自定义福利']]) {
      const invalid = await json<{ success: false }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ benefitCodes }) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
      const unchanged = await json<{ success: true; data: { benefitCodes: string[]; workSchedule: unknown; introduction: { overview?: string } | null; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
      assert.deepEqual(unchanged.body.data.benefitCodes, selectedBenefits); assert.deepEqual(unchanged.body.data.workSchedule, { workStartTime: '09:00', workEndTime: '18:05' }); assert.equal(unchanged.body.data.introduction?.overview, '更新简介'); assert.deepEqual(unchanged.body.data.location, { address: '杭州市西湖区暖益路 88 号 A 座 8 层', longitude: 120.15507, latitude: 30.274084, coordinateSystem: 'BD-09' });
    }
    const explicitAddress = await json<{ success: true; data: { address: string; location: null } }>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(sessionA.token), body: JSON.stringify({ address: '企业显式公开地址 200 号' }) });
    assert.equal(explicitAddress.status, 200, JSON.stringify(explicitAddress.body)); assert.equal(explicitAddress.body.data.address, '企业显式公开地址 200 号'); assert.equal(explicitAddress.body.data.location, null);
    assert.equal(await first.prisma.companyProfileContent.count({ where: { companyId: a } }), 1);
    const persistedLocation = await first.prisma.companyProfileContent.findUniqueOrThrow({ where: { companyId: a }, select: { address: true, longitude: true, latitude: true, coordinateSystem: true } });
    assert.equal(persistedLocation.address, '企业显式公开地址 200 号'); assert.equal(persistedLocation.coordinateSystem, null); assert.equal(persistedLocation.longitude, null); assert.equal(persistedLocation.latitude, null);
    const isolated = await json<{ success: true; data: { benefitCodes: string[]; talentDevelopment: unknown; location: { address: string; longitude: number; latitude: number; coordinateSystem: 'BD-09' } | null } }>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionB.token) });
    assert.equal(isolated.status, 200); assert.deepEqual(isolated.body.data.benefitCodes, []); assert.equal(isolated.body.data.talentDevelopment, null); assert.equal(isolated.body.data.location, null);
    await first.app.close(); second = await boot();
    const reread = await json<{ success: true; data: { address: string; benefitCodes: string[]; introduction: { overview?: string } | null; talentDevelopment: { promotionCodes: string[]; incentiveCodes: string[]; trainingCodes: string[]; moreInfo?: string }; location: null } }>(second.url, '/api/v1/enterprise/company/profile/content', { headers: headers(sessionA.token) });
    assert.equal(reread.status, 200); assert.equal(reread.body.data.address, '企业显式公开地址 200 号'); assert.deepEqual(reread.body.data.benefitCodes, selectedBenefits); assert.equal(reread.body.data.introduction.overview, '更新简介'); assert.deepEqual(reread.body.data.talentDevelopment.promotionCodes, []); assert.deepEqual(reread.body.data.talentDevelopment.incentiveCodes, incentive.items.map((item) => item.code)); assert.deepEqual(reread.body.data.talentDevelopment.trainingCodes, [training.items[0].code]); assert.equal(reread.body.data.talentDevelopment.moreInfo, ''); assert.equal(reread.body.data.location, null);
  } finally { const prisma = second?.prisma ?? first.prisma; await prisma.companyProfileContent.deleteMany({ where: { companyId: { in: [a, b] } } }); await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: a } }); await prisma.authSession.deleteMany({ where: { companyId: { in: [a, b] } } }); const accounts = await prisma.authAccount.findMany({ where: { companyId: { in: [a, b] } }, select: { id: true } }); await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts.map((item) => item.id) } } }); await prisma.authAccount.deleteMany({ where: { companyId: { in: [a, b] } } }); await second?.app.close(); await first.app.close().catch(() => undefined); delete process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER; }
}
void main().then(() => console.log('company profile content postgres http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
