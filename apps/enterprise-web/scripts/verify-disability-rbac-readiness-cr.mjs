import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  packageJson: 'package.json',
  enterpriseProtection: 'src/features/enterprise-shell/enterprise-protection.ts',
  protectedPage: 'src/features/enterprise-shell/protected-page.tsx',
  enterpriseShell: 'src/features/enterprise-shell/enterprise-shell.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyAdapter: 'src/features/enterprise-pages/company/company-onboarding-adapter.ts',
  companyApiAdapter: 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts',
  companyAuditFlags: 'src/features/enterprise-pages/company/company-onboarding-audit-flags.ts',
  companyConstants: 'src/features/enterprise-pages/company/company-onboarding-constants.ts',
  companyModel: 'src/features/enterprise-pages/company/company-onboarding-model.ts',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobPublishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  jobAuth: 'src/features/enterprise-pages/jobs/job-management-auth.ts',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryActions: 'src/features/enterprise-pages/applications/delivery-actions.ts',
  deliveryMapper: 'src/features/enterprise-pages/applications/delivery-mapper.ts',
  deliveryMock: 'src/features/enterprise-pages/applications/delivery-mock.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  interviewActionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  interviewActions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

function collectQuotedCopy(content) {
  return [...content.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*[\u4e00-\u9fff][\s\S]*?)\1/g)]
    .map((match) => match[2]);
}

for (const requiredToken of [
  'verify-disability-rbac-readiness-cr.mjs',
  'verify-certification-readiness-gate.mjs',
]) {
  if (!source.packageJson.includes(requiredToken)) {
    violations.push(`package.json lint script must include "${requiredToken}".`);
  }
}

if (!source.enterpriseProtection.includes('hasEnterprisePermission(session, requiredPermission)')) {
  violations.push('enterprise-protection.ts must keep route access delegated to shared-kernel permissions.');
}

for (const requiredToken of [
  'getCurrentCompanyOnboarding',
  'createCompanyOnboardingSessionContext',
  'canManageEnterpriseJobsFromOnboardingState',
  'enterpriseJobCertificationRequiredMessage',
]) {
  if (!source.jobAuth.includes(requiredToken)) {
    violations.push(`job-management-auth.ts must keep certification gate derived from onboarding adapter token "${requiredToken}".`);
  }
}

if (source.jobAuth.includes('session.company.authStatus === CompanyAuthStatus.Approved')) {
  violations.push('job-management-auth.ts must not use the development session authStatus as the job publish gate.');
}

if (!source.jobsBoard.includes('messageApi.warning(enterpriseJobCertificationRequiredMessage)')) {
  violations.push('jobs-management-board.tsx must keep publish entry certification block copy "请先完成企业认证".');
}

if (!source.jobPublishPage.includes('title={enterpriseJobCertificationRequiredMessage}')) {
  violations.push('job-publish-page.tsx must keep direct-page certification block copy "请先完成企业认证".');
}

