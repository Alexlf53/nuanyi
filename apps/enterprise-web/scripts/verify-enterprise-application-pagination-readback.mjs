import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contract = readFileSync(join(root, 'src/features/enterprise-pages/applications/delivery-contract.ts'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/applications/delivery-api-client.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.tsx'), 'utf8');

['page: number', 'pageSize: number'].forEach((token) => {
  if (!contract.includes(token)) throw new Error(`Delivery list result must include ${token}`);
});
['page: Array.isArray(data) ? query.page ?? 1 : data.pagination?.page ?? query.page ?? 1', 'current: pageInfo.page', 'total: pageInfo.total', 'loadDeliveries({ ...submittedFilters, page })'].forEach((token) => {
  if (!client.includes(token) && !board.includes(token)) throw new Error(`Delivery pagination must retain ${token}`);
});
console.log('enterprise application pagination readback boundary passed');
