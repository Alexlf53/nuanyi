import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
  enterpriseRoleDefinitions,
  platformRoleDefinitions,
} from '@nuanyi/shared-kernel';

export const RBAC_PERMISSION_SOURCE = Symbol('RBAC_PERMISSION_SOURCE');

export type RbacPermissionSurface = 'platform' | 'enterprise';
export type RbacRoleCode = PlatformRoleCode | EnterpriseRoleCode;
export type RbacPermissionCode = PlatformPermissionCode | EnterprisePermissionCode;

export interface RbacRoleRecord {
  roleId: RbacRoleCode;
  roleName: string;
  memberCount: number;
  protected: boolean;
  roleStatus: 'active' | 'disabled';
  scopeLabel?: string;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
  statusLabel?: string;
  permissionCodes: RbacPermissionCode[];
  updatedAtLabel: string;
  companyId?: string;
}

export interface RbacPermissionSourcePort {
  listRoles(surface: RbacPermissionSurface, companyId?: string): Promise<RbacRoleRecord[]>;
  listRolesPage(input: {
    surface: RbacPermissionSurface;
    companyId?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: RbacRoleRecord[]; totalItems: number }>;
  getRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null>;
  listActiveRolesForAccount(input: {
    surface: RbacPermissionSurface;
    accountId: string;
    companyId?: string;
  }): Promise<RbacRoleRecord[]>;
  saveRolePermissions(
    surface: RbacPermissionSurface,
    roleId: string,
    permissionCodes: readonly RbacPermissionCode[],
  ): Promise<RbacRoleRecord | null>;
  updateRoleProfile(
    surface: RbacPermissionSurface,
    roleId: string,
    input: {
      roleName: string;
      permissionCodes: readonly RbacPermissionCode[];
      scopeLabel?: string;
    },
  ): Promise<RbacRoleRecord | null>;
  createRole(
    surface: RbacPermissionSurface,
    input: {
      roleId: string;
      roleName: string;
      permissionCodes: readonly RbacPermissionCode[];
      scopeLabel?: string;
      companyId?: string;
    },
  ): Promise<RbacRoleRecord>;
  updateRoleStatus(
    surface: RbacPermissionSurface,
    roleId: string,
    roleStatus: 'active' | 'disabled',
  ): Promise<RbacRoleRecord | null>;
  deleteRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null>;
}

interface RbacPrismaClient {
  authAccount: {
    findFirst(args: Record<string, unknown>): Promise<RbacAuthAccountRow | null>;
  };
  rbacPermission: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
  rbacRole: {
    create(args: Record<string, unknown>): Promise<unknown>;
    update(args: Record<string, unknown>): Promise<unknown>;
    delete(args: Record<string, unknown>): Promise<unknown>;
    findMany(args: Record<string, unknown>): Promise<RbacRoleRow[]>;
    findFirst(args: Record<string, unknown>): Promise<RbacRoleRow | null>;
    count(args: Record<string, unknown>): Promise<number>;
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
  rbacRolePermission: {
    deleteMany(args: Record<string, unknown>): Promise<unknown>;
    createMany(args: Record<string, unknown>): Promise<unknown>;
  };
  $transaction<T>(callback: (tx: RbacPrismaClient) => Promise<T>): Promise<T>;
}

interface RbacRoleRow {
  id: string;
  surface: RbacPermissionSurface;
  code: RbacRoleCode;
  name: string;
  status: string;
  memberCount: number;
  scopeLabel: string | null;
  menuScopeLabel: string | null;
  dataScopeLabel: string | null;
  statusLabel: string | null;
  companyId: string | null;
  rolePermissions: Array<{ permissionCode: RbacPermissionCode }>;
}

interface RbacAuthAccountRow {
  id: string;
  companyId: string | null;
  roleBindings: Array<{
    role: RbacRoleRow;
  }>;
}

export class InMemoryRbacPermissionSource implements RbacPermissionSourcePort {
  private readonly roles = new Map<string, RbacRoleRecord>();

