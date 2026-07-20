import { readFile } from 'node:fs/promises';

const [page, board, adapter] = await Promise.all([
  readFile(new URL('../src/app/(enterprise)/company/business/page.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company-business-readiness-board.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/enterprise-pages/company/company-onboarding-api-adapter.ts', import.meta.url), 'utf8'),
]);

for (const token of ['CompanyBusinessBoard', 'session']) {
  if (!page.includes(token)) {
    throw new Error(`Company business route must provide ${token}.`);
  }
}

for (const token of ['getCompanyBusiness', 'saveCompanyBusiness', 'Input.TextArea', 'Skeleton', 'Alert', 'Empty']) {
  if (!board.includes(token)) {
    throw new Error(`Company business editor must include ${token}.`);
  }
}

if (board.includes('暂不支持保存') || board.includes('本地临时数据')) {
  throw new Error('Company business editor must not retain its readiness-only fallback.');
}

for (const token of ["'/enterprise/company/profile'", 'mainBusiness', 'method: \'PUT\'']) {
  if (!adapter.includes(token)) {
    throw new Error(`Company business adapter must use the real profile API contract: ${token}.`);
  }
}

console.log('enterprise company business edit guard passed');
