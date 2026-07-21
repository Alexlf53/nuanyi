import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const apiSource = readFileSync(join(projectRoot, 'src/features/platform-pages/audit/company-onboarding-api.ts'), 'utf8');
const sharedContracts = readFileSync(join(projectRoot, '../../packages/shared-kernel/src/contracts/index.ts'), 'utf8');

for (const token of [
  'export interface CompanyOnboardingAuditTaskDto',
  'export interface CompanyOnboardingProfileDto',
  'export interface ReviewCompanyOnboardingRequestDto',
]) {
  if (!sharedContracts.includes(token)) {
    throw new Error(`Shared company onboarding contract must remain exported: ${token}`);
  }
}

for (const token of [
  'type ReviewCompanyOnboardingRequestDto = {',
  '尚未带入主线 CompanyOnboardingAuditTaskDto 导出',
  '主线合并后应替换为公共类型导入',
]) {
  if (apiSource.includes(token)) {
    throw new Error(`Company onboarding adapter must not retain obsolete shared-contract copy: ${token}`);
  }
}

for (const token of [
  "type ReviewCompanyOnboardingRequestDto } from '@nuanyi/shared-kernel'",
  'function buildReviewRequestInit(payload: ReviewCompanyOnboardingRequestDto)',
  'authStatus?: string;',
  'auditPolicy?: Partial<CompanyOnboardingAuditPolicy>;',
  'company: CompanyOnboardingCompanyDto;',
  '公共 task DTO 尚不能无损覆盖本页 adapter',
]) {
  if (!apiSource.includes(token)) {
    throw new Error(`Company onboarding shared-contract boundary must stay explicit: ${token}`);
  }
}

console.log('admin company onboarding shared-contract guard passed');
