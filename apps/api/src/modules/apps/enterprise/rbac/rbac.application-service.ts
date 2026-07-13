import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EnterprisePermissionCode,
} from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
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
import { EnterpriseAccountPrismaRepository } from './enterprise-account.prisma-repository';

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
    @Inject(EnterpriseAccountPrismaRepository)
    private readonly accountRepository: EnterpriseAccountPrismaRepository | null = null,
  ) {}

  async createAccount(input: import('./rbac.dto').EnterpriseAccountCreateDto, requestContext: RequestContext) {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw new Error('Enterprise request context is required');
    }
    if (!this.accountRepository) throw new Error('Enterprise account Prisma repository is not configured');
    try {
      return await this.accountRepository.create({ ...input, name: input.name.trim(), phone: input.phone.trim(), companyId: requestContext.actor.companyId });
    } catch (error) {
      if (error && typeof error === 'object' && (error as { code?: string }).code === 'P2002') throw new ConflictException('手机号已存在');
      throw error;
    }
  }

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
