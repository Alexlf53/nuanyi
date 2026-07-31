import { randomInt, randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import {
  AdminCurrentAuthIdentityDto,
  AuthPasswordLoginErrorCode,
  EnterpriseCurrentAuthIdentityDto,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  MiniappSmsLoginResponseDto,
  PlatformPermissionCode,
  PlatformRoleCode,
  enterpriseAdminPermissions,
  PLATFORM_ROLE_PERMISSION_PRESETS,
} from '@nuanyi/shared-kernel';
import { AuthAccountRecord, AuthRepositoryPort, AuthScene, AuthSessionRecord, AuthSurface } from '../../foundation/auth/auth.contracts';
import { createPasswordHash, createVerificationCodeRecord, verifyPassword } from '../../foundation/auth/auth.repository';
import { createAuthHttpException } from '../../foundation/auth/auth-error-response';
import {
  InMemoryRbacPermissionSource,
  RbacPermissionSourcePort,
} from '../../foundation/auth/rbac-permission-source';
import { AuditLogWriterPort, InProcessAuditLogWriter } from '../../foundation/audit-log/audit-log-writer';

type AuthLoginSession = AuthSessionRecord & {
  roles: string[];
  permissions: string[];
} & { accountName?: string; registeredCompanyName?: string; certifiedCompanyName?: string };

type AdminSessionAccess = {
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
};

type EnterpriseSessionAccess = {
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
};

type MiniappSessionAccess = {
  roles: [];
  permissions: [];
};

export class AuthDomainService {
  constructor(
    private readonly repository: AuthRepositoryPort,
    private readonly rbacPermissionSource: Pick<RbacPermissionSourcePort, 'listActiveRolesForAccount'> = new InMemoryRbacPermissionSource(),
    private readonly auditLogWriter: AuditLogWriterPort = new InProcessAuditLogWriter(),
  ) {}

  async sendCode(surface: AuthSurface, scene: AuthScene, phone: string) {
    const normalizedPhone = normalizePhone(phone);
    const code = `${randomInt(100000, 999999)}`;
    const record = createVerificationCodeRecord(surface, scene, normalizedPhone, code);
    await this.repository.saveVerificationCode(record);
    return { phone: normalizedPhone, code, expiresAt: record.expiresAt };
  }

  async loginWithPassword(surface: AuthSurface, credential: string, password: string): Promise<AuthLoginSession> {
    const account = surface === 'admin'
      ? await this.repository.findAdminAccountByCredential(credential.trim())
      : await this.repository.findAccountByPhone(surface, normalizePhone(credential));
    if (!account) {
      throw createAuthHttpException(400, AuthPasswordLoginErrorCode.AccountNotFound, '账号不存在');
    }
    if (account.status !== 'active') {
      throw createAuthHttpException(400, AuthPasswordLoginErrorCode.AccountDisabled, '账号已停用');
    }
    if (!verifyPassword(password, account)) {
      throw createAuthHttpException(400, AuthPasswordLoginErrorCode.InvalidPassword, '密码错误');
    }
    return this.createSession(account);
  }

  async loginWithCode(surface: AuthSurface, phone: string, code: string): Promise<AuthLoginSession> {
    const normalizedPhone = normalizePhone(phone);
    const account = await this.repository.findAccountByPhone(surface, normalizedPhone);
    await this.verifyCode(surface, 'login', normalizedPhone, code);
    if (!account || account.status !== 'active') {
      throw new BadRequestException('手机号或验证码错误');
    }
    return this.createSession(account);
  }

  async loginMiniappWithCode(phone: string, code: string): Promise<MiniappSmsLoginResponseDto> {
    const normalizedPhone = normalizePhone(phone);
    await this.verifyCode('miniapp', 'login', normalizedPhone, code);
    const { account, created } = await this.repository.findOrCreateMiniappAccount(normalizedPhone);
    if (account.status !== 'active' || !account.userId) {
      throw new BadRequestException('手机号或验证码错误');
    }
    const session = await this.createSession(account);
    return { ...session, surface: 'miniapp', userId: account.userId, registration: created ? 'registered' : 'existing' };
  }

  async resetPasswordByCode(surface: AuthSurface, phone: string, code: string, nextPassword: string) {
    const normalizedPhone = normalizePhone(phone);
    const account = await this.repository.findAccountByPhone(surface, normalizedPhone);
    assertPassword(nextPassword);
    await this.verifyCode(surface, 'reset', normalizedPhone, code);
    if (!account || account.status !== 'active') {
      throw new BadRequestException('手机号或验证码错误');
    }
    const hashed = createPasswordHash(nextPassword);
    await this.repository.updatePassword(surface, account.id, hashed.passwordHash, hashed.passwordSalt);
    await this.repository.deleteSessionsForAccount(account.id);
    await this.recordSessionEvent('invalidate', surface, account.id, '成功');
  }

  async resetPasswordWithSession(surface: Extract<AuthSurface, 'miniapp'>, accountId: string, userId: string, code: string, nextPassword: unknown) {
    const account = await this.repository.findActiveMiniappAccount(accountId, userId);
    if (!account) {
      throw new BadRequestException('当前账号不可重置密码');
    }
    assertPassword(nextPassword);
    await this.verifyCode(surface, 'reset', account.phone, code);
    const hashed = createPasswordHash(nextPassword);
    await this.repository.updatePassword(surface, account.id, hashed.passwordHash, hashed.passwordSalt);
    await this.repository.deleteSessionsForAccount(account.id);
    await this.recordSessionEvent('invalidate', surface, account.id, '成功');
  }

  async changePasswordWithSession(surface: Extract<AuthSurface, 'enterprise' | 'miniapp'>, accountId: string, nextPassword: unknown) {
    assertPassword(nextPassword);
    const hashed = createPasswordHash(nextPassword);
    await this.repository.updatePassword(surface, accountId, hashed.passwordHash, hashed.passwordSalt);
    await this.repository.deleteSessionsForAccount(accountId);
    await this.recordSessionEvent('invalidate', surface, accountId, '成功');
  }

  async changePasswordWithCurrentPassword(
    surface: Extract<AuthSurface, 'admin'>,
    accountId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    assertPassword(newPassword);
    const account = await this.repository.findActiveAdminAccount(accountId);
    if (!account) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }
    if (!verifyPassword(currentPassword, account)) {
      throw createAuthHttpException(400, AuthPasswordLoginErrorCode.InvalidPassword, '当前密码错误');
    }
    const hashed = createPasswordHash(newPassword);
    await this.repository.updatePassword(surface, accountId, hashed.passwordHash, hashed.passwordSalt);
    await this.repository.deleteSessionsForAccount(accountId);
    await this.recordSessionEvent('invalidate', surface, accountId, '成功');
    return { changed: true as const };
  }

  async getAdminCurrentIdentity(accountId: string): Promise<AdminCurrentAuthIdentityDto> {
    const account = await this.repository.findActiveAdminCurrentAuthAccount(accountId);
    if (!account) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }
    const access = await this.resolveSessionAccess(account);
    return {
      accountId: account.id,
      accountName: account.displayName,
      roles: access.roles,
      permissions: access.permissions,
      mustChangePassword: account.mustChangePassword ?? false,
    };
  }

  async getEnterpriseCurrentIdentity(
    accountId: string,
    companyId: string,
  ): Promise<EnterpriseCurrentAuthIdentityDto> {
    const identity = await this.repository.findEnterpriseCurrentIdentity(accountId, companyId);
    if (!identity) {
      throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
    }
    return identity;
  }

  private async verifyCode(surface: AuthSurface, scene: AuthScene, phone: string, code: string) {
    const latest = await this.repository.getLatestVerificationCode(surface, scene, phone);
    if (!latest || latest.consumedAt || latest.code !== code.trim() || Date.parse(latest.expiresAt) < Date.now()) {
      throw new BadRequestException('手机号或验证码错误');
    }
    await this.repository.consumeVerificationCode(latest.id, new Date().toISOString());
  }

  private async createSession(account: AuthAccountRecord): Promise<AuthLoginSession> {
    const mustChangePassword = await this.repository.consumePasswordChangePrompt(account.id);
    const session: AuthSessionRecord = {
      token: `dev-token-${randomUUID()}`,
      surface: account.surface,
      accountId: account.id,
      companyId: account.companyId,
      userId: account.userId,
      mustChangePassword,
    };
    await this.repository.saveSession(session);
    await this.recordSessionEvent('login', account.surface, account.id, '成功');
    const access = await this.resolveSessionAccess(account);
    return {
      ...session,
      ...access,
      ...(account.surface === 'enterprise' ? {
        accountName: account.displayName ?? account.accountKey,
        registeredCompanyName: account.registeredCompanyName,
        certifiedCompanyName: account.certifiedCompanyName,
      } : {}),
    };
  }

  private async recordSessionEvent(action: 'login' | 'invalidate', surface: AuthSurface, accountId: string, result: string) {
    await this.auditLogWriter.write({
      category: 'authSessionActions', actorKind: surface, resourceKind: 'session', action,
      outcome: 'accepted', operatorName: accountId, module: '认证会话',
      actionLabel: action === 'login' ? '创建登录会话' : '密码重置失效会话', targetObject: surface, result,
    });
  }

  private async resolveSessionAccess(account: AuthAccountRecord & { surface: 'admin' }): Promise<AdminSessionAccess>;
  private async resolveSessionAccess(account: AuthAccountRecord & { surface: 'enterprise' }): Promise<EnterpriseSessionAccess>;
  private async resolveSessionAccess(account: AuthAccountRecord & { surface: 'miniapp' }): Promise<MiniappSessionAccess>;
  private async resolveSessionAccess(account: AuthAccountRecord): Promise<AdminSessionAccess | EnterpriseSessionAccess | MiniappSessionAccess>;
  private async resolveSessionAccess(account: AuthAccountRecord): Promise<AdminSessionAccess | EnterpriseSessionAccess | MiniappSessionAccess> {
    if (account.surface === 'miniapp') {
      return { roles: [], permissions: [] };
    }

    if (account.surface === 'admin') {
      const roleRecords = await this.rbacPermissionSource.listActiveRolesForAccount({
        surface: 'platform',
        accountId: account.id,
      });

      if (roleRecords.length > 0) {
        return {
          roles: roleRecords.map((role) => role.roleId),
          permissions: [...new Set(roleRecords.flatMap((role) => role.permissionCodes))],
        };
      }

      return resolveDevLoginAccess(account);
    }

    const roleRecords = await this.rbacPermissionSource.listActiveRolesForAccount({
      surface: 'enterprise',
      accountId: account.id,
      companyId: account.companyId,
    });

    if (roleRecords.length > 0) {
      return {
        roles: roleRecords.map((role) => role.roleId),
        permissions: [...new Set(roleRecords.flatMap((role) => role.permissionCodes))],
      };
    }

    return resolveDevLoginAccess(account);
  }
}

