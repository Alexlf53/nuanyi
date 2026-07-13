import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EnterprisePermissionCode,
} from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { RequestContext } from '../../../foundation/auth/request-context';
import {
  InMemoryRbacPermissionSource,
  RBAC_PERMISSION_SOURCE,
  RbacPermissionSourcePort,
} from '../../../foundation/auth/rbac-permission-source';
import type {
  EnterpriseAccountListDto,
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
    if (!await this.rbacPermissionSource.getRole('enterprise', input.roleCode)) {
      throw new NotFoundException('角色不存在');
    }
    try {
      return await this.accountRepository.create({ ...input, name: input.name.trim(), phone: input.phone.trim(), companyId: requestContext.actor.companyId });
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

  async listRoles(): Promise<EnterpriseRoleListDto> {
    return { items: await this.rbacPermissionSource.listRoles('enterprise') as EnterpriseRoleDto[] };
  }

  async saveRole(
    roleId: string,
    permissionCodes: EnterprisePermissionCode[],
    requestContext: RequestContext,
  ): Promise<EnterpriseRoleDto> {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw new Error('Enterprise request context is required');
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
    return role;
  }
}
