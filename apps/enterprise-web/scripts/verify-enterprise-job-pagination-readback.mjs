import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const apiClient = readFileSync(join(projectRoot, 'src/features/enterprise-pages/jobs/job-api-client.ts'), 'utf8');
const contract = readFileSync(join(projectRoot, 'src/features/enterprise-pages/jobs/job-contract.ts'), 'utf8');
const board = readFileSync(join(projectRoot, 'src/features/enterprise-pages/jobs-management-board.tsx'), 'utf8');

['page: number', 'pageSize: number'].forEach((token) => {
  if (!contract.includes(token)) throw new Error(`Job list result must include ${token}`);
});

['page: Array.isArray(data) ? query.page : data.page ?? query.page', 'pageSize: Array.isArray(data) ? query.pageSize : data.pageSize ?? query.pageSize'].forEach((token) => {
  if (!apiClient.includes(token)) throw new Error(`Job API readback must preserve ${token}`);
});

['total: total', 'current: currentPage', 'onChange: (page) =>', 'loadJobs({ ...submittedFilters, page })'].forEach((token) => {
  if (!board.includes(token)) throw new Error(`Job board must retain pagination readback: ${token}`);
});

console.log('enterprise job pagination readback boundary passed');