function resolveDevLoginAccess(account: AuthAccountRecord & { surface: 'admin' }): AdminSessionAccess;
function resolveDevLoginAccess(account: AuthAccountRecord & { surface: 'enterprise' }): EnterpriseSessionAccess;
function resolveDevLoginAccess(account: AuthAccountRecord & { surface: 'miniapp' }): MiniappSessionAccess;
function resolveDevLoginAccess(account: AuthAccountRecord): AdminSessionAccess | EnterpriseSessionAccess | MiniappSessionAccess;
function resolveDevLoginAccess(account: AuthAccountRecord): AdminSessionAccess | EnterpriseSessionAccess | MiniappSessionAccess {
  if (account.surface === 'admin' && account.accountKey === 'admin-demo-1') {
    return {
      roles: [PlatformRoleCode.PlatformAdmin],
      permissions: [...PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.PlatformAdmin]],
    };
  }

  if (account.surface === 'enterprise' && account.accountKey === 'enterprise-demo-1') {
    return {
      roles: [EnterpriseRoleCode.Admin],
      permissions: [...enterpriseAdminPermissions],
    };
  }

  return { roles: [], permissions: [] };
}

function normalizePhone(phone: string) {
  const normalized = phone.replace(/\s+/g, '').trim();
  if (!/^1\d{10}$/.test(normalized)) {
    throw new BadRequestException('手机号格式不正确');
  }
  return normalized;
}

function assertPassword(password: unknown): asserts password is string {
  if (typeof password !== 'string' || password.length < 6 || password.length > 64) {
    throw new BadRequestException('密码长度应为 6-64 位');
  }
}