  constructor() {
    for (const role of Object.values(platformRoleDefinitions)) {
      this.roles.set(roleKey('platform', role.roleId), toRoleRecord(role));
    }
    for (const role of Object.values(enterpriseRoleDefinitions)) {
      this.roles.set(roleKey('enterprise', role.roleId), toRoleRecord(role));
    }
  }

  async listRoles(surface: RbacPermissionSurface, companyId?: string): Promise<RbacRoleRecord[]> {
    return [...this.roles.values()].filter(
      (role) => getSurfaceByRoleId(role.roleId) === surface && (!companyId || !role.companyId || role.companyId === companyId),
    );
  }

  async listRolesPage(input: {
    surface: RbacPermissionSurface;
    companyId?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: RbacRoleRecord[]; totalItems: number }> {
    const items = (await this.listRoles(input.surface, input.companyId))
      .filter((role) => !input.keyword || role.roleId.includes(input.keyword) || role.roleName.includes(input.keyword))
      .slice((input.page - 1) * input.pageSize, input.page * input.pageSize);
    const totalItems = (await this.listRoles(input.surface, input.companyId))
      .filter((role) => !input.keyword || role.roleId.includes(input.keyword) || role.roleName.includes(input.keyword)).length;
    return { items, totalItems };
  }

  async getRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null> {
    return this.roles.get(roleKey(surface, roleId)) ?? null;
  }

  async listActiveRolesForAccount(input: {
    surface: RbacPermissionSurface;
    accountId: string;
    companyId?: string;
  }): Promise<RbacRoleRecord[]> {
    if (input.surface === 'platform' && input.accountId === 'admin-account-admin-demo-1') {
      return [this.roles.get(roleKey('platform', PlatformRoleCode.PlatformAdmin))]
        .filter((role): role is RbacRoleRecord => Boolean(role));
    }

    if (
      input.surface === 'enterprise' &&
      input.accountId === 'enterprise-account-enterprise-demo-1' &&
      input.companyId === 'company-demo-1'
    ) {
      return [this.roles.get(roleKey('enterprise', EnterpriseRoleCode.Admin))]
        .filter((role): role is RbacRoleRecord => Boolean(role));
    }

    return [];
  }

  async saveRolePermissions(
    surface: RbacPermissionSurface,
    roleId: string,
    permissionCodes: readonly RbacPermissionCode[],
  ): Promise<RbacRoleRecord | null> {
    const role = this.roles.get(roleKey(surface, roleId));
    if (!role) {
      return null;
    }

    const updated = {
      ...role,
      permissionCodes: [...permissionCodes],
      updatedAtLabel: '刚刚',
    };
    this.roles.set(roleKey(surface, roleId), updated);

    return updated;
  }

  async updateRoleProfile(
    surface: RbacPermissionSurface,
    roleId: string,
    input: {
      roleName: string;
      permissionCodes: readonly RbacPermissionCode[];
      scopeLabel?: string;
    },
  ): Promise<RbacRoleRecord | null> {
    const role = this.roles.get(roleKey(surface, roleId));
    if (!role) {
      return null;
    }

    const updated = {
      ...role,
      roleName: input.roleName,
      scopeLabel: input.scopeLabel,
      permissionCodes: [...input.permissionCodes],
      updatedAtLabel: '刚刚',
    };
    this.roles.set(roleKey(surface, roleId), updated);
    return updated;
  }

  async createRole(
    surface: RbacPermissionSurface,
    input: {
      roleId: string;
      roleName: string;
      permissionCodes: readonly RbacPermissionCode[];
      scopeLabel?: string;
      companyId?: string;
    },
  ): Promise<RbacRoleRecord> {
    const created: RbacRoleRecord = {
      roleId: input.roleId as RbacRoleCode,
      roleName: input.roleName,
      memberCount: 0,
      protected: false,
      roleStatus: 'active',
      scopeLabel: input.scopeLabel,
      statusLabel: '启用',
      permissionCodes: [...input.permissionCodes],
      updatedAtLabel: '刚刚',
      companyId: input.companyId,
    };
    this.roles.set(roleKey(surface, input.roleId), created);
    return created;
  }

  async updateRoleStatus(
    surface: RbacPermissionSurface,
    roleId: string,
    roleStatus: 'active' | 'disabled',
  ): Promise<RbacRoleRecord | null> {
    const role = this.roles.get(roleKey(surface, roleId));
    if (!role) {
      return null;
    }

    const updated = {
      ...role,
      roleStatus,
      statusLabel: roleStatus === 'disabled' ? '停用' : '启用',
      updatedAtLabel: '刚刚',
    };
    this.roles.set(roleKey(surface, roleId), updated);
    return updated;
  }

  async deleteRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null> {
    const role = this.roles.get(roleKey(surface, roleId));
    if (!role) {
      return null;
    }
    this.roles.delete(roleKey(surface, roleId));
    return role;
  }
}

export class PrismaRbacPermissionSource implements RbacPermissionSourcePort {
  constructor(private readonly prisma: RbacPrismaClient) {}

