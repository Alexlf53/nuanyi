'use client';

import {
  AuditOutlined,
  CrownOutlined,
  DashboardOutlined,
  DownOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Button, Dropdown, Layout, Menu, Result, Space, Spin } from 'antd';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import type { MouseEvent as ReactMouseEvent, PropsWithChildren } from 'react';
import { AdminInlineLoadingState } from './platform-pages/shared/admin-loading-state';
import { clearAdminSession } from './platform-pages/shared/admin-api-client';
import { fetchAdminCurrentIdentity } from './platform-pages/shared/admin-auth-client';
import { AdminRbacVisibilityProvider, useAdminRbacVisibility } from './platform-pages/shared/admin-rbac-visibility';
import { AdminCurrentPasswordModal } from './admin-current-password-modal';

const { Content, Header, Sider } = Layout;

// 路由矩阵只保存菜单、页头标题和面包屑元信息；访问权限只由 RBAC API 读回权限码决定。
export const adminRouteMatrix = [
  {
    path: '/',
    key: 'dashboard',
    title: '平台工作台',
    breadcrumb: [{ title: '工作台' }],
    breadcrumbRule: 'single-level',
    menu: null,
  },
  {
    path: '/dashboard',
    key: 'dashboard',
    title: '平台工作台',
    breadcrumb: [{ title: '工作台' }],
    breadcrumbRule: 'single-level',
    menu: { section: 'primary', label: '工作台', icon: <DashboardOutlined /> },
  },
  {
    path: '/audit',
    key: 'audit',
    title: '审核中心',
    breadcrumb: [{ title: '审核中心' }],
    breadcrumbRule: 'section-root',
    menu: null,
  },
  {
    path: '/audit/company-onboarding',
    key: 'company-onboarding-audit',
    title: '公司认证审核',
    breadcrumb: [{ title: '审核中心', path: '/audit' }, { title: '公司认证审核' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'audit', label: '公司认证审核' },
  },
  {
    path: '/audit/job-postings',
    key: 'job-posting-audit',
    title: '职位发布审核',
    breadcrumb: [{ title: '审核中心', path: '/audit' }, { title: '职位发布审核' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'audit', label: '职位发布审核' },
  },
  {
    path: '/audit/disability-certifications',
    key: 'disability-certification-audit',
    title: '残障认证审核',
    breadcrumb: [{ title: '审核中心', path: '/audit' }, { title: '残障认证审核' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'audit', label: '残障认证审核' },
  },
  {
    path: '/leads/company-onboarding',
    key: 'company-onboarding-leads',
    title: '公司入驻线索',
    breadcrumb: [{ title: '线索管理', path: '/leads' }, { title: '公司入驻线索' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'leads', label: '公司入驻线索' },
  },
  {
    path: '/leads/disability-registration',
    key: 'disability-registration-leads',
    title: '残障注册线索',
    breadcrumb: [{ title: '线索管理', path: '/leads' }, { title: '残障注册线索' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'leads', label: '残障注册线索' },
  },
  {
    path: '/leads',
    key: 'leads',
    title: '投递匹配线索',
    breadcrumb: [{ title: '线索管理', path: '/leads' }, { title: '投递匹配线索' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'leads', label: '投递匹配线索' },
  },
  {
    path: '/candidates',
    key: 'candidates',
    title: '对象管理',
    breadcrumb: [{ title: '对象管理' }],
    breadcrumbRule: 'single-level',
    menu: { section: 'primary', label: '对象管理', icon: <UserOutlined /> },
  },
  {
    path: '/members',
    key: 'members',
    title: '会员管理',
    breadcrumb: [{ title: '会员管理' }],
    breadcrumbRule: 'section-root',
    menu: null,
  },
  {
    path: '/members/company',
    key: 'member-company',
    title: '公司会员',
    breadcrumb: [{ title: '会员管理', path: '/members' }, { title: '公司会员' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'members', label: '公司会员' },
  },
  {
    path: '/members/disability',
    key: 'member-disability',
    title: '残障认证会员',
    breadcrumb: [{ title: '会员管理', path: '/members' }, { title: '残障认证会员' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'members', label: '残障认证会员' },
  },
  {
    path: '/settings/accounts',
    key: 'accounts',
    title: '账号管理',
    breadcrumb: [{ title: '系统设置', path: '/settings/roles' }, { title: '账号管理' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'settings', label: '账号管理' },
  },
  {
    path: '/settings/roles',
    key: 'roles',
    title: '角色管理',
    breadcrumb: [{ title: '系统设置', path: '/settings/roles' }, { title: '角色管理' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'settings', label: '角色管理' },
  },
  {
    path: '/settings/logs',
    key: 'logs',
    title: '操作日志',
    breadcrumb: [{ title: '系统设置', path: '/settings/roles' }, { title: '操作日志' }],
    breadcrumbRule: 'section-page',
    menu: { section: 'settings', label: '操作日志' },
  },
] as const;

type AdminRoute = (typeof adminRouteMatrix)[number];
type AdminRoutePath = AdminRoute['path'];

export type AdminBreadcrumbItem = {
  title: string;
  path?: AdminRoutePath;
};

export type AdminRouteMeta = Pick<AdminRoute, 'key' | 'breadcrumbRule'> & {
  title: string;
  breadcrumb: readonly AdminBreadcrumbItem[];
};

export const adminRouteMeta = adminRouteMatrix.reduce(
  (meta, { path, key, title, breadcrumb, breadcrumbRule }) => ({
    ...meta,
    [path]: { key, title, breadcrumb, breadcrumbRule },
  }),
  {} as Record<AdminRoutePath, AdminRouteMeta>,
);

export const adminMenuRouteItems = adminRouteMatrix.flatMap((route) =>
  route.menu
    ? [
        {
          key: route.key,
          path: route.path,
          label: route.menu.label,
          section: route.menu.section,
          icon: 'icon' in route.menu ? route.menu.icon : undefined,
        },
      ]
    : [],
);

type AdminMenuRoute = (typeof adminMenuRouteItems)[number];

type AdminMenuNavigationHandler = (event: ReactMouseEvent<HTMLAnchorElement>, route: AdminMenuRoute) => void;

export function buildVisibleAdminMenuItems(
  canAccessRoute: (routeKey: string) => boolean,
  onNavigate?: AdminMenuNavigationHandler,
) {
  const routesBySection = (section: 'primary' | 'audit' | 'leads' | 'members' | 'settings') =>
    adminMenuRouteItems.filter((route) => route.section === section && canAccessRoute(route.key));
  const toMenuItem = (route: (typeof adminMenuRouteItems)[number]) => ({
    key: route.key,
    icon: route.icon,
    label: <Link href={route.path} onClick={(event) => onNavigate?.(event, route)}>{route.label}</Link>,
  });
  const group = (
    key: string,
    label: string,
    icon: React.ReactNode,
    section: 'audit' | 'leads' | 'members' | 'settings',
  ) => {
    const children = routesBySection(section).map(toMenuItem);
    return children.length ? { key, icon, label, children } : null;
  };

  return [
    ...routesBySection('primary').map(toMenuItem),
    group('lead-management', '线索管理', <TeamOutlined />, 'leads'),
    group('audit', '审核中心', <AuditOutlined />, 'audit'),
    group('members', '会员管理', <CrownOutlined />, 'members'),
    group('settings', '系统设置', <SettingOutlined />, 'settings'),
  ].filter(Boolean);
}

export function getActiveRoute(pathname: string) {
  if (pathname.startsWith('/audit/company-onboarding/')) {
    return {
      ...adminRouteMeta['/audit/company-onboarding'],
      title: '公司认证审核详情',
      breadcrumb: [
        { title: '审核中心', path: '/audit' },
        { title: '公司认证审核', path: '/audit/company-onboarding' },
        { title: '审核详情' },
      ],
    } satisfies AdminRouteMeta;
  }

  return adminRouteMeta[pathname as keyof typeof adminRouteMeta] ?? adminRouteMeta['/'];
}

export function getRouteMenuOpenKeys(route: AdminRouteMeta) {
  if (
    route.key === 'company-onboarding-audit' ||
    route.key === 'job-posting-audit' ||
    route.key === 'disability-certification-audit'
  ) {
    return ['audit'];
  }

  if (
    route.key === 'company-onboarding-leads' ||
    route.key === 'disability-registration-leads' ||
    route.key === 'leads'
  ) {
    return ['lead-management'];
  }

  if (route.key === 'member-company' || route.key === 'member-disability') {
    return ['members'];
  }

  return route.key === 'roles' || route.key === 'logs' || route.key === 'accounts'
    ? ['settings']
    : [];
}

export function reconcileMenuOpenKeys(currentOpenKeys: string[], requestedOpenKeys: string[]) {
  const newlyOpenedKey = requestedOpenKeys.find((key) => !currentOpenKeys.includes(key));

  if (newlyOpenedKey) {
    return [newlyOpenedKey];
  }

  return requestedOpenKeys.length ? [requestedOpenKeys[0]] : [];
}

function buildBreadcrumbItems(route: AdminRouteMeta) {
  return route.breadcrumb.map((item, index) => {
    const isCurrent = index === route.breadcrumb.length - 1;
    const title = item.path && !isCurrent
      ? <Link href={item.path}>{item.title}</Link>
      : <span aria-current={isCurrent ? 'page' : undefined}>{item.title}</span>;

    return { title };
  });
}

export function AdminShell({ children }: PropsWithChildren) {
  return (
    <AdminRbacVisibilityProvider>
      <AdminShellContent>{children}</AdminShellContent>
    </AdminRbacVisibilityProvider>
  );
}

function AdminShellContent({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const visibility = useAdminRbacVisibility();
  const activeRoute = getActiveRoute(pathname);
  const canAccessActiveRoute = visibility.canAccessRoute(activeRoute.key);
  const [pendingRouteKey, setPendingRouteKey] = useState<string | null>(null);
  const [isRouteTransitionPending, startRouteTransition] = useTransition();
  const [menuOpenKeys, setMenuOpenKeys] = useState(() => getRouteMenuOpenKeys(activeRoute));
  const [accountName, setAccountName] = useState<string>();
  const [isAccountLoading, setIsAccountLoading] = useState(true);
  const [isCurrentPasswordOpen, setIsCurrentPasswordOpen] = useState(false);
  const visibleMenuRoutes = useMemo(
    () => visibility.status === 'ready'
      ? adminMenuRouteItems.filter((route) => visibility.canAccessRoute(route.key))
      : [],
    [visibility],
  );
  const handleMenuNavigation = useCallback<AdminMenuNavigationHandler>((event, route) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      route.key === activeRoute.key
    ) {
      return;
    }

    event.preventDefault();
    setPendingRouteKey(route.key);
    startRouteTransition(() => router.push(route.path));
  }, [activeRoute.key, router]);
  const menuItems = buildVisibleAdminMenuItems(
    visibility.status === 'loading' ? () => true : visibility.canAccessRoute,
    handleMenuNavigation,
  );
  const pendingRoute = pendingRouteKey
    ? adminMenuRouteItems.find((route) => route.key === pendingRouteKey) ?? null
    : null;
  const isContentNavigationPending = pendingRoute !== null && pendingRoute.key !== activeRoute.key;
  const handleMenuOpenChange = useCallback((keys: string[]) => {
    setMenuOpenKeys((currentKeys) => reconcileMenuOpenKeys(currentKeys, keys));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setPendingRouteKey(null), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    setMenuOpenKeys(getRouteMenuOpenKeys(activeRoute));
  }, [activeRoute.key]);

  useEffect(() => {
    if (pendingRouteKey && !isRouteTransitionPending && pendingRouteKey !== activeRoute.key) {
      const timer = window.setTimeout(() => setPendingRouteKey(null), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [activeRoute.key, isRouteTransitionPending, pendingRouteKey]);

  useEffect(() => {
    visibleMenuRoutes.forEach((route) => router.prefetch(route.path));
  }, [router, visibleMenuRoutes]);

  useEffect(() => {
    let isActive = true;

    void fetchAdminCurrentIdentity()
      .then((identity) => {
        if (isActive) {
          setAccountName(identity.accountName);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (isActive) {
          setIsAccountLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <Layout className="admin-shell">
      <AdminCurrentPasswordModal open={isCurrentPasswordOpen} onClose={() => setIsCurrentPasswordOpen(false)} />
      <Sider width={248} theme="dark" className="admin-sider">
        <div className="admin-brand">
          <span className="admin-brand-title">暖益管理平台</span>
        </div>
        {visibility.status !== 'no-session' ? (
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[pendingRouteKey ?? activeRoute.key]}
            openKeys={menuOpenKeys}
            onOpenChange={handleMenuOpenChange}
            items={menuItems}
          />
        ) : null}
      </Sider>
      <Layout>
        <Header className="admin-header">
          <Breadcrumb aria-label="平台端面包屑" items={buildBreadcrumbItems(activeRoute)} />
          <Space size={12} wrap>
            {isAccountLoading ? <Spin size="small" /> : null}
            {accountName ? (
              <Dropdown
                trigger={['click']}
                menu={{
                  items: [
                    {
                      key: 'change-password',
                      icon: <SettingOutlined />,
                      label: '修改密码',
                      onClick: () => setIsCurrentPasswordOpen(true),
                    },
                    {
                      key: 'logout',
                      icon: <LogoutOutlined />,
                      label: '退出登录',
                      danger: true,
                      onClick: () => {
                        clearAdminSession();
                        router.replace('/login');
                      },
                    },
                  ],
                }}
              >
                <Button type="text" className="admin-header-account" icon={<UserOutlined />}>
                  {accountName}<DownOutlined />
                </Button>
              </Dropdown>
            ) : null}
          </Space>
        </Header>
        <Content className="admin-content">
          {visibility.status === 'ready' && canAccessActiveRoute && isContentNavigationPending ? (
            <AdminInlineLoadingState
              title={`正在打开${pendingRoute.label}`}
              description="页面正在切换，请稍候。"
            />
          ) : null}
          {visibility.status !== 'no-session' &&
          (visibility.status === 'loading' || (canAccessActiveRoute && !isContentNavigationPending))
            ? children
            : null}
          {visibility.status === 'ready' && !canAccessActiveRoute ? (
            <Result status="403" title="当前角色无权访问此页面" />
          ) : null}
          {visibility.status !== 'loading' && visibility.status !== 'ready' ? (
            <Result status="warning" title="无法确认平台访问权限" subTitle={visibility.message} />
          ) : null}
        </Content>
      </Layout>
    </Layout>
  );
}
