import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import {
  InMemoryRbacPermissionSource,
  RBAC_PERMISSION_SOURCE,
  RbacPermissionSourcePort,
} from '../../../foundation/auth/rbac-permission-source';
import type { AdminRoleDto, AdminRoleListDto } from './rbac.dto';

@Injectable()
export class AdminRbacApplicationService {
  constructor(
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(RBAC_PERMISSION_SOURCE)
    private readonly rbacPermissionSource: RbacPermissionSourcePort = new InMemoryRbacPermissionSource(),
  ) {}

  async listRoles(): Promise<AdminRoleListDto> {
    return { items: await this.rbacPermissionSource.listRoles('platform') as AdminRoleDto[] };
  }

  async getRole(roleId: string): Promise<AdminRoleDto> {
    return this.findRole(roleId);
  }

  async saveRole(
    roleId: string,
    permissionCodes: PlatformPermissionCode[],
    sessionHeaders: { accountId?: string; roleCode?: string },
  ): Promise<AdminRoleDto> {
    const session = this.adminSessionService.resolve(sessionHeaders);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const role = await this.rbacPermissionSource.saveRolePermissions('platform', roleId, permissionCodes) as AdminRoleDto | null;
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${roleId}`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '保存角色权限',
      targetObject: `角色:${roleId}`,
      beforeStatus: null,
      afterStatus: '已保存',
      result: '成功',
    });
    return role;
  }

  private async findRole(roleId: string) {
    const role = await this.rbacPermissionSource.getRole('platform', roleId) as AdminRoleDto | null;
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    return role;
  }
}
