import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const pages = {
  company: readFileSync(join(projectRoot, 'src/features/platform-pages/members/company-members-page.tsx'), 'utf8'),
  disabled: readFileSync(join(projectRoot, 'src/features/platform-pages/members/disabled-members-page.tsx'), 'utf8'),
} as const;

for (const [memberType, source] of Object.entries(pages)) {
  if (!source.includes('useCallback(async (page: number, pageSize: number) =>')) {
    throw new Error(`${memberType} member list must load with explicit server pagination arguments`);
  }

  if (source.includes('useCallback(async (page = listData.pagination.page')) {
    throw new Error(`${memberType} member list must not rebuild its loader from pagination state`);
  }

  if (!source.includes('loadCompanyMembers(defaultList.pagination.page, defaultList.pagination.pageSize)')
    && !source.includes('loadMembers(defaultList.pagination.page, defaultList.pagination.pageSize)')) {
    throw new Error(`${memberType} member list must initialize exactly from the default first page`);
  }

  if (!source.includes('listData.pagination.page, listData.pagination.pageSize')) {
    throw new Error(`${memberType} member refresh and tier save must read back the current API page`);
  }
}

console.log('admin member pagination effect guard passed');
