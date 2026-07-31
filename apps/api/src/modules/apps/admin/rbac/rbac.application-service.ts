import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  PermissionType,
  PlatformPermissionCode,
  platformPermissionDefinitions,
} from '@nuanyi/shared-kernel';
import type { AdminAccountNameUpdateResponseDto } from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import {
  InMemoryRbacPermissionSource,
  RBAC_PERMISSION_SOURCE,
  RbacPermissionSourcePort,
  RbacRoleRecord,
} from '../../../foundation/auth/rbac-permission-source';
import { RequestContext } from '../../../foundation/auth/request-context';
import type {
  AdminAccountDeleteResponseDto,
  AdminAccountDto,
  AdminAccountListDto,
  AdminAccountListQueryDto,
  AdminAccountRoleListDto,
  AdminAccountNameUpdateDto,
  AdminRoleDto,
  AdminRoleListDto,
  AdminRoleSaveDto,
} from './rbac.dto';
import { AdminAccountPrismaRepository } from './admin-account.prisma-repository';

@Injectable()
export class AdminRbacApplicationService {
  constructor(
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(RBAC_PERMISSION_SOURCE)
    private readonly rbacPermissionSource: RbacPermissionSourcePort = new InMemoryRbacPermissionSource(),
    @Inject(AdminAccountPrismaRepository)
    private readonly accountRepository: AdminAccountPrismaRepository | null = null,
  ) {}

  async listAccounts(requestContext: RequestContext, query: AdminAccountListQueryDto = {}): Promise<AdminAccountListDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    const page = normalizePositiveInteger(query.page, 1, 'page');
    const pageSize = normalizePositiveInteger(query.pageSize, 20, 'pageSize', 100);
    const result = await this.accountRepository.listPage({ page, pageSize });

