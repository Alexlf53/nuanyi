import { readFile } from 'node:fs/promises';

const [page, board, adapter] = await Promise.all([
  readFile(new URL('../src/app/(enterprise)/company/introduction/page.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company-introduction-readiness-board.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company/company-onboarding-api-adapter.ts', import.meta.url), 'utf8'),
]);

for (const token of ['CompanyIntroductionBoard', 'session']) {
  if (!page.includes(token)) {
    throw new Error(`Company introduction route must provide ${token}.`);
  }
}

for (const token of ['getCompanyIntroduction', 'saveCompanyIntroduction', 'Input.TextArea', 'Skeleton', 'Alert', 'Empty']) {
  if (!board.includes(token)) {
    throw new Error(`Company introduction editor must include ${token}.`);
  }
}

if (board.includes('暂不支持保存') || board.includes('本地临时数据')) {
  throw new Error('Company introduction editor must not retain its readiness-only fallback.');
}

for (const token of ["'/enterprise/company/profile'", 'companyIntroduction', 'method: \'PUT\'']) {
  if (!adapter.includes(token)) {
    throw new Error(`Company introduction adapter must use the real profile API contract: ${token}.`);
  }
}

console.log('enterprise company introduction edit guard passed');
