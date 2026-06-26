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
  Tag,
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
  children: ReactNode;
}

export function EnterpriseShell({ session, activeHref, children }: EnterpriseShellProps) {
  const visibleItems = getVisibleNavigationItems(session);
  const canManageRbac = canManageEnterpriseRbac(session);
  const companyAuthStatusMeta = getCompanyAuthStatusMeta(session.company.authStatus);
  const selectedKeys = visibleItems
    .filter((item) => activeHref === item.href || activeHref.startsWith(`${item.href}/`))
    .map((item) => item.href);
  const menuItems = visibleItems.map((item) => ({
    key: item.href,
    icon: enterpriseMenuIconMap[item.href] ?? <DashboardOutlined />,
    label: <Link href={item.href}>{item.label}</Link>,
  }));
  const activeItem = visibleItems.find((item) => selectedKeys.includes(item.href)) ?? visibleItems[0];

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
          items={menuItems}
          style={{ paddingBlock: 8 }}
        />

        <div className="enterprise-sider-footer">
          <Space align="center">
            <Avatar size="small" icon={<UserOutlined />} />
            <Space orientation="vertical" size={0}>
              <Text strong className="enterprise-sider-user-name">
                {session.account.name}
              </Text>
              <Text className="enterprise-sider-user-role" style={{ fontSize: 12 }}>
                {canManageRbac ? '企业管理员权限' : '企业 HR 权限'}
              </Text>
            </Space>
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
                <Breadcrumb
                  items={[
                    { title: session.company.shortName },
                    { title: activeItem?.label ?? '工作台' },
                  ]}
                />
                <Text strong>{session.company.name}</Text>
              </Space>
            </Space>

            <Space size={12}>
              <Tag color={companyAuthStatusMeta.tone === 'success' ? 'success' : 'processing'}>
                入驻状态：{companyAuthStatusMeta.label}
              </Tag>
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
