import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readSource = (path) => readFileSync(join(root, path), 'utf8');

const profile = readSource('src/features/enterprise-pages/company-profile-board.tsx');
const basicInfo = readSource('src/features/enterprise-pages/company/basic-info-card.tsx');
const onboarding = readSource('src/features/enterprise-pages/company/use-company-onboarding-flow.ts');
const onboardingStatus = readSource('src/features/enterprise-pages/company/status-steps-card.tsx');
const onboardingApi = readSource('src/features/enterprise-pages/company/company-onboarding-api-adapter.ts');
const jobAuth = readSource('src/features/enterprise-pages/jobs/job-management-auth.ts');
const jobPublish = readSource('src/features/enterprise-pages/jobs/job-publish-page.tsx');
const dashboard = readSource('src/features/enterprise-pages/dashboard-workbench-board.tsx');
const noPermission = readSource('src/features/enterprise-shell/no-permission-panel.tsx');
const logoAvatar = readSource('src/features/enterprise-shell/company-logo-avatar.tsx');

[
  [profile, '编辑公司资料'],
  [profile, '公司认证状态暂不可用'],
  [basicInfo, '公司全称'],
  [basicInfo, '公司 Logo'],
  [onboarding, '公司资料已保存并更新到当前页面。'],
  [onboardingStatus, '补充公司资料'],
  [onboardingApi, '公司认证暂不可用，请稍后重试。'],
  [onboardingApi, '公司文件资料返回不完整，请刷新后重试'],
  [jobAuth, '请先完成公司认证，认证通过后可继续发布和管理职位。'],
  [jobPublish, '去公司认证'],
  [dashboard, '工作台只展示公司需要立即处理的事项'],
  [noPermission, '拥有账号管理权限的账号可在系统设置中调整账号角色和数据范围。'],
  [logoAvatar, "|| '公司'"],
].forEach(([source, expected]) => assert.ok(source.includes(expected), `missing company copy: ${expected}`));

assert.doesNotMatch(profile, /编辑企业资料|企业认证状态暂不可用/);
assert.doesNotMatch(basicInfo, /企业 Logo|企业全称|企业简称|企业性质/);
assert.doesNotMatch(jobAuth, /请先完成企业认证/);
assert.doesNotMatch(jobPublish, /去企业认证/);

console.log('enterprise company runtime copy verification passed');