for (const [name, content] of [
  ['company-profile-board.tsx', source.companyBoard],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
]) {
  if (content.includes('fetch(') || content.includes('XMLHttpRequest')) {
    violations.push(`${name} must not directly fetch; use adapter/facade boundaries.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['company-profile-board.tsx', source.companyBoard],
]) {
  for (const forbiddenPattern of [
    /session\.account\.role\s*[!=]=/,
    /session\.role\s*[!=]=/,
    /user\.role\s*[!=]=/,
    /session\.permissions\.includes\(/,
    /permissionCode\s*[!=]=/,
    /EnterprisePermissionCode\.[A-Za-z]+/,
    /role\s*===\s*['"`](hr|admin|管理员|HR)['"`]/i,
    /role\s*!==\s*['"`](hr|admin|管理员|HR)['"`]/i,
  ]) {
    if (forbiddenPattern.test(content)) {
      violations.push(`${name} must not hardcode role checks; use shared permission/certification helpers.`);
    }
  }
}

for (const [name, content] of [
  ['protected-page.tsx', source.protectedPage],
  ['enterprise-shell.tsx', source.enterpriseShell],
  ['company-profile-board.tsx', source.companyBoard],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['delivery-actions.ts', source.deliveryActions],
  ['delivery-mapper.ts', source.deliveryMapper],
  ['delivery-mock.ts', source.deliveryMock],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['interview-actions.ts', source.interviewActions],
]) {
  const userFacingCopies = collectQuotedCopy(content);
  for (const token of ['API', '接口', 'DTO', 'mock', 'fallback', 'env', '字段缺口']) {
    if (userFacingCopies.some((copy) => copy.includes(token))) {
      violations.push(`${name} must not expose engineering token "${token}" in user-facing copy.`);
    }
  }
}

for (const [name, content] of [
  ['enterprise-protection.ts', source.enterpriseProtection],
  ['company-onboarding-adapter.ts', source.companyAdapter],
  ['company-onboarding-api-adapter.ts', source.companyApiAdapter],
  ['company-onboarding-audit-flags.ts', source.companyAuditFlags],
  ['company-onboarding-constants.ts', source.companyConstants],
  ['company-onboarding-model.ts', source.companyModel],
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['delivery-actions.ts', source.deliveryActions],
  ['interview-actions.ts', source.interviewActions],
]) {
  if (/\/\/.*[\u4e00-\u9fff]|\/\*[\s\S]*?[\u4e00-\u9fff][\s\S]*?\*\//.test(content)) {
    violations.push(`${name} must not keep Chinese implementation comments in certification/RBAC/action boundaries.`);
  }
}

for (const requiredToken of [
  'canRunJobAction(row, \'edit\')',
  'canRunJobAction(row, \'submit_for_review\')',
  'canRunJobAction(row, \'publish\')',
  'canRunJobAction(row, \'unpublish\')',
  'canRunJobAction(row, \'delete\')',
  'getDisabledActionTip(row, \'submit_for_review\')',
]) {
  if (!source.jobsConfig.includes(requiredToken)) {
    violations.push(`jobs-management-board.config.tsx must keep job action permission placeholder helper token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'ApplicationActionRow',
  'buildApplicationActionRowItems',
  'delivery.availableActions',
  'danger: true',
  'prepareEnterpriseDeliveryAction',
]) {
  if (
    !source.applicationActionRow.includes(requiredToken)
    && !source.applicationsConfig.includes(requiredToken)
    && !source.applicationsBoard.includes(requiredToken)
  ) {
    violations.push(`applications action RBAC placeholder boundary must keep token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'InterviewActionRow',
  'getInterviewActionDescriptors(row.status)',
  'getInterviewActionExecutionReadiness',
  'actionDescriptor.disabledReason',
  'executeEnterpriseInterviewAction',
]) {
  if (
    !source.interviewActionRow.includes(requiredToken)
    && !source.interviewsConfig.includes(requiredToken)
    && !source.interviewActions.includes(requiredToken)
    && !source.interviewsBoard.includes(requiredToken)
  ) {
    violations.push(`interviews action RBAC placeholder boundary must keep token "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['delivery-actions.ts', source.deliveryActions],
  ['interview-actions.ts', source.interviewActions],
]) {
  if (!content.includes('actionExecuted: false')) {
    violations.push(`${name} must keep no-pseudo-success feedback while write actions are not enabled.`);
  }
  if (content.includes('waitForMockLatency') && !content.includes('actionExecuted: false')) {
    violations.push(`${name} must not turn mock latency branches into successful writes.`);
  }
}

if (!source.deliveryActions.includes('功能准备中，请稍后再试')) {
  violations.push('delivery-actions.ts must keep productized action readiness copy.');
}

if (violations.length > 0) {
  console.error('Enterprise disability RBAC readiness CR guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise disability RBAC readiness CR guard passed.');
