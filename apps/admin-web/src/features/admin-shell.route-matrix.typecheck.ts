import { adminMenuRouteItems, adminRouteMeta } from './admin-shell';
import type { AdminBreadcrumbItem } from './admin-shell';

const requiredAdminRoutes = [
  '/dashboard',
  '/audit',
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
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
  '/leads',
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
  '/settings/logs',
  '/settings/configs',
] as const;

clickableParentBreadcrumbRoutes.forEach((route) => {
  const parentBreadcrumb = adminRouteMeta[route].breadcrumb[0];

  if (!parentBreadcrumb?.path || parentBreadcrumb.path === route) {
    throw new Error(`Admin breadcrumb parent must be navigable for ${route}`);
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
