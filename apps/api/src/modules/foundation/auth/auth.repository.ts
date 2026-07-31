import { randomUUID, scryptSync } from 'node:crypto';
import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  enterpriseAdminPermissions,
} from '@nuanyi/shared-kernel';
import { PrismaService } from '../database/prisma.service';
import {
  ActiveAdminCurrentAuthAccountRecord,
  AuthAccountRecord,
  AuthRepositoryPort,
  AuthScene,
  AuthSessionRecord,
  AuthSurface,
  AuthVerificationCodeRecord,
  EnterpriseCurrentAuthIdentityRecord,
} from './auth.contracts';

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString('hex');
}

type DevEnterpriseRoleBindingFixture = {
  companyId: string;
  roleBindings: Array<{
    roleId: EnterpriseRoleCode;
    permissionCodes: EnterprisePermissionCode[];
  }>;
};

const DEV_ENTERPRISE_ROLE_BINDING_FIXTURES = new Map<string, DevEnterpriseRoleBindingFixture>([
  ['enterprise-account-enterprise-demo-1', {
    companyId: 'company-demo-1',
    roleBindings: [{
      roleId: EnterpriseRoleCode.Admin,
      permissionCodes: [...enterpriseAdminPermissions],
    }],
  }],
]);

export class AuthRepository implements AuthRepositoryPort {
  private readonly accounts = new Map<string, AuthAccountRecord>();
  private readonly sessions = new Map<string, AuthSessionRecord>();
  private readonly codes = new Map<string, AuthVerificationCodeRecord>();

  constructor(private readonly prisma: PrismaService | null = null) {
    this.seed();
  }

  async findAccountByPhone(surface: AuthSurface, phone: string) {
    if (this.hasDatabase()) {
      const account = await this.prisma!.authAccount.findFirst({
        where: { surface, phone },
        orderBy: { createdAt: 'asc' },
      });
      return account ? toAccount(account) : null;
    }
    return [...this.accounts.values()].find((item) => item.surface === surface && item.phone === phone) ?? null;
  }

  async findActiveMiniappAccount(accountId: string, userId: string) {
    if (this.hasDatabase()) {
      const account = await this.prisma!.authAccount.findFirst({ where: { id: accountId, surface: 'miniapp', userId, status: 'active' } });
      return account ? toAccount(account) : null;
    }
    const account = this.accounts.get(accountId);
    return account?.surface === 'miniapp' && account.userId === userId && account.status === 'active' ? account : null;
  }

  async findOrCreateMiniappAccount(phone: string): Promise<{ account: AuthAccountRecord; created: boolean }> {
    const existing = await this.findAccountByPhone('miniapp', phone);
    if (existing) return { account: existing, created: false };

    const accountKey = `miniapp-sms-${phone}`;
    if (this.hasDatabase()) {
      try {
        const account = await this.prisma!.authAccount.create({
          data: {
            surface: 'miniapp', accountKey, phone,
            // Empty values explicitly represent an account without password login configured.
            passwordHash: '', passwordSalt: '', status: 'active',
            userId: `miniapp-user-${phone}`, mustChangePassword: false,
          },
        });
        return { account: toAccount(account), created: true };
      } catch (error) {
        const concurrent = await this.findAccountByPhone('miniapp', phone);
        if (concurrent) return { account: concurrent, created: false };
        throw error;
      }
    }

    const account: AuthAccountRecord = {
      id: `miniapp-account-sms-${phone}`, surface: 'miniapp', accountKey, phone,
      passwordHash: '', passwordSalt: '', status: 'active', userId: `miniapp-user-${phone}`,
      mustChangePassword: false,
    };
    this.accounts.set(account.id, account);
    return { account, created: true };
  }

