import { adminMenuRouteItems, adminRouteMeta } from './admin-shell';
import type { AdminBreadcrumbItem } from './admin-shell';

const requiredAdminRoutes = [
  '/dashboard',
  '/audit',
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/leads/interviews',
  '/interviews',
  '/risk',
  '/settings/roles',
  '/settings/logs',
  '/settings/configs',
] as const;

const requiredAdminMenuRoutes = [
  '/dashboard',
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/leads',
  '/leads/interviews',
  '/risk',
  '/settings/roles',
  '/settings/logs',
  '/settings/configs',
] as const;

type RequiredAdminRoute = (typeof requiredAdminRoutes)[number];
type RequiredAdminMenuRoute = (typeof requiredAdminMenuRoutes)[number];
type AvailableAdminRoute = keyof typeof adminRouteMeta;
type MissingAdminRoute = Exclude<RequiredAdminRoute, AvailableAdminRoute>;
type AdminMenuRoute = (typeof adminMenuRouteItems)[number]['path'];
type MissingMenuRoute = Exclude<RequiredAdminMenuRoute, AdminMenuRoute>;

const allRequiredRoutesCovered: MissingAdminRoute extends never ? true : never = true;
const allRequiredMenuRoutesCovered: MissingMenuRoute extends never ? true : never = true;

requiredAdminRoutes.forEach((route) => {
  const meta = adminRouteMeta[route];

  if (!meta.key || !meta.title || !meta.breadcrumb[0]) {
    throw new Error(`Admin route meta is incomplete: ${route}`);
  }

  if (!meta.breadcrumbRule) {
    throw new Error(`Admin route meta must declare breadcrumb rule: ${route}`);
  }

  meta.breadcrumb.forEach((item: AdminBreadcrumbItem) => {
    if (!item.title.trim()) {
      throw new Error(`Admin breadcrumb title is empty: ${route}`);
    }
  });
});

requiredAdminMenuRoutes.forEach((route) => {
  const meta = adminRouteMeta[route];
  const menuItem = adminMenuRouteItems.find((item) => item.path === route);

  if (!menuItem || menuItem.key !== meta.key) {
    throw new Error(`Admin menu route is inconsistent with route meta: ${route}`);
  }
});

void allRequiredRoutesCovered;
void allRequiredMenuRoutesCovered;

const clickableParentBreadcrumbRoutes = [
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/settings/logs',
  '/settings/configs',
] as const;

clickableParentBreadcrumbRoutes.forEach((route) => {
  const parentBreadcrumb = adminRouteMeta[route].breadcrumb[0];

  if (!parentBreadcrumb?.path || parentBreadcrumb.path === route) {
    throw new Error(`Admin breadcrumb parent must be navigable for ${route}`);
  }
});

const expectedBreadcrumbChains = {
  '/audit/company-onboarding': ['审核中心', '公司入驻审核'],
  '/audit/job-postings': ['审核中心', '职位发布审核'],
  '/audit/disability-certifications': ['审核中心', '残疾证审核'],
  '/leads': ['线索管理', '简历匹配线索'],
  '/leads/company-onboarding': ['线索管理', '公司入驻线索'],
  '/leads/disability-registration': ['线索管理', '残障注册线索'],
  '/leads/interviews': ['线索管理', '面试记录池'],
  '/settings/roles': ['系统设置', '角色权限'],
  '/settings/logs': ['系统设置', '操作日志'],
  '/settings/configs': ['系统设置', '系统配置'],
} as const;

Object.entries(expectedBreadcrumbChains).forEach(([route, expectedChain]) => {
  const meta = adminRouteMeta[route as keyof typeof expectedBreadcrumbChains];
  const actualChain = meta.breadcrumb.map((item) => item.title);

  if (meta.breadcrumbRule !== 'section-page') {
    throw new Error(`Admin route must declare section-page breadcrumb rule: ${route}`);
  }

  if (actualChain.join('/') !== expectedChain.join('/')) {
    throw new Error(`Admin route breadcrumb chain is incomplete for ${route}: ${actualChain.join(' / ')}`);
  }

  if (actualChain.length < 2) {
    throw new Error(`Admin route must not collapse section/page breadcrumb into one segment: ${route}`);
  }
});

[
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/leads/interviews',
  '/leads',
].forEach((route) => {
  const parentBreadcrumb = adminRouteMeta[route as keyof typeof expectedBreadcrumbChains].breadcrumb[0];

  if (parentBreadcrumb.path !== '/leads') {
    throw new Error(`Lead breadcrumb parent must use the lead section entry route: ${route}`);
  }
});

const explicitSingleLevelRoutes = ['/dashboard', '/risk'] as const;

explicitSingleLevelRoutes.forEach((route) => {
  const meta = adminRouteMeta[route];

  if (meta.breadcrumbRule !== 'single-level' || meta.breadcrumb.length !== 1) {
    throw new Error(`Admin single-level route must explicitly keep one breadcrumb segment: ${route}`);
  }
});

requiredAdminMenuRoutes.forEach((route) => {
  const meta = adminRouteMeta[route];
  const currentBreadcrumb = meta.breadcrumb[meta.breadcrumb.length - 1];

  if (currentBreadcrumb.path) {
    throw new Error(`Admin current breadcrumb item must not be clickable: ${route}`);
  }

  if (currentBreadcrumb.title !== meta.title && route !== '/dashboard') {
    throw new Error(`Admin current breadcrumb must match route title: ${route}`);
  }
});

if (adminRouteMeta['/audit/disability-certifications'].title !== '残疾证审核') {
  throw new Error('Disability certification breadcrumb/menu copy must use 残疾证审核.');
}

if (adminRouteMeta['/audit/job-postings'].title !== '职位发布审核') {
  throw new Error('Job audit breadcrumb/menu copy must use 职位发布审核.');
}

if (adminRouteMeta['/leads'].title !== '简历匹配线索') {
  throw new Error('Resume matching leads route title must use 简历匹配线索.');
}

const leadMenuLabels = adminMenuRouteItems
  .filter((item) => item.section === 'leads')
  .map((item) => item.label);

if (leadMenuLabels.join('/') !== '公司入驻线索/残障注册线索/面试记录池/简历匹配线索') {
  throw new Error(`Lead management menu labels drifted: ${leadMenuLabels.join(' / ')}`);
}
