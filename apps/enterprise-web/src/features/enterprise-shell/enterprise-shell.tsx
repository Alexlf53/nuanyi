'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { useEffect, useMemo, useOptimistic, useState, useTransition } from 'react';
import {
  AuditOutlined,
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
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  type CompanyAuthStatus,
  type EnterpriseSession,
  hasEnterprisePermission,
  getCompanyAuthStatusMeta,
} from '@nuanyi/shared-kernel';

import {
  buildEnterpriseBreadcrumbItems,
  getActiveNavigationLeafItem,
  getVisibleNavigationLeafItems,
  getVisibleNavigationItems,
} from '../navigation/enterprise-navigation';
import { getCompanyMemberGrade, type CompanyMemberGrade } from './company-member-grade-client';
import { EnterpriseContentLoading } from './enterprise-loading-state';
import { EnterpriseShellLogo } from './enterprise-shell-logo';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

interface EnterpriseShellProps {
  session: EnterpriseSession;
  children: ReactNode;
}

export function EnterpriseShell({ session, children }: EnterpriseShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isNavigationPending, startNavigation] = useTransition();
  const [pendingHref, setPendingHref] = useOptimistic(pathname);
  const { memberGrade, loading: memberGradeLoading, errorMessage: memberGradeError } = useCompanyMemberGrade();
  const visibleItems = useMemo(() => getVisibleNavigationItems(session), [session]);
  const visibleLeafItems = useMemo(() => getVisibleNavigationLeafItems(session), [session]);
  const canManageRbac = hasEnterprisePermission(session, EnterprisePermissionCode.RbacManage);
  const displayRole = resolveEnterpriseDisplayRoles(session.roles);
  const activeItem = getActiveNavigationLeafItem(
    session,
    isNavigationPending && pendingHref ? pendingHref : pathname,
  );
  const selectedKeys = activeItem?.href ? [activeItem.href] : [];
  const openKeys = activeItem?.parentKey ? [activeItem.parentKey] : [];

  useEffect(() => {
    for (const item of visibleLeafItems) {
      if (item.href !== pathname) {
        router.prefetch(item.href);
      }
    }
  }, [pathname, router, visibleLeafItems]);

  function handleMenuNavigation(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    if (href === pathname) {
      return;
    }

    startNavigation(() => {
      setPendingHref(href);
      router.push(href);
    });
  }

  const menuItems = visibleItems.map((item) => {
    if (item.children?.length) {
      return {
        key: item.key ?? item.label,
        icon: enterpriseMenuIconMap[item.children[0]?.href ?? ''] ?? <DashboardOutlined />,
        label: item.label,
        children: item.children.map((child) => ({
          key: child.href ?? child.label,
          label: child.href ? <Link href={child.href} onClick={(event) => handleMenuNavigation(event, child.href!)}>{child.label}</Link> : child.label,
        })),
      };
    }

    return {
      key: item.href ?? item.label,
      icon: enterpriseMenuIconMap[item.href ?? ''] ?? <DashboardOutlined />,
      label: item.href ? <Link href={item.href} onClick={(event) => handleMenuNavigation(event, item.href!)}>{item.label}</Link> : item.label,
    };
  });
  const pageTitle = getEnterprisePageTitle(pathname);
  const breadcrumbItems = buildEnterpriseBreadcrumbItems(activeItem, pageTitle).map((item) => ({
    key: item.key,
    title: item.current
      ? <span aria-current="page">{item.label}</span>
      : item.href
        ? <Link href={item.href}>{item.label}</Link>
        : item.label,
  }));
  const accessiblePageTitle = pageTitle ?? activeItem?.label ?? '工作台';
  const contentPending = isNavigationPending && pendingHref !== undefined;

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
          <EnterpriseShellLogo session={session} />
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
              {displayRole}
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
                <nav aria-label="页面导航">
                  <Breadcrumb items={breadcrumbItems} />
                </nav>
                <h1 className="sr-only">{accessiblePageTitle}</h1>
              </Space>
            </Space>

            <Space size={12}>
              {memberGradeLoading ? <Tag>会员等级加载中</Tag> : null}
              {memberGrade ? <Tag color="blue">{memberGrade.name}</Tag> : null}
              {memberGradeError ? <Tag color="default" title={memberGradeError}>会员等级未加载</Tag> : null}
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
          <div className="enterprise-content-inner">
            {contentPending ? <EnterpriseContentLoading /> : children}
          </div>
        </Content>
      </Layout>

      {!canManageRbac ? (
        <span className="sr-only">当前账号无企业权限配置能力</span>
      ) : null}
    </Layout>
  );
}

function useCompanyMemberGrade(): {
  memberGrade?: CompanyMemberGrade;
  loading: boolean;
  errorMessage?: string;
} {
  const [memberGrade, setMemberGrade] = useState<CompanyMemberGrade>();
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();

  useEffect(() => {
    let active = true;

    void getCompanyMemberGrade()
      .then((grade) => {
        if (active) {
          setMemberGrade(grade);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : '会员等级未加载，请稍后重试。');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { memberGrade, loading, errorMessage };
}

function resolveEnterpriseDisplayRoles(roleCodes: readonly EnterpriseRoleCode[]): string {
  const displayRoles = roleCodes.map((roleCode) => {
    if (roleCode === EnterpriseRoleCode.Admin) {
      return '企业管理员';
    }
    if (roleCode === EnterpriseRoleCode.Readonly) {
      return '只读成员';
    }
    return '企业 HR';
  });

  return [...new Set(displayRoles)].join(' / ');
}

function getEnterprisePageTitle(pathname: string): string | undefined {
  if (pathname === '/jobs/new') {
    return '发布职位';
  }
  if (/^\/jobs\/[^/]+\/edit$/.test(pathname)) {
    return '编辑职位';
  }

  return enterprisePageTitleMap[pathname];
}

export function formatCompanyAuthStatusText(status: CompanyAuthStatus): string {
  return `入驻状态：${getCompanyAuthStatusMeta(status).label}`;
}

const enterpriseMenuIconMap: Record<string, ReactNode> = {
  '/dashboard': <DashboardOutlined />,
  '/company': <AuditOutlined />,
  '/jobs': <FileSearchOutlined />,
  '/applications': <TeamOutlined />,
  '/candidates': <TeamOutlined />,
  '/interviews': <CalendarOutlined />,
  '/settings/accounts': <UserOutlined />,
  '/settings/roles': <SettingOutlined />,
};

const enterprisePageTitleMap: Record<string, string> = {
  '/company': '公司主页',
  '/company/profile': '公司基本信息',
  '/company/benefits': '公司福利',
  '/company/introduction': '公司介绍',
  '/company/business': '主营业务',
  '/company/album': '公司相册',
  '/company/talent-development': '人才发展',
};