    return {
      items: result.items,
      pagination: {
        page,
        pageSize,
        totalItems: result.total,
        totalPages: Math.ceil(result.total / pageSize),
      },
    };
  }

  async createAccount(
    input: { name: string; phone: string; roleId: string },
    requestContext: RequestContext,
  ): Promise<AdminAccountDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    const role = await this.rbacPermissionSource.getRole('platform', input.roleId);
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    if (role.roleStatus === 'disabled') {
      throw new ConflictException('停用角色不允许绑定');
    }
    try {
      const created = await this.accountRepository.create({
        name: this.normalizeAccountName(input.name),
        phone: this.normalizePhone(input.phone),
        roleId: input.roleId.trim(),
      });
      await this.auditLogWriter.write({
        category: 'leadWriteActions',
        actorKind: 'admin',
        resourceKind: 'role',
        action: 'update',
        outcome: 'accepted',
        correlationId: `${session.accountId}:${created.accountId}:create`,
        operatorName: session.accountId,
        module: '平台设置',
        actionLabel: '创建平台账号',
        targetObject: `账号:${created.accountId}`,
        beforeStatus: null,
        afterStatus: '启用',
        result: '成功',
      });
      return created;
    } catch (error) {
      if (error && typeof error === 'object' && (error as { code?: string }).code === 'P2002') {
        throw new ConflictException('手机号已存在');
      }
      throw error;
    }
  }

  async listAccountRoles(
    accountId: string,
    requestContext: RequestContext,
  ): Promise<AdminAccountRoleListDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    const roles = await this.accountRepository.listRoles(accountId);
    if (!roles) {
      throw new NotFoundException('账号不存在');
    }
    return { items: roles };
  }

  async replaceAccountRoles(
    accountId: string,
    input: { roleIds: string[] },
    requestContext: RequestContext,
  ): Promise<AdminAccountDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    const roleIds = this.normalizeRoleIds(input.roleIds);
    for (const roleId of roleIds) {
      const role = await this.rbacPermissionSource.getRole('platform', roleId);
      if (!role) {
        throw new NotFoundException('角色不存在');
      }
      if (role.roleStatus === 'disabled') {
        throw new ConflictException('停用角色不允许绑定');
      }
    }

    const updated = await this.accountRepository.replaceRoles(accountId, roleIds);
    if (!updated) {
      throw new NotFoundException('账号不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${accountId}:roles`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '更新平台账号角色',
      targetObject: `账号:${accountId}`,
      beforeStatus: null,
      afterStatus: roleIds.length > 0 ? roleIds.join(',') : '已解绑',
      result: '成功',
    });
    return updated;
  }

  async updateAccountName(
    accountId: string,
    input: AdminAccountNameUpdateDto,
    requestContext: RequestContext,
  ): Promise<AdminAccountNameUpdateResponseDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    const currentName = await this.accountRepository.findName(accountId);
    if (currentName === undefined) {
      throw new NotFoundException('账号不存在');
    }
    const updated = await this.accountRepository.updateName(accountId, this.normalizeAccountName(input.name));
    if (!updated) {
      throw new NotFoundException('账号不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${accountId}:name`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '更新平台账号名称',
      targetObject: `账号:${accountId}`,
      beforeStatus: currentName,
      afterStatus: updated.name,
      result: '成功',
    });
    return { accountId: updated.accountId, name: updated.name };
  }

  async updateAccountStatus(
    accountId: string,
    input: { status: 'active' | 'disabled' },
    requestContext: RequestContext,
  ): Promise<AdminAccountDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    const updated = await this.accountRepository.updateStatus(accountId, input.status);
    if (!updated) {
      throw new NotFoundException('账号不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${accountId}:status`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '更新平台账号状态',
      targetObject: `账号:${accountId}`,
      beforeStatus: input.status === 'disabled' ? '启用' : '停用',
      afterStatus: input.status === 'disabled' ? '停用' : '启用',
      result: '成功',
    });
    return updated;
  }

  async deleteAccount(
    accountId: string,
    requestContext: RequestContext,
  ): Promise<AdminAccountDeleteResponseDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.AccountWrite);
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    if (accountId === session.accountId) {
      throw new ConflictException('当前登录账号不允许删除');
    }
    const deleted = await this.accountRepository.delete(accountId);
    if (!deleted) {
      throw new NotFoundException('账号不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${session.accountId}:${accountId}:delete`,
      operatorName: session.accountId,
      module: '平台设置',
      actionLabel: '删除平台账号',
      targetObject: `账号:${accountId}`,
      beforeStatus: '存在',
      afterStatus: null,
      result: '成功',
    });
    return { deleted: true };
  }

  async listRoles(): Promise<AdminRoleListDto> {
    return {
      items: (await this.rbacPermissionSource.listRoles('platform')).map(mapAdminRole),
    };
  }

  async getRole(roleId: string): Promise<AdminRoleDto> {
    return mapAdminRole(await this.findRoleRecord(roleId));
  }

  async saveRole(
    roleId: string,
    input: AdminRoleSaveDto,
    requestContext: RequestContext,
  ): Promise<AdminRoleDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const current = await this.findRoleRecord(roleId);
    const roleName = input.roleName === undefined
      ? current.roleName
      : this.normalizeRoleName(input.roleName);
    const permissionCodes = this.normalizePermissionCodes(input.permissionCodes);
    const scopeLabel = input.scopeLabel === undefined
      ? current.scopeLabel
      : this.normalizeScopeLabel(input.scopeLabel);
    const role = await this.rbacPermissionSource.updateRoleProfile('platform', roleId, {
      roleName,
      scopeLabel,
      permissionCodes,
    });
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
    return mapAdminRole(role);
  }

  async createRole(
    input: { roleId: string; roleName: string; scopeLabel?: string; permissionCodes?: PlatformPermissionCode[] },
    requestContext: RequestContext,
  ): Promise<AdminRoleDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const roleId = this.normalizeRoleId(input.roleId);
    const roleName = this.normalizeRoleName(input.roleName);
    const permissionCodes = this.normalizePermissionCodes(input.permissionCodes ?? []);
    const existing = await this.rbacPermissionSource.getRole('platform', roleId);
    if (existing) {
      throw new ConflictException('角色编码已存在');
    }

    const created = await this.rbacPermissionSource.createRole('platform', {
      roleId,
      roleName,
      scopeLabel: this.normalizeScopeLabel(input.scopeLabel),
      permissionCodes,
    });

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

    return mapAdminRole(created);
  }

  async updateRoleStatus(
    roleId: string,
    roleStatus: 'active' | 'disabled',
    requestContext: RequestContext,
  ): Promise<AdminRoleDto> {
    if (roleStatus !== 'active' && roleStatus !== 'disabled') {
      throw new BadRequestException('角色状态无效');
    }
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const role = await this.findRoleRecord(roleId);
    if (role.protected) {
      throw new ConflictException('受保护角色不允许停用');
    }

    const updated = await this.rbacPermissionSource.updateRoleStatus('platform', roleId, roleStatus);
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

    return mapAdminRole(updated);
  }

  async deleteRole(
    roleId: string,
    requestContext: RequestContext,
  ): Promise<{ deleted: true }> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const role = await this.findRoleRecord(roleId);
    if (role.protected) {
      throw new ConflictException('受保护角色不允许删除');
    }
    if (role.roleStatus === 'active') {
      throw new ConflictException('启用角色不允许删除');
    }
    if (!this.accountRepository) throw new Error('Admin account Prisma repository is not configured');
    if (await this.accountRepository.countByRoleId(roleId) > 0) {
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

  private async findRoleRecord(roleId: string): Promise<RbacRoleRecord> {
    const role = await this.rbacPermissionSource.getRole('platform', roleId);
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

  private normalizeScopeLabel(scopeLabel: string | undefined): string | undefined {
    if (scopeLabel === undefined) {
      return undefined;
    }
    const normalized = scopeLabel.trim();
    return normalized || undefined;
  }

  private normalizeAccountName(name: string): string {
    const normalized = name.trim();
    if (!normalized) {
      throw new BadRequestException('账号名称不能为空');
    }
    return normalized;
  }

  private normalizePhone(phone: string): string {
    const normalized = phone.replace(/\s+/g, '').trim();
    if (!/^1\d{10}$/.test(normalized)) {
      throw new BadRequestException('手机号格式不正确');
    }
    return normalized;
  }

  private normalizeRoleIds(roleIds: string[]): string[] {
    if (!Array.isArray(roleIds)) {
      throw new BadRequestException('角色列表无效');
    }
    return [...new Set(roleIds.map((roleId) => this.normalizeRoleId(roleId)))];
  }

  private normalizePermissionCodes(permissionCodes: PlatformPermissionCode[]): PlatformPermissionCode[] {
    const normalized = [...new Set(permissionCodes)];
    if (normalized.length !== permissionCodes.length) {
      throw new BadRequestException('权限码无效');
    }
    for (const permissionCode of normalized) {
      if (!Object.values(PlatformPermissionCode).includes(permissionCode)) {
        throw new BadRequestException('权限码无效');
      }
    }
    return normalized;
  }
}

function normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize', max?: number): number {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);
  if (Number.isInteger(parsed) && parsed > 0 && (!max || parsed <= max)) {
    return parsed;
  }

  throw new BadRequestException(`平台账号分页参数 ${field} 不合法`);
}

function mapAdminRole(role: RbacRoleRecord): AdminRoleDto {
  const permissionCodes = role.permissionCodes as PlatformPermissionCode[];
  return {
    roleId: role.roleId,
    roleName: role.roleName,
    memberCount: role.memberCount,
    protected: role.protected,
    isSystemPreset: role.protected,
    roleStatus: role.roleStatus,
    statusLabel: getStatusLabel(role.roleStatus),
    scopeLabel: role.scopeLabel ?? '',
    permissionCodes,
    menuPermissionCodes: permissionCodes.filter((permissionCode) => platformPermissionDefinitions[permissionCode].type === PermissionType.Menu),
    buttonPermissionCodes: permissionCodes.filter((permissionCode) => platformPermissionDefinitions[permissionCode].type === PermissionType.Button),
    updatedAtLabel: role.updatedAtLabel,
  };
}

function getStatusLabel(status: 'active' | 'disabled'): string {
  return status === 'disabled' ? '停用' : '启用';
}
