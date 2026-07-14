import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contract = readFileSync(join(root, 'src/features/enterprise-pages/applications/delivery-contract.ts'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/applications/delivery-api-client.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.tsx'), 'utf8');

assert.match(contract, /page: number/);
assert.match(contract, /pageSize: number/);
assert.match(client, /pagination\?\.totalItems/);
assert.match(client, /pagination\?\.pageSize/);
assert.match(client, /page: String\(query\.page/);
assert.match(client, /pageSize: String\(query\.pageSize/);
assert.match(board, /current: pageInfo\.page/);
assert.match(board, /total: pageInfo\.total/);
assert.match(board, /loadDeliveries\(\{ \.\.\.submittedFilters, page \}\)/);
assert.doesNotMatch(board, /deliveries\.slice|deliveries\.filter/);

console.log('enterprise application pagination readback source verification passed');
