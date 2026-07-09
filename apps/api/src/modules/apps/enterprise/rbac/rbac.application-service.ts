import { Injectable } from '@nestjs/common';
import {
  EnterprisePermissionCode,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
} from '@nuanyi/shared-kernel';
import type {
  EnterpriseAccountDto,
  EnterpriseAccountListDto,
  EnterpriseRoleDto,
  EnterpriseRoleListDto,
} from './rbac.dto';

const accounts: EnterpriseAccountDto[] = [
  {
    accountId: 'account-admin',
    name: '企业管理员',
    phone: '13800000000',
    roleName: '企业管理员',
    scopeLabel: '企业全部数据',
    statusLabel: '启用',
    lastActiveAtLabel: '刚刚',
  },
  {
    accountId: 'account-hr',
    name: '企业 HR',
    phone: '13900000000',
    roleName: '招聘专员',
    scopeLabel: '本人负责职位',
    statusLabel: '启用',
    lastActiveAtLabel: '刚刚',
  },
];

const roles: EnterpriseRoleDto[] = [
  {
    roleId: 'enterprise_admin',
    roleName: '企业管理员',
    memberCount: 1,
    menuScopeLabel: '全部菜单',
    dataScopeLabel: '企业全部数据',
    statusLabel: '启用',
    permissionCodes: [...enterpriseAdminPermissions],
    updatedAtLabel: '刚刚',
  },
  {
    roleId: 'enterprise_hr',
    roleName: '招聘专员',
    memberCount: 1,
    menuScopeLabel: '职位/简历/面试',
    dataScopeLabel: '本人负责职位',
    statusLabel: '启用',
    permissionCodes: [...enterpriseHrPermissions],
    updatedAtLabel: '刚刚',
  },
  {
    roleId: 'enterprise_readonly',
    roleName: '只读观察员',
    memberCount: 0,
    menuScopeLabel: '工作台/简历只读',
    dataScopeLabel: '企业全部数据',
    statusLabel: '停用',
    permissionCodes: [EnterprisePermissionCode.DashboardView, EnterprisePermissionCode.ApplicationView],
    updatedAtLabel: '刚刚',
  },
];

@Injectable()
export class EnterpriseRbacApplicationService {
  listAccounts(): EnterpriseAccountListDto {
    return { items: accounts };
  }

  listRoles(): EnterpriseRoleListDto {
    return { items: roles };
  }
}
