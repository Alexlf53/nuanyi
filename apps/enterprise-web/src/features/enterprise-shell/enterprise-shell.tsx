'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  AuditOutlined,
  BankOutlined,
  CalendarOutlined,
  DashboardOutlined,
  FileSearchOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Breadcrumb,
  Button,
  Dropdown,
  Flex,
  Layout,
  Menu,
  Space,
  Typography,
} from 'antd';
import {
  type CompanyAuthStatus,
  EnterprisePermissionCode,
  type EnterpriseSession,
  getCompanyAuthStatusMeta,
} from '@nuanyi/shared-kernel';

import { getVisibleNavigationItems } from '../navigation/enterprise-navigation';
import { canManageEnterpriseRbac } from '../enterprise-session/enterprise-session';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

interface EnterpriseShellProps {
  session: EnterpriseSession;
  activeHref: string;
  pageTitle?: string;
  children: ReactNode;
}

interface EnterpriseVisibleLeafItem {
  href?: string;
  label: string;
  parentKey?: string;
  parentLabel?: string;
}

export function EnterpriseShell({ session, activeHref, pageTitle, children }: EnterpriseShellProps) {
  const visibleItems = getVisibleNavigationItems(session);
  const canManageRbac = canManageEnterpriseRbac(session);
  const flatVisibleItems: EnterpriseVisibleLeafItem[] = [];

  for (const item of visibleItems) {
    if (item.children?.length) {
      for (const child of item.children) {
        flatVisibleItems.push({
          href: child.href,
          label: child.label,
          parentKey: item.key ?? item.href ?? child.href,
          parentLabel: item.label,
        });
      }
      continue;
    }

    flatVisibleItems.push({
      href: item.href,
      label: item.label,
    });
  }
  const activeItem = flatVisibleItems.find((item) => item.href && (activeHref === item.href || activeHref.startsWith(`${item.href}/`)))
    ?? flatVisibleItems[0];
  const selectedKeys = activeItem?.href ? [activeItem.href] : [];
  const openKeys = activeItem?.parentKey ? [activeItem.parentKey] : [];
  const menuItems = visibleItems.map((item) => {
    if (item.children?.length) {
      return {
        key: item.key ?? item.label,
        icon: enterpriseMenuIconMap[item.children[0]?.href ?? ''] ?? <DashboardOutlined />,
        label: item.label,
        children: item.children.map((child) => ({
          key: child.href ?? child.label,
          label: child.href ? <Link href={child.href}>{child.label}</Link> : child.label,
        })),
      };
    }

    return {
      key: item.href ?? item.label,
      icon: enterpriseMenuIconMap[item.href ?? ''] ?? <DashboardOutlined />,
      label: item.href ? <Link href={item.href}>{item.label}</Link> : item.label,
    };
  });
  const breadcrumbItems = pageTitle
    ? [{ title: activeItem?.parentLabel ?? activeItem?.label ?? '工作台' }, { title: pageTitle }]
    : activeItem?.parentLabel
      ? [{ title: activeItem.parentLabel }, { title: activeItem.label }]
      : [{ title: activeItem?.label ?? '工作台' }];

  return (
    <Layout className="enterprise-shell">
      <Sider
        width={256}
        theme="dark"
        className="enterprise-desktop-sider"
        breakpoint="lg"
        collapsedWidth={0}
      >
        <div className="enterprise-logo">
          <BankOutlined className="enterprise-logo-mark" />
          <div>
            <p className="enterprise-logo-title">暖益企业端</p>
            <p className="enterprise-logo-subtitle">Enterprise Console</p>
          </div>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKeys}
          defaultOpenKeys={openKeys}
          items={menuItems}
          style={{ paddingBlock: 8 }}
        />

        <div className="enterprise-sider-footer">
          <Space orientation="vertical" size={0}>
            <Text strong className="enterprise-sider-user-name">
              {session.account.name}
            </Text>
            <Text className="enterprise-sider-user-role" style={{ fontSize: 12 }}>
              {canManageRbac ? '企业管理员权限' : '企业 HR 权限'}
            </Text>
          </Space>
        </div>
      </Sider>

      <Layout>
        <Header
          className="enterprise-header"
          style={{
            height: 'auto',
            minHeight: 56,
            padding: '0 24px',
            background: '#ffffff',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Flex align="center" justify="space-between" gap={16} wrap>
            <Space size={16}>
              <Button type="text" icon={<MenuFoldOutlined />} aria-label="折叠菜单" />
              <Space orientation="vertical" size={0}>
                <Breadcrumb items={breadcrumbItems} />
              </Space>
            </Space>

            <Space size={12}>
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 'account',
                      label: session.account.name,
                      disabled: true,
                    },
                    {
                      key: 'switch',
                      icon: <LogoutOutlined />,
                      label: <Link href="/login">切换账号</Link>,
                    },
                  ],
                }}
              >
                <Button>
                  <Space>
                    <Avatar size="small" icon={<UserOutlined />} />
                    {session.account.name}
                  </Space>
                </Button>
              </Dropdown>
            </Space>
          </Flex>
        </Header>

        <nav className="enterprise-mobile-nav" aria-label="企业端移动导航">
          <Menu mode="horizontal" selectedKeys={selectedKeys} items={menuItems} style={{ minWidth: 720 }} />
        </nav>

        <Content className="enterprise-content">
          <div className="enterprise-content-inner">{children}</div>
        </Content>
      </Layout>

      {!session.permissions.includes(EnterprisePermissionCode.RbacManage) ? (
        <span className="sr-only">当前账号无企业权限配置能力</span>
      ) : null}
    </Layout>
  );
}

export function formatCompanyAuthStatusText(status: CompanyAuthStatus): string {
  return `入驻状态：${getCompanyAuthStatusMeta(status).label}`;
}

const enterpriseMenuIconMap: Record<string, ReactNode> = {
  '/dashboard': <DashboardOutlined />,
  '/company': <AuditOutlined />,
  '/jobs': <FileSearchOutlined />,
  '/applications': <TeamOutlined />,
  '/interviews': <CalendarOutlined />,
  '/settings/accounts': <UserOutlined />,
  '/settings/roles': <SettingOutlined />,
};
