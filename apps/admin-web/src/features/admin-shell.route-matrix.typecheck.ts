import { adminMenuRouteItems, adminRouteMeta } from './admin-shell';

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
