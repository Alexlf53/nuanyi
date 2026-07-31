import {
  adminMenuRouteItems,
  adminRouteMeta,
  getActiveRoute,
  getRouteMenuOpenKeys,
  reconcileMenuOpenKeys,
} from './admin-shell';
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
  '/settings/roles',
  '/settings/logs',
  '/settings/accounts',
] as const;

const requiredAdminMenuRoutes = [
  '/dashboard',
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads/company-onboarding',
  '/leads/disability-registration',
  '/leads',
  '/settings/roles',
  '/settings/logs',
  '/settings/accounts',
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
  '/settings/accounts',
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
  '/audit/disability-certifications': ['审核中心', '残障认证审核'],
  '/leads': ['线索管理', '投递匹配线索'],
  '/leads/company-onboarding': ['线索管理', '公司入驻线索'],
  '/leads/disability-registration': ['线索管理', '残障注册线索'],
  '/settings/roles': ['系统设置', '角色管理'],
  '/settings/logs': ['系统设置', '操作日志'],
  '/settings/accounts': ['系统设置', '账号管理'],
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
  '/leads',
].forEach((route) => {
  const parentBreadcrumb = adminRouteMeta[route as keyof typeof expectedBreadcrumbChains].breadcrumb[0];

  if (parentBreadcrumb.path !== '/leads') {
    throw new Error(`Lead breadcrumb parent must use the lead section entry route: ${route}`);
  }
});

const explicitSingleLevelRoutes = ['/dashboard'] as const;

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

if (adminRouteMeta['/audit/disability-certifications'].title !== '残障认证审核') {
  throw new Error('Disability certification breadcrumb/menu copy must use 残障认证审核.');
}

if (adminRouteMeta['/audit/job-postings'].title !== '职位发布审核') {
  throw new Error('Job audit breadcrumb/menu copy must use 职位发布审核.');
}

if (adminRouteMeta['/leads'].title !== '投递匹配线索') {
  throw new Error('Resume matching leads route title must use 投递匹配线索.');
}

const leadMenuLabels = adminMenuRouteItems
  .filter((item) => item.section === 'leads')
  .map((item) => item.label);

if (leadMenuLabels.join('/') !== '公司入驻线索/残障注册线索/投递匹配线索') {
  throw new Error(`Lead management menu labels drifted: ${leadMenuLabels.join(' / ')}`);
}

const settingsMenuLabels = adminMenuRouteItems
  .filter((item) => item.section === 'settings')
  .map((item) => item.label);

if (settingsMenuLabels.join('/') !== '账号管理/角色管理/操作日志') {
  throw new Error(`Settings menu order drifted: ${settingsMenuLabels.join(' / ')}`);
}

const routeOpenKeyExpectations = [
  ['/audit/company-onboarding', 'audit'],
  ['/audit/job-postings', 'audit'],
  ['/audit/disability-certifications', 'audit'],
  ['/leads/company-onboarding', 'lead-management'],
  ['/leads/disability-registration', 'lead-management'],
  ['/leads', 'lead-management'],
  ['/members/company', 'members'],
  ['/settings/roles', 'settings'],
] as const;

routeOpenKeyExpectations.forEach(([path, expectedKey]) => {
  const resolvedKeys = getRouteMenuOpenKeys(getActiveRoute(path));

  if (resolvedKeys.join('/') !== expectedKey) {
    throw new Error(`Route open keys must match its active menu section: ${path}`);
  }
});

if (reconcileMenuOpenKeys(['audit'], ['audit', 'lead-management']).join('/') !== 'lead-management') {
  throw new Error('Opening lead management from an audit route must leave only lead management open.');
}

if (getRouteMenuOpenKeys(getActiveRoute('/leads/company-onboarding')).join('/') !== 'lead-management') {
  throw new Error('A lead child route must retain the manually opened lead management section after navigation.');
}

if (reconcileMenuOpenKeys(['lead-management'], ['lead-management', 'audit']).join('/') !== 'audit') {
  throw new Error('Opening audit from a lead route must leave only audit open.');
}

if (getRouteMenuOpenKeys(getActiveRoute('/audit/disability-certifications')).join('/') !== 'audit') {
  throw new Error('A disability audit route must retain the manually opened audit section after navigation.');
}

if (reconcileMenuOpenKeys(['audit'], []).length !== 0) {
  throw new Error('Clicking the expanded section must allow it to close.');
}

if (reconcileMenuOpenKeys([], ['settings']).join('/') !== 'settings') {
  throw new Error('A single-level route must allow a user to open a menu section.');
}
