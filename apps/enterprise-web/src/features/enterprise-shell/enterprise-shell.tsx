'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { useEffect, useMemo, useOptimistic, useState, useTransition } from 'react';
import {
  AuditOutlined,
  CalendarOutlined,
  DashboardOutlined,
  DownOutlined,
  FileSearchOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Breadcrumb,
  Dropdown,
  Flex,
  Layout,
  Menu,
  Space,
  Tag,
} from 'antd';
import {
  EnterprisePermissionCode,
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
import { getCachedCompanyMemberGrade, getCompanyMemberGrade, type CompanyMemberGrade } from './company-member-grade-client';
import { EnterpriseContentLoading } from './enterprise-loading-state';
import { EnterpriseNetworkErrorToast } from './enterprise-network-error-toast';
import { EnterpriseCurrentPasswordModal } from '../enterprise-session/enterprise-current-password-modal';
import { clearEnterpriseSession } from '../enterprise-session/enterprise-session';

const { Header, Sider, Content } = Layout;

interface EnterpriseShellProps {
  session: EnterpriseSession;
  children: ReactNode;
}

export function EnterpriseShell({ session, children }: EnterpriseShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isNavigationPending, startNavigation] = useTransition();
  const [pendingHref, setPendingHref] = useOptimistic(pathname);
  const [currentPasswordOpen, setCurrentPasswordOpen] = useState(false);
  const memberGrade = useCompanyMemberGrade(session.company.id);
  const visibleItems = useMemo(() => getVisibleNavigationItems(session), [session]);
  const visibleLeafItems = useMemo(() => getVisibleNavigationLeafItems(session), [session]);
  const canManageRbac = hasEnterprisePermission(session, EnterprisePermissionCode.RbacManage);
  const activePath = isNavigationPending && pendingHref ? pendingHref : pathname;
  const activeItem = getActiveNavigationLeafItem(
    session,
    activePath,
  );
  const selectedKeys = activeItem?.href ? [activeItem.href] : [];
  const activeOpenKeys = activeItem?.parentKey ? [activeItem.parentKey] : [];
  const [openKeys, setOpenKeys] = useState<string[]>(activeOpenKeys);

  useEffect(() => {
    setOpenKeys(activeOpenKeys);
  }, [activeItem?.parentKey]);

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

  function handleLogout() {
    clearEnterpriseSession();
    router.replace('/login');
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
  const pageTitle = getEnterprisePageTitle(activePath);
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
      <EnterpriseNetworkErrorToast />
      <EnterpriseCurrentPasswordModal open={currentPasswordOpen} onClose={() => setCurrentPasswordOpen(false)} />
      <Sider
        width={256}
        theme="dark"
        className="enterprise-desktop-sider"
        breakpoint="lg"
        collapsedWidth={0}
      >
        <div className="enterprise-logo">
          <p className="enterprise-logo-title">暖益公司端</p>
          {memberGrade ? <Tag className="enterprise-member-grade-tag" color="blue">{memberGrade.name}</Tag> : null}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKeys}
          openKeys={openKeys}
          onOpenChange={(nextOpenKeys) => setOpenKeys(resolveEnterpriseMenuOpenKeys(openKeys, nextOpenKeys))}
          items={menuItems}
          style={{ paddingBlock: 8 }}
        />
      </Sider>

      <Layout>
        <Header
          className="enterprise-header"
          style={{
            height: 'auto',
            minHeight: 56,
            padding: '0 20px 0 48px',
            background: '#ffffff',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Flex align="center" justify="space-between" gap={16} wrap>
            <Space size={0}>
              <Space orientation="vertical" size={0}>
                <nav aria-label="页面导航">
                  <Breadcrumb items={breadcrumbItems} />
                </nav>
                <h1 className="sr-only">{accessiblePageTitle}</h1>
              </Space>
            </Space>

            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  {
                    key: 'change-password',
                    icon: <SettingOutlined />,
                    label: '修改密码',
                    onClick: () => setCurrentPasswordOpen(true),
                  },
                  {
                    key: 'logout',
                    icon: <LogoutOutlined />,
                    label: '退出登录',
                    danger: true,
                    onClick: handleLogout,
                  },
                ],
              }}
            >
              <button type="button" className="enterprise-header-account" aria-label="账户菜单">
                <span className="enterprise-header-account-text">
                  <span className="enterprise-header-company-name" title={session.company.name}>{session.company.name}</span>
                  <span className="enterprise-header-account-name" title={session.account.name}>{session.account.name}</span>
                </span>
                <DownOutlined className="enterprise-header-account-arrow" aria-hidden="true" />
              </button>
            </Dropdown>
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

export function resolveEnterpriseMenuOpenKeys(currentOpenKeys: string[], nextOpenKeys: string[]): string[] {
  const newlyOpenedKey = nextOpenKeys.find((key) => !currentOpenKeys.includes(key));

  return newlyOpenedKey ? [newlyOpenedKey] : [];
}

function useCompanyMemberGrade(companyId: string): CompanyMemberGrade | undefined {
  const [memberGrade, setMemberGrade] = useState<CompanyMemberGrade | undefined>(() => getCachedCompanyMemberGrade(companyId));

  useEffect(() => {
    let active = true;
    setMemberGrade(getCachedCompanyMemberGrade(companyId));

    void getCompanyMemberGrade(companyId)
      .then((grade) => {
        if (active) {
          setMemberGrade(grade);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [companyId]);

  return memberGrade;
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
  '/company/profile': <AuditOutlined />,
  '/jobs': <FileSearchOutlined />,
  '/applications': <TeamOutlined />,
  '/candidates': <TeamOutlined />,
  '/candidates/by-job': <TeamOutlined />,
  '/interviews': <CalendarOutlined />,
  '/settings/accounts': <UserOutlined />,
  '/settings/roles': <SettingOutlined />,
};

const enterprisePageTitleMap: Record<string, string> = {
  '/company': '公司主页',
  '/company/profile': '公司基本信息',
  '/company/work-schedule': '工作时间',
  '/company/benefits': '福利待遇',
  '/company/introduction': '公司介绍',
  '/company/talent-development': '人才发展',
  '/candidates': '全量人才搜索',
  '/candidates/by-job': '职位人才推荐',
  '/company/album': '公司相册',
};
