import { readFile } from 'node:fs/promises';

const [page, board, adapter] = await Promise.all([
  readFile(new URL('../src/app/(enterprise)/company/benefits/page.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company-benefits-readiness-board.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company/company-onboarding-api-adapter.ts', import.meta.url), 'utf8'),
]);

for (const token of ['CompanyBenefitsBoard', 'session']) {
  if (!page.includes(token)) {
    throw new Error(`Company benefits route must provide ${token}.`);
  }
}

for (const token of ['getCompanyBenefits', 'saveCompanyBenefits', 'Form.List', 'Skeleton', 'Alert', 'Empty']) {
  if (!board.includes(token)) {
    throw new Error(`Company benefits editor must include ${token}.`);
  }
}

if (board.includes('暂不支持保存') || board.includes('本地临时数据')) {
  throw new Error('Company benefits editor must not retain its readiness-only fallback.');
}

for (const token of ["'/enterprise/company/profile'", 'companyBenefits', 'method: \'PUT\'']) {
  if (!adapter.includes(token)) {
    throw new Error(`Company benefits adapter must use the real profile API contract: ${token}.`);
  }
}

console.log('enterprise company benefits edit guard passed');
