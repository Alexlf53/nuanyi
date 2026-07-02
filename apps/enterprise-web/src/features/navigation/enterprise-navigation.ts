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

export const enterpriseNavigationItems: EnterpriseNavigationItem[] = [
  {
    label: '工作台',
    href: '/dashboard',
    requiredPermission: EnterprisePermissionCode.DashboardView,
  },
  {
    label: '企业认证',
    href: '/company',
    requiredPermission: EnterprisePermissionCode.CompanyView,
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
        label: '职位简历',
        href: '/applications',
        requiredPermission: EnterprisePermissionCode.ApplicationView,
      },
    ],
  },
  {
    label: '面试邀请',
    href: '/interviews',
    requiredPermission: EnterprisePermissionCode.InterviewView,
  },
  {
    label: '账号管理',
    href: '/settings/accounts',
    requiredPermission: EnterprisePermissionCode.RbacManage,
  },
  {
    label: '角色管理',
    href: '/settings/roles',
    requiredPermission: EnterprisePermissionCode.RbacManage,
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
