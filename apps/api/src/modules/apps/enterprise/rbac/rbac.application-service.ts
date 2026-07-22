import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EnterprisePermissionCode,
} from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { RequestContext } from '../../../foundation/auth/request-context';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import {
  InMemoryRbacPermissionSource,
  RBAC_PERMISSION_SOURCE,
  type RbacRoleRecord,
  RbacPermissionSourcePort,
} from '../../../foundation/auth/rbac-permission-source';
import type {
  EnterpriseAccountListDto,
  EnterpriseAccountRoleListDto,
  EnterpriseRoleCreateDto,
  EnterpriseRoleDto,
  EnterpriseRoleListDto,
} from './rbac.dto';
import { EnterpriseAccountPrismaRepository } from './enterprise-account.prisma-repository';

@Injectable()
export class EnterpriseRbacApplicationService {
  constructor(
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(RBAC_PERMISSION_SOURCE)
    private readonly rbacPermissionSource: RbacPermissionSourcePort = new InMemoryRbacPermissionSource(),
    @Inject(EnterpriseAccountPrismaRepository)
    private readonly accountRepository: EnterpriseAccountPrismaRepository | null = null,
  ) {}

  async createAccount(input: import('./rbac.dto').EnterpriseAccountCreateDto, requestContext: RequestContext) {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw new Error('Enterprise request context is required');
    }
    if (!this.accountRepository) throw new Error('Enterprise account Prisma repository is not configured');
    const roleId = input.roleId ?? input.roleCode;
    if (!roleId) {
      throw new BadRequestException('角色必填');
    }
    await this.requireBindableRole(roleId, requestContext.actor.companyId);
    try {
      return await this.accountRepository.create({ name: input.name.trim(), phone: input.phone.trim(), roleId, companyId: requestContext.actor.companyId });
    } catch (error) {
      if (error && typeof error === 'object' && (error as { code?: string }).code === 'P2002') throw new ConflictException('手机号已存在');
      throw error;
    }
  }

  async listAccounts(requestContext: RequestContext): Promise<EnterpriseAccountListDto> {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw new Error('Enterprise request context is required');
    }
    if (!this.accountRepository) throw new Error('Enterprise account Prisma repository is not configured');
    return { items: await this.accountRepository.list(requestContext.actor.companyId) };
  }

  async listAccountRoles(accountId: string, requestContext: RequestContext): Promise<EnterpriseAccountRoleListDto> {
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    if (!this.accountRepository) throw new Error('Enterprise account Prisma repository is not configured');
    const items = await this.accountRepository.listRoles(accountId, companyId);
    if (items.length === 0) {
      const accounts = await this.accountRepository.list(companyId);
      if (!accounts.some((item) => item.accountId === accountId)) {
        throw new NotFoundException('账号不存在');
      }
    }
    return { items };
  }

  async replaceAccountRoles(accountId: string, roleIds: string[], requestContext: RequestContext) {
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    if (!this.accountRepository) throw new Error('Enterprise account Prisma repository is not configured');
    const accountCompanyId = await this.accountRepository.findEnterpriseAccountCompanyId(accountId);
    if (!accountCompanyId) {
      throw new NotFoundException('账号不存在');
    }
    if (accountCompanyId !== companyId) {
      throw createAuthHttpException(403, 'ENTERPRISE_RBAC_ACCOUNT_SCOPE_DENIED', '无权操作其他企业账号');
    }
    const normalizedRoleIds = this.normalizeRoleIds(roleIds);
    for (const roleId of normalizedRoleIds) {
      const role = await this.requireBindableRole(roleId, companyId);
      if (role.statusLabel === '停用') {
        throw new ConflictException('停用角色不允许绑定');
      }
    }

    const updated = await this.accountRepository.replaceRoles(accountId, companyId, normalizedRoleIds);
    if (!updated) {
      throw new NotFoundException('账号不存在');
    }

    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${companyId}:${accountId}:roles`,
      module: '企业设置',
      actionLabel: normalizedRoleIds.length > 0 ? '绑定账号角色' : '解绑账号角色',
      targetObject: `账号:${accountId}`,
      beforeStatus: null,
      afterStatus: normalizedRoleIds.length > 0 ? normalizedRoleIds.join(',') : '空角色',
      result: '成功',
    });

    return updated;
  }

  async listRoles(requestContext: RequestContext): Promise<EnterpriseRoleListDto> {
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    return { items: (await this.rbacPermissionSource.listRoles('enterprise', companyId)).map(mapEnterpriseRole) };
  }

  async createRole(
    input: EnterpriseRoleCreateDto,
    requestContext: RequestContext,
  ): Promise<EnterpriseRoleDto> {
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    const roleId = this.normalizeRoleId(input.roleId);
    const roleName = this.normalizeRoleName(input.roleName);
    const permissionCodes = this.normalizePermissionCodes(input.permissionCodes ?? []);
    const existing = await this.rbacPermissionSource.getRole('enterprise', roleId);
    if (existing) {
      throw new ConflictException('角色编码已存在');
    }

    const created = await this.rbacPermissionSource.createRole('enterprise', {
      roleId,
      roleName,
      permissionCodes,
      companyId,
    });
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${companyId}:${roleId}:create`,
      module: '企业设置',
      actionLabel: '创建角色',
      targetObject: `角色:${roleId}`,
      beforeStatus: null,
      afterStatus: '启用',
      result: '成功',
    });
    return mapEnterpriseRole(created);
  }

  async saveRole(
    roleId: string,
    permissionCodes: EnterprisePermissionCode[],
    requestContext: RequestContext,
  ): Promise<EnterpriseRoleDto> {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw new Error('Enterprise request context is required');
    }
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    const current = await this.requireManagedRole(roleId, companyId);
    if (!current.companyId) {
      throw new ConflictException('受保护角色不允许修改');
    }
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
      correlationId: `${requestContext.actor.companyId}:${roleId}`,
    });
    return mapEnterpriseRole(role as unknown as RbacRoleRecord);
  }

  async updateRoleStatus(
    roleId: string,
    roleStatus: 'active' | 'disabled',
    requestContext: RequestContext,
  ): Promise<EnterpriseRoleDto> {
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    if (roleStatus !== 'active' && roleStatus !== 'disabled') {
      throw new BadRequestException('角色状态无效');
    }
    const role = await this.requireManagedRole(roleId, companyId);
    if (!role.companyId) {
      throw new ConflictException('受保护角色不允许停用');
    }

    const updated = await this.rbacPermissionSource.updateRoleStatus('enterprise', roleId, roleStatus);
    if (!updated) {
      throw new NotFoundException('角色不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${companyId}:${roleId}:status`,
      module: '企业设置',
      actionLabel: '更新角色状态',
      targetObject: `角色:${roleId}`,
      beforeStatus: role.statusLabel ?? '启用',
      afterStatus: updated.statusLabel ?? (updated.roleStatus === 'disabled' ? '停用' : '启用'),
      result: '成功',
    });
    return mapEnterpriseRole(updated);
  }

  async deleteRole(
    roleId: string,
    requestContext: RequestContext,
  ): Promise<{ deleted: true }> {
    const companyId = this.requireEnterpriseCompanyId(requestContext);
    const role = await this.requireManagedRole(roleId, companyId);
    if (!role.companyId) {
      throw new ConflictException('受保护角色不允许删除');
    }
    const accounts = this.accountRepository ? await this.accountRepository.list(companyId) : [];
    if (accounts.some((account) => account.roles.some((item) => item.roleId === roleId))) {
      throw new ConflictException('已绑定账号的角色不允许删除');
    }

    const deleted = await this.rbacPermissionSource.deleteRole('enterprise', roleId);
    if (!deleted) {
      throw new NotFoundException('角色不存在');
    }
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'role',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${companyId}:${roleId}:delete`,
      module: '企业设置',
      actionLabel: '删除角色',
      targetObject: `角色:${roleId}`,
      beforeStatus: role.statusLabel ?? '启用',
      afterStatus: null,
      result: '成功',
    });
    return { deleted: true };
  }

  private requireEnterpriseCompanyId(requestContext: RequestContext): string {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw new Error('Enterprise request context is required');
    }
    return requestContext.actor.companyId;
  }

  private normalizeRoleIds(roleIds: string[]): string[] {
    return [...new Set(roleIds.map((roleId) => roleId.trim()).filter(Boolean))];
  }

  private async requireManagedRole(roleId: string, companyId: string): Promise<RbacRoleRecord> {
    const role = await this.rbacPermissionSource.getRole('enterprise', roleId);
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    if (role.companyId && role.companyId !== companyId) {
      throw createAuthHttpException(403, 'ENTERPRISE_RBAC_ROLE_SCOPE_DENIED', '无权操作其他企业角色');
    }
    return role;
  }

  private async requireBindableRole(roleId: string, companyId: string): Promise<RbacRoleRecord> {
    return this.requireManagedRole(roleId, companyId);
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

  private normalizePermissionCodes(permissionCodes: EnterprisePermissionCode[]): EnterprisePermissionCode[] {
    const normalized = [...new Set(permissionCodes)];
    if (normalized.length !== permissionCodes.length) {
      throw new BadRequestException('权限码无效');
    }
    for (const permissionCode of normalized) {
      if (!Object.values(EnterprisePermissionCode).includes(permissionCode)) {
        throw new BadRequestException('权限码无效');
      }
    }
    return normalized;
  }
}

function mapEnterpriseRole(role: RbacRoleRecord): EnterpriseRoleDto {
  return {
    roleId: role.roleId,
    roleName: role.roleName,
    memberCount: role.memberCount,
    menuScopeLabel: role.menuScopeLabel ?? '',
    dataScopeLabel: role.dataScopeLabel ?? role.scopeLabel ?? '',
    statusLabel: role.statusLabel ?? (role.roleStatus === 'disabled' ? '停用' : '启用'),
    permissionCodes: role.permissionCodes as EnterprisePermissionCode[],
    updatedAtLabel: role.updatedAtLabel,
    isSystemPreset: !role.companyId,
  };
}
