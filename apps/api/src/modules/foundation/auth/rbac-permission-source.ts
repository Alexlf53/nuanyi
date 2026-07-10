import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PermissionDefinition,
  PlatformPermissionCode,
  PlatformRoleCode,
  enterpriseRoleDefinitions,
  platformPermissionDefinitions,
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
  scopeLabel?: string;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
  statusLabel?: string;
  permissionCodes: RbacPermissionCode[];
  updatedAtLabel: string;
}

export interface RbacPermissionSourcePort {
  listRoles(surface: RbacPermissionSurface): Promise<RbacRoleRecord[]>;
  getRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null>;
  saveRolePermissions(
    surface: RbacPermissionSurface,
    roleId: string,
    permissionCodes: readonly RbacPermissionCode[],
  ): Promise<RbacRoleRecord | null>;
}

interface RbacPrismaClient {
  rbacPermission: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
  rbacRole: {
    findMany(args: Record<string, unknown>): Promise<RbacRoleRow[]>;
    findFirst(args: Record<string, unknown>): Promise<RbacRoleRow | null>;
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
  memberCount: number;
  scopeLabel: string | null;
  menuScopeLabel: string | null;
  dataScopeLabel: string | null;
  statusLabel: string | null;
  rolePermissions: Array<{ permissionCode: RbacPermissionCode }>;
}

const enterprisePermissionDefinitions = Object.fromEntries(
  Object.values(EnterprisePermissionCode).map((code) => [
    code,
    {
      code,
      name: code,
      type: 'button',
      description: code,
    },
  ]),
) as Record<EnterprisePermissionCode, PermissionDefinition<EnterprisePermissionCode>>;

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

  async listRoles(surface: RbacPermissionSurface): Promise<RbacRoleRecord[]> {
    return [...this.roles.values()].filter((role) => getSurfaceByRoleId(role.roleId) === surface);
  }

  async getRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null> {
    return this.roles.get(roleKey(surface, roleId)) ?? null;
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
}

export class PrismaRbacPermissionSource implements RbacPermissionSourcePort {
  constructor(private readonly prisma: RbacPrismaClient) {}

  async listRoles(surface: RbacPermissionSurface): Promise<RbacRoleRecord[]> {
    await this.ensureDefaults(surface);
    const rows = await this.prisma.rbacRole.findMany({
      where: { surface },
      include: { rolePermissions: true },
      orderBy: { createdAt: 'asc' },
    });

    return rows.map(mapRoleRow);
  }

  async getRole(surface: RbacPermissionSurface, roleId: string): Promise<RbacRoleRecord | null> {
    await this.ensureDefaults(surface);
    const row = await this.prisma.rbacRole.findFirst({
      where: { surface, code: roleId },
      include: { rolePermissions: true },
    });

    return row ? mapRoleRow(row) : null;
  }

  async saveRolePermissions(
    surface: RbacPermissionSurface,
    roleId: string,
    permissionCodes: readonly RbacPermissionCode[],
  ): Promise<RbacRoleRecord | null> {
    await this.ensureDefaults(surface);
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

  private async ensureDefaults(surface: RbacPermissionSurface) {
    const permissions = surface === 'platform'
      ? Object.values(platformPermissionDefinitions)
      : Object.values(enterprisePermissionDefinitions);
    const roles = surface === 'platform'
      ? Object.values(platformRoleDefinitions)
      : Object.values(enterpriseRoleDefinitions);

    await this.prisma.$transaction(async (tx) => {
      for (const permission of permissions) {
        await tx.rbacPermission.upsert({
          where: { code: permission.code },
          create: {
            code: permission.code,
            surface,
            name: permission.name,
            type: permission.type,
            description: permission.description,
          },
          update: {
            surface,
            name: permission.name,
            type: permission.type,
            description: permission.description,
          },
        });
      }
      for (const role of roles) {
        const roleId = roleKey(surface, role.roleId);
        await tx.rbacRole.upsert({
          where: { id: roleId },
          create: {
            id: roleId,
            surface,
            code: role.roleId,
            name: role.roleName,
            memberCount: role.memberCount,
            scopeLabel: role.scopeLabel ?? null,
            menuScopeLabel: role.menuScopeLabel ?? null,
            dataScopeLabel: role.dataScopeLabel ?? null,
            statusLabel: role.statusLabel ?? null,
            rolePermissions: {
              create: role.permissionCodes.map((permissionCode) => ({ permissionCode })),
            },
          },
          update: {
            name: role.roleName,
            memberCount: role.memberCount,
            scopeLabel: role.scopeLabel ?? null,
            menuScopeLabel: role.menuScopeLabel ?? null,
            dataScopeLabel: role.dataScopeLabel ?? null,
            statusLabel: role.statusLabel ?? null,
          },
        });
      }
    });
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
    rbacPermission?: unknown;
    rbacRole?: unknown;
    rbacRolePermission?: unknown;
    $transaction?: unknown;
  };

  if (
    typeof candidate.$transaction === 'function' &&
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
  scopeLabel?: string;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
  statusLabel?: string;
  permissionCodes: readonly RbacPermissionCode[];
}): RbacRoleRecord {
  return {
    roleId: role.roleId,
    roleName: role.roleName,
    memberCount: role.memberCount,
    scopeLabel: role.scopeLabel,
    menuScopeLabel: role.menuScopeLabel,
    dataScopeLabel: role.dataScopeLabel,
    statusLabel: role.statusLabel,
    permissionCodes: [...role.permissionCodes],
    updatedAtLabel: '刚刚',
  };
}

function mapRoleRow(row: RbacRoleRow): RbacRoleRecord {
  return {
    roleId: row.code,
    roleName: row.name,
    memberCount: row.memberCount,
    scopeLabel: row.scopeLabel ?? undefined,
    menuScopeLabel: row.menuScopeLabel ?? undefined,
    dataScopeLabel: row.dataScopeLabel ?? undefined,
    statusLabel: row.statusLabel ?? undefined,
    permissionCodes: row.rolePermissions.map((item) => item.permissionCode).sort(),
    updatedAtLabel: '刚刚',
  };
}

function roleKey(surface: RbacPermissionSurface, roleId: string): string {
  return `${surface}:${roleId}`;
}

function getSurfaceByRoleId(roleId: RbacRoleCode): RbacPermissionSurface {
  return Object.values(PlatformRoleCode).includes(roleId as PlatformRoleCode) ? 'platform' : 'enterprise';
}

function hasUpsertDelegate(value: unknown): value is { upsert(args: Record<string, unknown>): Promise<unknown> } {
  return Boolean(value) && typeof value === 'object' && typeof (value as { upsert?: unknown }).upsert === 'function';
}

function hasRbacRoleDelegate(value: unknown): value is RbacPrismaClient['rbacRole'] {
  return (
    hasUpsertDelegate(value) &&
    typeof (value as { findMany?: unknown }).findMany === 'function' &&
    typeof (value as { findFirst?: unknown }).findFirst === 'function'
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
