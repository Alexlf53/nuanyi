import { adminMenuRouteItems, adminRouteMeta, getActiveRoute } from './admin-shell';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const adminSrcRoot = join(process.cwd(), 'src');
const adminShellSource = readFileSync(join(adminSrcRoot, 'features/admin-shell.tsx'), 'utf8');

const primaryPageFiles = [
  'features/platform-pages/dashboard/dashboard-page.tsx',
  'features/platform-pages/audit/audit-page.tsx',
  'features/platform-pages/audit/job-audit-page.tsx',
  'features/platform-pages/audit/disability-certification-audit-page.tsx',
  'features/platform-pages/leads/leads-page.tsx',
  'features/platform-pages/risk/risk-page.tsx',
  'features/platform-pages/settings/roles-page.tsx',
  'features/platform-pages/settings/logs-page.tsx',
  'features/platform-pages/settings/configs-page.tsx',
] as const;

const forbiddenPageTitleTokens = [
  '<PageHeaderBlock',
  '<Title level={1}',
  '<Title level={2}',
  'title="平台工作台"',
  'title="投递线索池"',
  'title="公司入驻审核"',
  'title="职位发布审核"',
  'title="残疾证审核"',
  'title="风控中心"',
  'title="角色权限"',
  'title="操作日志"',
  'title="系统配置"',
] as const;

if (adminShellSource.includes('<Text strong>{activeRoute.title}</Text>')) {
  throw new Error('Admin shell must not render a duplicate page title before breadcrumbs.');
}

if (!adminShellSource.includes('<Breadcrumb aria-label="平台端面包屑"')) {
  throw new Error('Admin shell breadcrumb must provide a stable accessible label.');
}

if (!adminShellSource.includes('<Link href={item.path}>{item.title}</Link>')) {
  throw new Error('Admin breadcrumb parent items must use navigable Link entries.');
}

if (!adminShellSource.includes("aria-current={isCurrent ? 'page' : undefined}")) {
  throw new Error('Admin breadcrumb current item must expose aria-current page semantics.');
}

primaryPageFiles.forEach((pageFile) => {
  const source = readFileSync(join(adminSrcRoot, pageFile), 'utf8');

  forbiddenPageTitleTokens.forEach((token) => {
    if (source.includes(token)) {
      throw new Error(`Admin primary page must not render duplicate page title token "${token}": ${pageFile}`);
    }
  });
});

adminMenuRouteItems.forEach((menuItem) => {
  const meta = adminRouteMeta[menuItem.path];
  const currentBreadcrumb = meta.breadcrumb[meta.breadcrumb.length - 1];

  if (currentBreadcrumb.title !== meta.title && menuItem.path !== '/dashboard') {
    throw new Error(`Admin breadcrumb copy must come from route meta for ${menuItem.path}`);
  }

  if (menuItem.path !== '/dashboard' && menuItem.label !== meta.title) {
    throw new Error(`Admin menu copy must stay aligned with route title for ${menuItem.path}`);
  }
});

const requiredFullBreadcrumbChains = {
  '/audit/job-postings': ['审核中心', '职位发布审核'],
  '/audit/disability-certifications': ['审核中心', '残疾证审核'],
  '/audit/company-onboarding': ['审核中心', '公司入驻审核'],
  '/leads/company-onboarding': ['线索管理', '公司入驻线索'],
  '/leads/disability-registration': ['线索管理', '残障注册线索'],
  '/leads/interviews': ['线索管理', '面试记录池'],
  '/leads': ['线索管理', '简历匹配线索'],
  '/settings/roles': ['系统设置', '角色权限'],
  '/settings/logs': ['系统设置', '操作日志'],
  '/settings/configs': ['系统设置', '系统配置'],
} as const;

Object.entries(requiredFullBreadcrumbChains).forEach(([route, expectedChain]) => {
  const meta = adminRouteMeta[route as keyof typeof requiredFullBreadcrumbChains];
  const actualChain = meta.breadcrumb.map((item) => item.title);

  if (meta.breadcrumbRule !== 'section-page') {
    throw new Error(`Admin breadcrumb must declare full section/page rule for ${route}.`);
  }

  if (actualChain.join('/') !== expectedChain.join('/')) {
    throw new Error(`Admin breadcrumb must keep full navigation path for ${route}: ${actualChain.join(' / ')}`);
  }
});

const explicitSingleLevelRoutes = ['/dashboard', '/risk'] as const;

explicitSingleLevelRoutes.forEach((route) => {
  const meta = adminRouteMeta[route];

  if (meta.breadcrumbRule !== 'single-level' || meta.breadcrumb.length !== 1) {
    throw new Error(`Admin route without secondary navigation must explicitly declare single-level breadcrumb: ${route}`);
  }
});

const routesWithClickableParent = [
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/leads/interviews',
  '/leads',
  '/settings/logs',
  '/settings/configs',
] as const;

routesWithClickableParent.forEach((route) => {
  const parent = adminRouteMeta[route].breadcrumb[0];

  if (!parent.path) {
    throw new Error(`Admin breadcrumb parent must be clickable for ${route}`);
  }
});

[
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/leads/interviews',
  '/leads',
].forEach((route) => {
  const parent = adminRouteMeta[route as keyof typeof requiredFullBreadcrumbChains].breadcrumb[0];

  if (parent.path !== '/leads') {
    throw new Error(`Lead management breadcrumb parent must link back to the lead section entry: ${route}`);
  }
});

const companyOnboardingDetailRoute = getActiveRoute('/audit/company-onboarding/audit-company-1');
const companyOnboardingDetailChain = companyOnboardingDetailRoute.breadcrumb.map((item) => item.title);

if (companyOnboardingDetailChain.join('/') !== '审核中心/公司入驻审核/审核详情') {
  throw new Error(`Company onboarding detail breadcrumb must keep section/list/detail path: ${companyOnboardingDetailChain.join(' / ')}`);
}

if (companyOnboardingDetailRoute.breadcrumb[0]?.path !== '/audit') {
  throw new Error('Company onboarding detail breadcrumb first segment must link back to the audit section.');
}

if (companyOnboardingDetailRoute.breadcrumb[1]?.path !== '/audit/company-onboarding') {
  throw new Error('Company onboarding detail breadcrumb second segment must link back to the audit list.');
}
