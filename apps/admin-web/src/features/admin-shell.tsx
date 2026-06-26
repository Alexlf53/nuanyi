'use client';

import {
  AuditOutlined,
  BellOutlined,
  DashboardOutlined,
  LogoutOutlined,
  SettingOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Badge, Breadcrumb, Button, Layout, Menu, Space, Tag, Typography } from 'antd';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { PropsWithChildren } from 'react';

const { Content, Header, Sider } = Layout;
const { Text } = Typography;

// 平台端 P0 路由矩阵是菜单、页头标题和面包屑的统一来源，避免多处手写后发生漂移。
export const adminRouteMatrix = [
  {
    path: '/',
    key: 'dashboard',
    title: '平台工作台',
    breadcrumb: ['平台端', '工作台'],
    menu: null,
  },
  {
    path: '/dashboard',
    key: 'dashboard',
    title: '平台工作台',
    breadcrumb: ['平台端', '工作台'],
    menu: { section: 'primary', label: '工作台', icon: <DashboardOutlined /> },
  },
  {
    path: '/audit',
    key: 'audit',
    title: '审核中心',
    breadcrumb: ['平台端', '审核中心'],
    menu: { section: 'primary', label: '审核中心', icon: <AuditOutlined /> },
  },
  {
    path: '/leads',
    key: 'leads',
    title: '投递线索池',
    breadcrumb: ['平台端', '投递线索池'],
    menu: { section: 'primary', label: '投递线索池', icon: <TeamOutlined /> },
  },
  {
    path: '/risk',
    key: 'risk',
    title: '风控中心',
    breadcrumb: ['平台端', '风控中心'],
    menu: { section: 'primary', label: '风控中心', icon: <SafetyCertificateOutlined /> },
  },
  {
    path: '/settings/roles',
    key: 'roles',
    title: '角色权限',
    breadcrumb: ['平台端', '系统设置', '角色权限'],
    menu: { section: 'settings', label: '角色权限' },
  },
  {
    path: '/settings/logs',
    key: 'logs',
    title: '操作日志',
    breadcrumb: ['平台端', '系统设置', '操作日志'],
    menu: { section: 'settings', label: '操作日志' },
  },
  {
    path: '/settings/configs',
    key: 'configs',
    title: '系统配置',
    breadcrumb: ['平台端', '系统设置', '系统配置'],
    menu: { section: 'settings', label: '系统配置' },
  },
] as const;

type AdminRoute = (typeof adminRouteMatrix)[number];
type AdminRoutePath = AdminRoute['path'];

export type AdminRouteMeta = Pick<AdminRoute, 'key' | 'title' | 'breadcrumb'>;

export const adminRouteMeta = Object.fromEntries(
  adminRouteMatrix.map(({ path, key, title, breadcrumb }) => [path, { key, title, breadcrumb }]),
) as Record<AdminRoutePath, AdminRouteMeta>;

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

const primaryMenuItems = adminMenuRouteItems
  .filter((route) => route.section === 'primary')
  .map((route) => ({
    key: route.key,
    icon: route.icon,
    label: <Link href={route.path}>{route.label}</Link>,
  }));

const settingsMenuItems = adminMenuRouteItems
  .filter((route) => route.section === 'settings')
  .map((route) => ({
    key: route.key,
    label: <Link href={route.path}>{route.label}</Link>,
  }));

const menuItems = [
  ...primaryMenuItems,
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: '系统设置',
    children: settingsMenuItems,
  },
];

function getActiveRoute(pathname: string) {
  return adminRouteMeta[pathname as keyof typeof adminRouteMeta] ?? adminRouteMeta['/'];
}

function getOpenKeys(route: AdminRouteMeta) {
  // settings 子路由必须始终展开系统设置菜单，避免路由切换后侧栏状态和页面不一致。
  return route.key === 'roles' || route.key === 'logs' || route.key === 'configs'
    ? ['settings']
    : [];
}

function isSettingsRoute(route: AdminRouteMeta) {
  return route.key === 'roles' || route.key === 'logs' || route.key === 'configs';
}

export function AdminShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const activeRoute = getActiveRoute(pathname);
  const [manualOpenKeys, setManualOpenKeys] = useState<string[]>([]);
  const openKeys = isSettingsRoute(activeRoute) ? getOpenKeys(activeRoute) : manualOpenKeys;

  return (
    <Layout className="admin-shell">
      <Sider width={248} theme="dark" className="admin-sider">
        <div className="admin-brand">
          <Text strong className="admin-brand-title">
            暖益平台端
          </Text>
          <Text className="admin-brand-subtitle">审核 · 线索 · 风控 · 权限</Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeRoute.key]}
          openKeys={openKeys}
          onOpenChange={setManualOpenKeys}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header className="admin-header">
          <Space size={16} wrap>
            <Text strong>{activeRoute.title}</Text>
            <Breadcrumb items={activeRoute.breadcrumb.map((title) => ({ title }))} />
          </Space>
          <Space size={12} wrap>
            <Badge count={5} size="small">
              <Button aria-label="通知" icon={<BellOutlined />} />
            </Badge>
            <Tag color="blue">平台管理员</Tag>
            <Button icon={<LogoutOutlined />}>退出</Button>
          </Space>
        </Header>
        <Content className="admin-content">{children}</Content>
      </Layout>
    </Layout>
  );
}
