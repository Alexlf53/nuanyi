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

const splitSpec = fs.readFileSync(
  path.join(workspaceRoot, '../../docs/tasks/enterprise-web/enterprise-resume-adapter-split-spec.md'),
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

if (
  deliveryAdapter.includes('availableActions: getDeliveryActionAvailability(ApplicationStatus.ContinueProcessing)')
  || deliveryMapper.includes('availableActions: getDeliveryActionAvailability(ApplicationStatus.ContinueProcessing)')
  || deliveryMock.includes('availableActions: getDeliveryActionAvailability(ApplicationStatus.ContinueProcessing)')
) {
  violations.push('mockDeliveryRecords must not compute current-row availableActions from legacy continue_processing.');
}

if (
  deliveryAdapter.includes("latestNote: '平台客服催办后，企业继续评估岗位匹配度。'")
  || deliveryMapper.includes("latestNote: '平台客服催办后，企业继续评估岗位匹配度。'")
  || deliveryMock.includes("latestNote: '平台客服催办后，企业继续评估岗位匹配度。'")
) {
  violations.push('mockDeliveryRecords must not keep continue_processing-era current mock copy.');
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

if (!deliveryTypecheck.includes('Legacy continue_processing must not remain a new mark_suitable action target.')) {
  violations.push('delivery typecheck must keep legacy continue_processing compatibility assertions.');
}

if (!deliveryTypecheck.includes('Enterprise visible delivery statuses must not expose continue_processing as a current match status option.')) {
  violations.push('delivery typecheck must keep current-status guard against continue_processing.');
}

for (const requiredToken of [
  'delivery-contract.ts',
  'delivery-mock.ts',
  'delivery-api-client.ts',
  'delivery-mapper.ts',
  'delivery-actions.ts',
  'delivery-policy.ts',
  'interview-contract.ts',
  'interview-mock.ts',
  'interview-api-client.ts',
  'interview-mapper.ts',
  'interview-actions.ts',
  'interview-policy.ts',
  '迁移顺序',
  '禁止项',
]) {
  if (!splitSpec.includes(requiredToken)) {
    violations.push(`adapter split spec must include "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise resume adapter CR fix guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise resume adapter CR fix guard passed.');