  async listRoles(surface: RbacPermissionSurface, companyId?: string): Promise<RbacRoleRecord[]> {
    const rows = await this.prisma.rbacRole.findMany({
      where: {
        surface,
        ...(surface === 'enterprise' && companyId ? { OR: [{ companyId: null }, { companyId }] } : {}),
      },
      include: { rolePermissions: true },
      orderBy: { createdAt: 'asc' },
    });

    return rows.map(mapRoleRow);
  }

  async listRolesPage(input: {
    surface: RbacPermissionSurface;
    companyId?: string;
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: RbacRoleRecord[]; totalItems: number }> {
    const where = {
      surface: input.surface,
      ...(input.surface === 'enterprise' && input.companyId ? { OR: [{ companyId: null }, { companyId: input.companyId }] } : {}),
      ...(input.keyword ? {
        AND: [{
          OR: [
            { code: { contains: input.keyword, mode: 'insensitive' as const } },
            { name: { contains: input.keyword, mode: 'insensitive' as const } },
          ],
        }],
      } : {}),
    };
    const [rows, totalItems] = await Promise.all([
      this.prisma.rbacRole.findMany({
        where,
        include: { rolePermissions: true },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
      }),
      this.prisma.rbacRole.count({ where }),
    ]);
    return { items: rows.map(mapRoleRow), totalItems };
  }

  async getRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null> {
    const row = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });

    return row ? mapRoleRow(row) : null;
  }

  async listActiveRolesForAccount(input: {
    surface: RbacPermissionSurface;
    accountId: string;
    companyId?: string;
  }): Promise<RbacRoleRecord[]> {
    const account = await this.prisma.authAccount.findFirst({
      where: {
        id: input.accountId,
        surface: mapRoleSurfaceToAccountSurface(input.surface),
        ...(input.surface === 'enterprise' ? { companyId: input.companyId ?? null } : {}),
      },
      include: {
        roleBindings: {
          where: {
            role: {
              surface: input.surface,
              AND: [
                buildActiveRoleFilter(),
                ...(input.surface === 'enterprise'
                  ? [{ OR: [{ companyId: null }, { companyId: input.companyId ?? null }] }]
                  : []),
              ],
            },
          },
          include: {
            role: {
              include: {
                rolePermissions: true,
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!account) {
      return [];
    }
    return account.roleBindings
      .map((binding) => binding.role)
      .filter((role) => role.surface === input.surface && (input.surface !== 'enterprise' || !role.companyId || role.companyId === input.companyId))
      .sort((left, right) => left.code.localeCompare(right.code))
      .map(mapRoleRow);
  }

  async saveRolePermissions(
    surface: RbacPermissionSurface,
    roleId: string,
    permissionCodes: readonly RbacPermissionCode[],
  ): Promise<RbacRoleRecord | null> {
    const role = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });
    if (!role) {
      return null;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rbacRolePermission.deleteMany({ where: { roleId: role.id } });
      await tx.rbacRolePermission.createMany({
        data: permissionCodes.map((permissionCode) => ({
          roleId: role.id,
          permissionCode,
        })),
      });
    });

    const updated = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });

    return updated ? mapRoleRow(updated) : null;
  }

  async updateRoleProfile(
    surface: RbacPermissionSurface,
    roleId: string,
    input: {
      roleName: string;
      permissionCodes: readonly RbacPermissionCode[];
      scopeLabel?: string;
    },
  ): Promise<RbacRoleRecord | null> {
    const role = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });
    if (!role) {
      return null;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rbacRole.update({
        where: { id: role.id },
        data: {
          name: input.roleName,
          scopeLabel: input.scopeLabel ?? null,
        },
      });
      await tx.rbacRolePermission.deleteMany({ where: { roleId: role.id } });
      if (input.permissionCodes.length > 0) {
        await tx.rbacRolePermission.createMany({
          data: input.permissionCodes.map((permissionCode) => ({
            roleId: role.id,
            permissionCode,
          })),
        });
      }
    });

