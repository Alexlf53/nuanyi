import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EnterprisePermissionCode,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
} from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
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
  constructor(
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
  ) {}

  listAccounts(): EnterpriseAccountListDto {
    return { items: accounts };
  }

  listRoles(): EnterpriseRoleListDto {
    return { items: roles };
  }

  async saveRole(
    roleId: string,
    permissionCodes: EnterprisePermissionCode[],
    sessionHeaders: { companyId?: string; accountId?: string },
  ): Promise<EnterpriseRoleDto> {
    const session = this.enterpriseSessionService.resolve(sessionHeaders);
    const role = roles.find((item) => item.roleId === roleId);
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    role.permissionCodes = [...permissionCodes];
    role.updatedAtLabel = '刚刚';
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.companyId}:${roleId}`,
    });
    return role;
  }
}
