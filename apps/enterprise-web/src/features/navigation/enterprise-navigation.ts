import {
  EnterprisePermissionCode,
  type EnterpriseSession,
  hasEnterprisePermission,
} from '@nuanyi/shared-kernel';

export interface EnterpriseNavigationItem {
  label: string;
  href?: string;
  requiredPermission?: EnterprisePermissionCode;
  key?: string;
  children?: EnterpriseNavigationItem[];
}

export interface EnterpriseVisibleNavigationLeafItem {
  key: string;
  href: string;
  label: string;
  parentKey?: string;
  parentLabel?: string;
  parentHref?: string;
}

export interface EnterpriseBreadcrumbItem {
  key: string;
  label: string;
  href?: string;
  current?: boolean;
}

export const enterpriseNavigationItems: EnterpriseNavigationItem[] = [
  {
    label: '工作台',
    href: '/dashboard',
    requiredPermission: EnterprisePermissionCode.DashboardView,
  },
  {
    label: '公司信息',
    key: '/company-management',
    children: [
      {
        label: '公司认证',
        href: '/company/profile',
        requiredPermission: EnterprisePermissionCode.CompanyView,
      },
      {
        label: '公司主页',
        href: '/company',
        requiredPermission: EnterprisePermissionCode.CompanyView,
      },
    ],
  },
  {
    label: '职位管理',
    key: '/job-management',
    children: [
      {
        label: '职位列表',
        href: '/jobs',
        requiredPermission: EnterprisePermissionCode.JobView,
      },
      {
        label: '收到的简历',
        href: '/applications',
        requiredPermission: EnterprisePermissionCode.ApplicationView,
      },
    ],
  },
  {
    label: '面试管理',
    key: '/interview-management',
    children: [
      {
        label: '面试邀请',
        href: '/interviews',
        requiredPermission: EnterprisePermissionCode.InterviewView,
      },
    ],
  },
  {
    label: '人才银行',
    key: '/talent-search',
    children: [
      {
        label: '全量人才搜索',
        href: '/candidates',
        requiredPermission: EnterprisePermissionCode.ApplicationView,
      },
      {
        label: '职位人才推荐',
        href: '/candidates/by-job',
        requiredPermission: EnterprisePermissionCode.ApplicationView,
      },
    ],
  },
  {
    label: '账号管理',
    key: '/settings-management',
    children: [
      {
        label: '账号列表',
        href: '/settings/accounts',
        requiredPermission: EnterprisePermissionCode.RbacManage,
      },
      {
        label: '角色列表',
        href: '/settings/roles',
        requiredPermission: EnterprisePermissionCode.RbacManage,
      },
    ],
  },
];

export function getVisibleNavigationItems(
  session: Pick<EnterpriseSession, 'permissions'>,
): EnterpriseNavigationItem[] {
  return enterpriseNavigationItems.flatMap((item) => {
    if (item.children?.length) {
      const visibleChildren = item.children.filter((child) =>
        child.requiredPermission ? hasEnterprisePermission(session, child.requiredPermission) : true,
      );

      return visibleChildren.length > 0
        ? [{ ...item, children: visibleChildren }]
        : [];
    }

    return item.requiredPermission && hasEnterprisePermission(session, item.requiredPermission)
      ? [item]
      : [];
  });
}

export function getVisibleNavigationLeafItems(
  session: Pick<EnterpriseSession, 'permissions'>,
): EnterpriseVisibleNavigationLeafItem[] {
  const visibleItems = getVisibleNavigationItems(session);
  const leaves: EnterpriseVisibleNavigationLeafItem[] = [];

  for (const item of visibleItems) {
    if (item.children?.length) {
      const parentHref = item.children[0]?.href;
      for (const child of item.children) {
        if (!child.href) {
          continue;
        }
        leaves.push({
          key: child.href,
          href: child.href,
          label: child.label,
          parentKey: item.key ?? parentHref,
          parentLabel: item.label,
          parentHref,
        });
      }
      continue;
    }

    if (!item.href) {
      continue;
    }

    leaves.push({
      key: item.href,
      href: item.href,
      label: item.label,
    });
  }

  return leaves;
}

export function getActiveNavigationLeafItem(
  session: Pick<EnterpriseSession, 'permissions'>,
  activeHref: string,
): EnterpriseVisibleNavigationLeafItem | undefined {
  const leaves = getVisibleNavigationLeafItems(session);
  return leaves.find((item) => activeHref === item.href)
    ?? leaves.find((item) => activeHref.startsWith(`${item.href}/`))
    ?? leaves[0];
}

export function buildEnterpriseBreadcrumbItems(
  activeItem: EnterpriseVisibleNavigationLeafItem | undefined,
  pageTitle?: string,
): EnterpriseBreadcrumbItem[] {
  if (!activeItem) {
    return [{ key: 'fallback', label: pageTitle ?? '工作台', current: true }];
  }

  const parentBreadcrumb = activeItem.parentLabel
    ? {
        key: activeItem.parentKey ?? activeItem.parentLabel,
        label: activeItem.parentLabel,
        href: activeItem.parentHref ?? activeItem.href,
      }
    : undefined;
  const currentPageMatchesLeaf = pageTitle === undefined || pageTitle === activeItem.label;

  if (parentBreadcrumb) {
    if (currentPageMatchesLeaf) {
      return [
        parentBreadcrumb,
        { key: activeItem.key, label: activeItem.label, current: true },
      ];
    }

    return [
      parentBreadcrumb,
      { key: activeItem.key, label: activeItem.label, href: activeItem.href },
      { key: 'current', label: pageTitle, current: true },
    ];
  }

  if (currentPageMatchesLeaf) {
    return [{ key: activeItem.key, label: activeItem.label, current: true }];
  }

  return [
    { key: activeItem.key, label: activeItem.label, href: activeItem.href },
    { key: 'current', label: pageTitle, current: true },
  ];
}