    const updated = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });

    return updated ? mapRoleRow(updated) : null;
  }

  async createRole(
    surface: RbacPermissionSurface,
    input: {
      roleId: string;
      roleName: string;
      permissionCodes: readonly RbacPermissionCode[];
      scopeLabel?: string;
      companyId?: string;
    },
  ): Promise<RbacRoleRecord> {
    const created = await this.prisma.$transaction(async (tx) => {
      const roleId = `${surface}:${input.roleId}`;
      await tx.rbacRole.create({
        data: {
          id: roleId,
          surface,
          code: input.roleId,
          name: input.roleName,
          memberCount: 0,
          scopeLabel: input.scopeLabel ?? null,
          companyId: input.companyId ?? null,
          statusLabel: '启用',
          status: 'active',
        },
      });

      if (input.permissionCodes.length > 0) {
        await tx.rbacRolePermission.createMany({
          data: input.permissionCodes.map((permissionCode) => ({
            roleId,
            permissionCode,
          })),
        });
      }

      return tx.rbacRole.findFirst({
        where: { surface, code: input.roleId },
        include: { rolePermissions: true },
      });
    });

    if (!created) {
      throw new Error('Created RBAC role not found');
    }

    return mapRoleRow(created);
  }

  async updateRoleStatus(
    surface: RbacPermissionSurface,
    roleId: string,
    roleStatus: 'active' | 'disabled',
  ): Promise<RbacRoleRecord | null> {
    const role = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });
    if (!role) {
      return null;
    }

    await this.prisma.rbacRole.update({
      where: { id: role.id },
      data: { status: roleStatus, statusLabel: roleStatus === 'disabled' ? '停用' : '启用' },
    });

    const updated = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });

    return updated ? mapRoleRow(updated) : null;
  }

  async deleteRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null> {
    const role = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });
    if (!role) {
      return null;
    }

    await this.prisma.rbacRole.delete({ where: { id: role.id } });
    return mapRoleRow(role);
  }

}

export function createRbacPermissionSourceProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): RbacPermissionSourcePort {
  if (!env.DATABASE_URL?.trim()) {
    return new InMemoryRbacPermissionSource();
  }

  const client = createRbacPrismaClientFromUnknown(prisma);
  if (!client) {
    throw new Error('RBAC Prisma delegates are incomplete');
  }

  return new PrismaRbacPermissionSource(client);
}

function createRbacPrismaClientFromUnknown(value: unknown): RbacPrismaClient | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as {
    authAccount?: unknown;
    rbacPermission?: unknown;
    rbacRole?: unknown;
    rbacRolePermission?: unknown;
    $transaction?: unknown;
  };

  if (
    typeof candidate.$transaction === 'function' &&
    hasAuthAccountDelegate(candidate.authAccount) &&
    hasUpsertDelegate(candidate.rbacPermission) &&
    hasRbacRoleDelegate(candidate.rbacRole) &&
    hasRolePermissionDelegate(candidate.rbacRolePermission)
  ) {
    return candidate as RbacPrismaClient;
  }

  return null;
}

