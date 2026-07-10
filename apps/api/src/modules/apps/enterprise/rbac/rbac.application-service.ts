import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EnterprisePermissionCode,
} from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import {
  InMemoryRbacPermissionSource,
  RBAC_PERMISSION_SOURCE,
  RbacPermissionSourcePort,
} from '../../../foundation/auth/rbac-permission-source';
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

@Injectable()
export class EnterpriseRbacApplicationService {
  constructor(
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
    @Inject(RBAC_PERMISSION_SOURCE)
    private readonly rbacPermissionSource: RbacPermissionSourcePort = new InMemoryRbacPermissionSource(),
  ) {}

  listAccounts(): EnterpriseAccountListDto {
    return { items: accounts };
  }

  async listRoles(): Promise<EnterpriseRoleListDto> {
    return { items: await this.rbacPermissionSource.listRoles('enterprise') as EnterpriseRoleDto[] };
  }

  async saveRole(
    roleId: string,
    permissionCodes: EnterprisePermissionCode[],
    sessionHeaders: { companyId?: string; accountId?: string },
  ): Promise<EnterpriseRoleDto> {
    const session = this.enterpriseSessionService.resolve(sessionHeaders);
    const role = await this.rbacPermissionSource.saveRolePermissions('enterprise', roleId, permissionCodes) as EnterpriseRoleDto | null;
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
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
