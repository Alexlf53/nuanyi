import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const deliveryAdapter = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/applications/delivery-management-adapter.ts'),
  'utf8',
);
const deliveryMapper = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/applications/delivery-mapper.ts'),
  'utf8',
);
const deliveryMock = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/applications/delivery-mock.ts'),
  'utf8',
);

const deliveryTypecheck = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/applications-management-board.typecheck.ts'),
  'utf8',
);
const dashboardSummaryCards = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-shell/dashboard-summary-cards.tsx'),
  'utf8',
);

const violations = [];

if (
  deliveryAdapter.includes('status: ApplicationStatus.ContinueProcessing')
  || deliveryMapper.includes('status: ApplicationStatus.ContinueProcessing')
  || deliveryMock.includes('status: ApplicationStatus.ContinueProcessing')
) {
  violations.push('mockDeliveryRecords must not keep ApplicationStatus.ContinueProcessing as a current mock row status.');
}

if (!deliveryAdapter.includes("from './delivery-mapper'")) {
  violations.push('delivery adapter facade must import DTO mapping from delivery-mapper.ts after mapper split.');
}

if (!deliveryMapper.includes('export function fromEnterpriseApplicationListItemDto')) {
  violations.push('delivery-mapper.ts must own list-item DTO to view model mapping.');
}

if (!deliveryMapper.includes('export function fromEnterpriseApplicationDetailDto')) {
  violations.push('delivery-mapper.ts must own detail DTO to view model mapping.');
}

if (dashboardSummaryCards.includes('继续处理中')) {
  violations.push('dashboard summary cards must not expose legacy current status copy "继续处理中".');
}

if (violations.length > 0) {
  console.error('Enterprise resume adapter CR fix guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise resume adapter CR fix guard passed.');
