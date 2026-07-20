import { readFile } from 'node:fs/promises';

const [page, board, adapter] = await Promise.all([
  readFile(new URL('../src/app/(enterprise)/company/talent-development/page.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company-talent-development-readiness-board.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company/company-onboarding-api-adapter.ts', import.meta.url), 'utf8'),
]);

for (const token of ['CompanyTalentDevelopmentBoard', 'session']) {
  if (!page.includes(token)) {
    throw new Error(`Company talent development route must provide ${token}.`);
  }
}

for (const token of ['getCompanyTalentDevelopment', 'saveCompanyTalentDevelopment', 'Input.TextArea', 'Skeleton', 'Alert', 'Empty']) {
  if (!board.includes(token)) {
    throw new Error(`Company talent development editor must include ${token}.`);
  }
}

if (board.includes('暂不支持保存') || board.includes('本地临时数据')) {
  throw new Error('Company talent development editor must not retain its readiness-only fallback.');
}

for (const token of ["'/enterprise/company/profile'", 'talentDevelopment', 'method: \'PUT\'']) {
  if (!adapter.includes(token)) {
    throw new Error(`Company talent development adapter must use the real profile API contract: ${token}.`);
  }
}

console.log('enterprise company talent development edit guard passed');