function toRoleRecord(role: {
  roleId: RbacRoleCode;
  roleName: string;
  memberCount: number;
  protected?: boolean;
  scopeLabel?: string;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
  statusLabel?: string;
  roleStatus: 'active' | 'disabled';
  permissionCodes: readonly RbacPermissionCode[];
}): RbacRoleRecord {
  return {
    roleId: role.roleId,
    roleName: role.roleName,
    memberCount: role.memberCount,
    protected: role.protected ?? false,
    roleStatus: role.roleStatus,
    scopeLabel: role.scopeLabel,
    menuScopeLabel: role.menuScopeLabel,
    dataScopeLabel: role.dataScopeLabel,
    statusLabel: role.statusLabel,
    permissionCodes: [...role.permissionCodes],
    updatedAtLabel: '刚刚',
    companyId: undefined,
  };
}

function mapRoleRow(row: RbacRoleRow): RbacRoleRecord {
  return {
    roleId: row.code,
    roleName: row.name,
    memberCount: row.memberCount,
    protected: isProtectedRole(row.surface, row.code),
    roleStatus: parseRbacRoleStatus(row.status),
    scopeLabel: row.scopeLabel ?? undefined,
    menuScopeLabel: row.menuScopeLabel ?? undefined,
    dataScopeLabel: row.dataScopeLabel ?? undefined,
    statusLabel: row.statusLabel ?? undefined,
    permissionCodes: row.rolePermissions.map((item) => item.permissionCode).sort(),
    updatedAtLabel: '刚刚',
    companyId: row.companyId ?? undefined,
  };
}

export function parseRbacRoleStatus(status: string): 'active' | 'disabled' {
  if (status === 'active' || status === 'disabled') return status;
  throw new Error(`Invalid RBAC role status: ${status}`);
}

function roleKey(surface: RbacPermissionSurface, roleId: string): string {
  return `${surface}:${roleId}`;
}

function getSurfaceByRoleId(roleId: RbacRoleCode): RbacPermissionSurface {
  return Object.values(PlatformRoleCode).includes(roleId as PlatformRoleCode) ? 'platform' : 'enterprise';
}

function mapRoleSurfaceToAccountSurface(surface: RbacPermissionSurface): 'admin' | 'enterprise' {
  return surface === 'platform' ? 'admin' : 'enterprise';
}

function buildActiveRoleFilter() {
  return { status: 'active' as const };
}

function hasUpsertDelegate(value: unknown): value is { upsert(args: Record<string, unknown>): Promise<unknown> } {
  return Boolean(value) && typeof value === 'object' && typeof (value as { upsert?: unknown }).upsert === 'function';
}

function hasAuthAccountDelegate(value: unknown): value is RbacPrismaClient['authAccount'] {
  return Boolean(value) && typeof value === 'object' && typeof (value as { findFirst?: unknown }).findFirst === 'function';
}

function hasRbacRoleDelegate(value: unknown): value is RbacPrismaClient['rbacRole'] {
  return (
    hasUpsertDelegate(value) &&
    typeof (value as { create?: unknown }).create === 'function' &&
    typeof (value as { update?: unknown }).update === 'function' &&
    typeof (value as { delete?: unknown }).delete === 'function' &&
    typeof (value as { findMany?: unknown }).findMany === 'function' &&
    typeof (value as { findFirst?: unknown }).findFirst === 'function' &&
    typeof (value as { count?: unknown }).count === 'function'
  );
}

function hasRolePermissionDelegate(value: unknown): value is RbacPrismaClient['rbacRolePermission'] {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    typeof (value as { deleteMany?: unknown }).deleteMany === 'function' &&
    typeof (value as { createMany?: unknown }).createMany === 'function'
  );
}

function isProtectedRole(surface: RbacPermissionSurface, roleId: string): boolean {
  return surface === 'platform'
    ? Object.values(PlatformRoleCode).includes(roleId as PlatformRoleCode)
    : Object.values(EnterpriseRoleCode).includes(roleId as EnterpriseRoleCode);
}
