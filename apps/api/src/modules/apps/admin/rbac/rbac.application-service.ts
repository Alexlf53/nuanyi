import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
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
      resourceKind: 'role',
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

  async createRole(
    input: { roleId: string; roleName: string; scopeLabel?: string; permissionCodes?: PlatformPermissionCode[] },
    sessionHeaders: { accountId?: string; roleCode?: string },
  ): Promise<AdminRoleDto> {
    const session = this.adminSessionService.resolve(sessionHeaders);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const roleId = this.normalizeRoleId(input.roleId);
    const roleName = this.normalizeRoleName(input.roleName);
    const existing = await this.rbacPermissionSource.getRole('platform', roleId);
    if (existing) {
      throw new ConflictException('角色编码已存在');
    }

    const created = await this.rbacPermissionSource.createRole('platform', {
      roleId,
      roleName,
      scopeLabel: input.scopeLabel?.trim() || undefined,
      permissionCodes: input.permissionCodes ?? [],
    }) as AdminRoleDto;

    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${roleId}:create`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '创建角色',
      targetObject: `角色:${roleId}`,
      beforeStatus: null,
      afterStatus: '启用',
      result: '成功',
    });

    return created;
  }

  async updateRoleStatus(
    roleId: string,
    roleStatus: 'active' | 'disabled',
    sessionHeaders: { accountId?: string; roleCode?: string },
  ): Promise<AdminRoleDto> {
    if (roleStatus !== 'active' && roleStatus !== 'disabled') {
      throw new BadRequestException('角色状态无效');
    }
    const session = this.adminSessionService.resolve(sessionHeaders);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const role = await this.findRole(roleId);
    if (role.protected) {
      throw new ConflictException('受保护角色不允许停用');
    }

    const updated = await this.rbacPermissionSource.updateRoleStatus('platform', roleId, roleStatus) as AdminRoleDto | null;
    if (!updated) {
      throw new NotFoundException('角色不存在');
    }

    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${roleId}:status`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '更新角色状态',
      targetObject: `角色:${roleId}`,
      beforeStatus: role.roleStatus === 'disabled' ? '停用' : '启用',
      afterStatus: updated.roleStatus === 'disabled' ? '停用' : '启用',
      result: '成功',
    });

    return updated;
  }

  async deleteRole(
    roleId: string,
    sessionHeaders: { accountId?: string; roleCode?: string },
  ): Promise<{ deleted: true }> {
    const session = this.adminSessionService.resolve(sessionHeaders);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const role = await this.findRole(roleId);
    if (role.protected) {
      throw new ConflictException('受保护角色不允许删除');
    }
    if (role.memberCount > 0) {
      throw new ConflictException('已绑定账号的角色不允许删除');
    }

    await this.rbacPermissionSource.deleteRole('platform', roleId);
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${roleId}:delete`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '删除角色',
      targetObject: `角色:${roleId}`,
      beforeStatus: role.roleStatus === 'disabled' ? '停用' : '启用',
      afterStatus: null,
      result: '成功',
    });

    return { deleted: true };
  }

  private async findRole(roleId: string) {
    const role = await this.rbacPermissionSource.getRole('platform', roleId) as AdminRoleDto | null;
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    return role;
  }

  private normalizeRoleId(roleId: string): string {
    const normalized = roleId.trim();
    if (!normalized) {
      throw new BadRequestException('角色编码不能为空');
    }
    return normalized;
  }

  private normalizeRoleName(roleName: string): string {
    const normalized = roleName.trim();
    if (!normalized) {
      throw new BadRequestException('角色名称不能为空');
    }
    return normalized;
  }
}