  async findAdminAccountByCredential(credential: string) {
    if (this.hasDatabase()) {
      const account = await this.prisma!.authAccount.findFirst({
        where: {
          surface: 'admin',
          OR: [{ phone: credential }, { accountKey: credential }],
        },
        orderBy: { createdAt: 'asc' },
      });
      return account ? toAccount(account) : null;
    }
    return [...this.accounts.values()].find(
      (item) => item.surface === 'admin' && (item.phone === credential || item.accountKey === credential),
    ) ?? null;
  }

  async findActiveAdminAccount(accountId: string) {
    if (this.hasDatabase()) {
      const account = await this.prisma!.authAccount.findFirst({
        where: { id: accountId, surface: 'admin', status: 'active' },
      });
      return account ? toAccount(account) : null;
    }
    const account = this.accounts.get(accountId);
    return account?.surface === 'admin' && account.status === 'active' ? account : null;
  }

  async findActiveAdminCurrentAuthAccount(accountId: string): Promise<ActiveAdminCurrentAuthAccountRecord | null> {
    if (this.hasDatabase()) {
      const account = await this.prisma!.authAccount.findFirst({
        where: { id: accountId, surface: 'admin', status: 'active', NOT: { displayName: null } },
      });
      return account ? toActiveAdminCurrentAuthAccount(account) : null;
    }
    const account = this.accounts.get(accountId);
    if (!account || account.surface !== 'admin' || account.status !== 'active' || !account.displayName) {
      return null;
    }
    return {
      ...account,
      surface: 'admin',
      status: 'active',
      displayName: account.displayName,
    };
  }

  async findEnterpriseCurrentIdentity(
    accountId: string,
    companyId: string,
  ): Promise<EnterpriseCurrentAuthIdentityRecord | null> {
    if (this.hasDatabase()) {
      const account = await this.prisma!.authAccount.findFirst({
        where: { id: accountId, surface: 'enterprise', companyId, status: 'active' },
        select: {
          id: true,
          companyId: true,
          displayName: true,
          registeredCompanyName: true,
          certifiedCompanyName: true,
        },
      });
      if (!account?.companyId || !account.displayName) return null;
      const onboarding = await this.prisma!.companyOnboardingAuditTask.findUnique({
        where: { companyId: account.companyId },
        select: { companyName: true },
      });
      const companyName = onboarding?.companyName
        ?? account.certifiedCompanyName
        ?? account.registeredCompanyName;
      if (!companyName) return null;
      return {
        accountId: account.id,
        accountName: account.displayName,
        companyId: account.companyId,
        companyName,
      };
    }

    const account = this.accounts.get(accountId);
    if (
      !account ||
      account.surface !== 'enterprise' ||
      account.companyId !== companyId ||
      account.status !== 'active' ||
      !account.displayName
    ) {
      return null;
    }
    const companyName = account.certifiedCompanyName ?? account.registeredCompanyName;
    if (!companyName) return null;
    return {
      accountId: account.id,
      accountName: account.displayName,
      companyId,
      companyName,
    };
  }

  async saveVerificationCode(code: AuthVerificationCodeRecord) {
    this.codes.set(code.id, code);
    return code;
  }

