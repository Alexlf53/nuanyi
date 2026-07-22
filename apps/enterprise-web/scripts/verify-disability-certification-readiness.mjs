import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  globals: 'src/app/globals.css',
  filterLayout: 'src/features/enterprise-pages/filters/enterprise-filter-layout.ts',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  searchCard: 'src/features/enterprise-pages/filters/enterprise-search-card.tsx',
  deliveryContract: 'src/features/enterprise-pages/applications/delivery-contract.ts',
  deliveryMapper: 'src/features/enterprise-pages/applications/delivery-mapper.ts',
  deliveryMock: 'src/features/enterprise-pages/applications/delivery-mock.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'disabilityInfo: string;',
  'certificationStatus: string;',
  'contactVisibilityNote: string;',
]) {
  if (!source.deliveryContract.includes(requiredToken)) {
    violations.push(`delivery-contract.ts must keep enterprise-visible disability contract "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'type DeliveryApiDetailDto = EnterpriseApplicationDetailDto & {',
  'const disabilityInfo = snapshot?.disabilityInfo;',
  'disabilityInfo?.disabilityType',
  'disabilityInfo?.disabilityLevel',
  'disabilityInfo?.disabilityAuthStatus',
  "disabilityInfo: [disabilityInfo?.disabilityType, disabilityInfo?.disabilityLevel].filter(Boolean).join(' / ') || '未填写'",
  "certificationStatus: disabilityInfo?.disabilityAuthStatus ?? '未填写'",
  '敏感证件信息不进入企业端展示模型',
]) {
  if (!source.deliveryMapper.includes(requiredToken)) {
    violations.push(`delivery-mapper.ts must keep enterprise-visible disability mapping "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '残疾证审核通过',
  '听力残疾 / 四级',
  '肢体残疾 / 三级',
  '不展示敏感证件信息',
]) {
  if (!source.deliveryMock.includes(requiredToken)) {
    violations.push(`delivery-mock.ts must keep safe disability mock copy "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '<Descriptions.Item label="认证状态">{detailDelivery.certificationStatus}</Descriptions.Item>',
  '<Descriptions.Item label="残疾信息">{detailDelivery.disabilityInfo}</Descriptions.Item>',
  '<Descriptions.Item label="联系方式">{detailDelivery.contactVisibilityNote}</Descriptions.Item>',
]) {
  if (!source.applicationsConfig.includes(requiredToken)) {
    violations.push(`applications-management-board.config.tsx must render only enterprise-visible disability/contact field "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'idCard',
  'identityCard',
  '身份证号',
  'disabilityCertificateNo',
  'certificateNo',
  '残疾证号',
  'objectKey',
  'object_key',
  'signedUrl',
  'signed_url',
  'bucket',
  'storageRef',
  'storage_ref',
  'storageKey',
  'storage_key',
  'materialUrl',
  'material_url',
  'certificateUrl',
  'certificate_url',
  'attachmentUrl',
  'attachment_url',
  'fileUrl',
  'file_url',
  'secret',
  'accessKey',
  'privateUrl',
  'internalLog',
  'auditLog',
  'rawAudit',
]) {
  for (const [name, content] of [
    ['delivery-contract.ts', source.deliveryContract],
    ['delivery-mapper.ts', source.deliveryMapper],
    ['delivery-mock.ts', source.deliveryMock],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['interviews-management-board.config.tsx', source.interviewsConfig],
    ['jobs-management-board.config.tsx', source.jobsConfig],
    ['company-profile-board.tsx', source.companyBoard],
    ['accounts-management-board.tsx', source.accountsBoard],
    ['roles-management-board.tsx', source.rolesBoard],
  ]) {
    if (content.includes(forbiddenToken)) {
      const allowedDisclosure =
        (forbiddenToken === '身份证号' || forbiddenToken === '残疾证号')
        && (name === 'delivery-mapper.ts' || name === 'delivery-mock.ts')
        && (
          content.includes('不展示身份证号、残疾证号')
          || content.includes('身份证号、残疾证号不进入企业端 view model')
          || content.includes('不展示敏感证件信息')
          || content.includes('敏感证件信息不进入企业端展示模型')
        );
      if (!allowedDisclosure) {
        violations.push(`${name} must not expose sensitive disability/certificate token "${forbiddenToken}".`);
      }
    }
  }
}

for (const requiredToken of [
  "export const ENTERPRISE_FILTER_FORM_CLASS_NAME = 'enterprise-filter-form'",
  "export const ENTERPRISE_FILTER_GRID_CLASS_NAME = 'enterprise-filter-grid'",
  "export const ENTERPRISE_FILTER_ITEM_CLASS_NAME = 'enterprise-filter-item'",
  "export const ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME = 'enterprise-filter-item-wide'",
  "export const ENTERPRISE_FILTER_ACTIONS_CLASS_NAME = 'enterprise-filter-actions'",
]) {
  if (!source.filterLayout.includes(requiredToken)) {
    violations.push(`enterprise-filter-layout.ts must keep shared filter token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'grid-template-columns: repeat(3, minmax(0, 1fr));',
  'grid-template-columns: repeat(2, minmax(0, 1fr));',
  'grid-template-columns: 1fr;',
  '.enterprise-filter-item-wide {\n  min-width: 0;\n  grid-column: span 1;\n}',
  '.enterprise-filter-actions {\n  min-width: 0;\n  grid-column: -2 / -1;\n  align-self: end;\n}',
  'justify-content: flex-end;',
  'justify-content: flex-start;',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must keep final responsive filter layout "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['accounts-management-board.tsx', source.accountsBoard],
]) {
  if (!content.includes('EnterpriseSearchCard')) {
    violations.push(`${name} must keep EnterpriseSearchCard adoption for responsive filters.`);
  }

  for (const requiredToken of [
    'ENTERPRISE_FILTER_ITEM_CLASS_NAME',
    'ENTERPRISE_FILTER_ACTIONS_CLASS_NAME',
  ]) {
    if (!content.includes(requiredToken)) {
      violations.push(`${name} must keep shared filter token "${requiredToken}".`);
    }
  }

  if (content.includes('gridTemplateColumns') || content.includes('style={{ width: 320') || content.includes('style={{ width: 360')) {
    violations.push(`${name} must not reintroduce page-local fixed filter widths.`);
  }
}

for (const requiredToken of [
  'EnterpriseSearchCard<RoleFilterValues>',
  'name="keyword" label="角色关键词"',
  'useEnterpriseListRequestSequence',
  'onChange: (page) => void loadRoles({ ...submittedQueryRef.current, page })',
]) {
  if (!source.rolesBoard.includes(requiredToken)) {
    violations.push(`roles-management-board.tsx must keep server-backed role query token "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'placeholder="全部状态"',
  "title: '状态'",
  'roleStatusColorMap',
  ' 个账号',
]) {
  if (source.rolesBoard.includes(forbiddenToken)) {
    violations.push(`roles-management-board.tsx must not render unsupported role list token "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  'ENTERPRISE_FILTER_FORM_CLASS_NAME',
  'ENTERPRISE_FILTER_GRID_CLASS_NAME',
]) {
  if (!source.searchCard.includes(requiredToken)) {
    violations.push(`enterprise-search-card.tsx must keep shared filter shell token "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise disability certification readiness guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise disability certification readiness guard passed.');