  async getLatestVerificationCode(surface: AuthSurface, scene: AuthScene, phone: string) {
    return [...this.codes.values()]
      .filter((item) => item.surface === surface && item.scene === scene && item.phone === phone)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] ?? null;
  }

  async consumeVerificationCode(id: string, consumedAt: string) {
    const current = this.codes.get(id);
    if (current) {
      this.codes.set(id, { ...current, consumedAt });
    }
  }

  async updatePassword(surface: AuthSurface, accountId: string, passwordHash: string, passwordSalt: string) {
    if (this.hasDatabase()) {
      await this.prisma!.authAccount.update({ where: { id: accountId }, data: { passwordHash, passwordSalt, mustChangePassword: false } });
    }
    const current = this.accounts.get(accountId);
    if (current) {
      this.accounts.set(accountId, { ...current, passwordHash, passwordSalt, mustChangePassword: false });
    }
  }

  async consumePasswordChangePrompt(accountId: string) {
    if (this.hasDatabase()) {
      const result = await this.prisma!.authAccount.updateMany({
        where: { id: accountId, mustChangePassword: true },
        data: { mustChangePassword: false },
      });
      return result.count > 0;
    }
    const current = this.accounts.get(accountId);
    if (!current?.mustChangePassword) return false;
    this.accounts.set(accountId, { ...current, mustChangePassword: false });
    return true;
  }

  async deleteSessionsForAccount(accountId: string) {
    for (const [token, session] of this.sessions) {
      if (session.accountId === accountId) this.sessions.delete(token);
    }
    if (this.hasDatabase()) {
      await this.prisma!.authSession.deleteMany({ where: { accountId } });
    }
  }

  async saveSession(session: AuthSessionRecord) {
    if (this.hasDatabase()) {
      await this.prisma!.authSession.upsert({ where: { token: session.token }, create: session, update: session });
      return;
    }
    this.sessions.set(session.token, session);
  }

  async getSession(token: string) {
    if (!this.hasDatabase()) return this.sessions.get(token) ?? null;
    const session = await this.prisma!.authSession.findUnique({ where: { token } });
    return session ? toSession(session) : null;
  }

  getSessionSync(token: string) {
    return this.sessions.get(token) ?? null;
  }

  async getEnterpriseRuntimeAccess(accountId: string, companyId: string): Promise<{ roles: EnterpriseRoleCode[]; permissions: EnterprisePermissionCode[] } | null> {
    if (!this.hasDatabase()) {
      const account = this.accounts.get(accountId);
      if (!account || account.surface !== 'enterprise' || account.companyId !== companyId) {
        return account && account.surface === 'enterprise' && account.companyId === companyId
          ? { roles: [], permissions: [] }
          : null;
      }
      const fixture = DEV_ENTERPRISE_ROLE_BINDING_FIXTURES.get(accountId);

      if (!fixture || fixture.companyId !== companyId) {
        return { roles: [], permissions: [] };
      }

      return {
        roles: fixture.roleBindings.map((binding) => binding.roleId),
        permissions: [...new Set(fixture.roleBindings.flatMap((binding) => binding.permissionCodes))],
      };
    }

    const account = await this.prisma!.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId, status: 'active' },
      select: {
        roleBindings: {
          where: {
            role: {
              surface: 'enterprise',
              AND: [
                { status: 'active' },
                { OR: [{ companyId: null }, { companyId }] },
              ],
            },
          },
          select: {
            role: {
              select: {
                code: true,
                rolePermissions: {
                  select: {
                    permissionCode: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!account) {
      return null;
    }

    const roles = [...new Set(account.roleBindings.map((item) => item.role.code).filter(isEnterpriseRoleCode))];
    const permissions = [...new Set(
      account.roleBindings.flatMap((item) => item.role.rolePermissions.map((permission) => permission.permissionCode)).filter(isEnterprisePermissionCode),
    )];

    return { roles, permissions };
  }

  hasPersistentSessionStore() { return Boolean(this.prisma && process.env.DATABASE_URL); }

  private hasDatabase() { return this.hasPersistentSessionStore(); }

  private seed() {
    const seedAccount = (input: Omit<AuthAccountRecord, 'id' | 'passwordHash' | 'passwordSalt'> & { password: string }) => {
      const salt = `${input.surface}-salt`;
      const id = `${input.surface}-account-${input.accountKey}`;
      this.accounts.set(id, {
        id,
        surface: input.surface,
        accountKey: input.accountKey,
        phone: input.phone,
        passwordHash: hashPassword(input.password, salt),
        passwordSalt: salt,
        status: input.status,
        companyId: input.companyId,
        userId: input.userId,
        roleCode: input.roleCode,
        displayName: input.displayName,
        registeredCompanyName: input.registeredCompanyName,
        certifiedCompanyName: input.certifiedCompanyName,
      });
    };

    seedAccount({
      surface: 'enterprise',
      accountKey: 'enterprise-demo-1',
      phone: '13812345678',
      password: '123456',
      status: 'active',
      companyId: 'company-demo-1',
      registeredCompanyName: '暖益演示企业',
      certifiedCompanyName: '暖益演示企业',
      roleCode: EnterpriseRoleCode.Admin,
      displayName: '企业演示账号',
    });
    seedAccount({
      surface: 'admin',
      accountKey: 'admin-demo-1',
      phone: '13912345678',
      password: '123456',
      status: 'active',
      displayName: '平台演示账号',
    });
    seedAccount({
      surface: 'miniapp',
      accountKey: 'miniapp-user-demo-1',
      phone: '13712345678',
      password: '123456',
      status: 'active',
      userId: 'user-demo-1',
      displayName: '小程序演示账号',
    });
    if (process.env.NODE_ENV !== 'production') {
      seedAccount({
        surface: 'miniapp',
        accountKey: 'miniapp-user-local-15967110540',
        phone: '15967110540',
        password: '123456',
        status: 'active',
        userId: 'user-demo-1',
        displayName: '本地求职者账号',
      });
    }
  }
}

type AuthAccountDatabaseRow = {
  id: string;
  surface: string;
  accountKey: string;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  status: string;
  companyId: string | null;
  userId: string | null;
  roleCode: string | null;
  mustChangePassword: boolean;
  displayName: string | null;
  registeredCompanyName: string | null;
  certifiedCompanyName: string | null;
};

type AuthSessionDatabaseRow = {
  token: string;
  surface: string;
  accountId: string;
  companyId: string | null;
  userId: string | null;
  mustChangePassword: boolean;
};

function toAccount(row: AuthAccountDatabaseRow): AuthAccountRecord {
  return { id: row.id, surface: row.surface as AuthSurface, accountKey: row.accountKey, phone: row.phone, passwordHash: row.passwordHash, passwordSalt: row.passwordSalt, status: row.status as AuthAccountRecord['status'], companyId: row.companyId ?? undefined, userId: row.userId ?? undefined, roleCode: row.roleCode ?? undefined, mustChangePassword: row.mustChangePassword, displayName: row.displayName ?? undefined, registeredCompanyName: row.registeredCompanyName ?? undefined, certifiedCompanyName: row.certifiedCompanyName ?? undefined };
}

function toActiveAdminCurrentAuthAccount(row: AuthAccountDatabaseRow): ActiveAdminCurrentAuthAccountRecord {
  if (!row.displayName) {
    throw new Error(`Active admin current auth account ${row.id} is missing displayName`);
  }
  return {
    ...toAccount(row),
    surface: 'admin',
    status: 'active',
    displayName: row.displayName,
  };
}

function toSession(row: AuthSessionDatabaseRow): AuthSessionRecord {
  return { token: row.token, surface: row.surface as AuthSurface, accountId: row.accountId, companyId: row.companyId ?? undefined, userId: row.userId ?? undefined, mustChangePassword: row.mustChangePassword };
}

function isEnterpriseRoleCode(value: string): value is EnterpriseRoleCode {
  return Object.values(EnterpriseRoleCode).includes(value as EnterpriseRoleCode);
}

function isEnterprisePermissionCode(value: string): value is EnterprisePermissionCode {
  return Object.values(EnterprisePermissionCode).includes(value as EnterprisePermissionCode);
}

export function createVerificationCodeRecord(surface: AuthSurface, scene: AuthScene, phone: string, code: string): AuthVerificationCodeRecord {
  const createdAt = new Date().toISOString();
  return {
    id: randomUUID(),
    surface,
    scene,
    phone,
    code,
    createdAt,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  };
}

export function createPasswordHash(password: string) {
  const salt = randomUUID();
  return {
    passwordSalt: salt,
    passwordHash: hashPassword(password, salt),
  };
}

export function verifyPassword(password: string, account: AuthAccountRecord) {
  return hashPassword(password, account.passwordSalt) === account.passwordHash;
}
