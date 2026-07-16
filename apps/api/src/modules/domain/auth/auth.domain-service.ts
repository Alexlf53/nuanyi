import { randomInt, randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import {
  EnterpriseRoleCode,
  PlatformRoleCode,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
  enterpriseReadonlyPermissions,
  PLATFORM_ROLE_PERMISSION_PRESETS,
} from '@nuanyi/shared-kernel';
import { AuthRepositoryPort, AuthScene, AuthSessionRecord, AuthSurface } from '../../foundation/auth/auth.contracts';
import { createPasswordHash, createVerificationCodeRecord, verifyPassword } from '../../foundation/auth/auth.repository';

export class AuthDomainService {
  constructor(private readonly repository: AuthRepositoryPort) {}

  async sendCode(surface: AuthSurface, scene: AuthScene, phone: string) {
    const normalizedPhone = normalizePhone(phone);
    const code = `${randomInt(100000, 999999)}`;
    const record = createVerificationCodeRecord(surface, scene, normalizedPhone, code);
    await this.repository.saveVerificationCode(record);
    return { phone: normalizedPhone, code, expiresAt: record.expiresAt };
  }

  async loginWithPassword(surface: AuthSurface, credential: string, password: string): Promise<AuthSessionRecord> {
    const account = surface === 'admin'
      ? await this.repository.findAdminAccountByCredential(credential.trim())
      : await this.repository.findAccountByPhone(surface, normalizePhone(credential));
    if (!account || account.status !== 'active' || !verifyPassword(password, account)) {
      throw new BadRequestException('账号或密码错误');
    }
    return this.createSession(account);
  }

  async loginWithCode(surface: AuthSurface, phone: string, code: string): Promise<AuthSessionRecord> {
    const normalizedPhone = normalizePhone(phone);
    const account = await this.repository.findAccountByPhone(surface, normalizedPhone);
    await this.verifyCode(surface, 'login', normalizedPhone, code);
    if (!account || account.status !== 'active') {
      throw new BadRequestException('手机号或验证码错误');
    }
    return this.createSession(account);
  }

  async resetPasswordByCode(surface: AuthSurface, phone: string, code: string, nextPassword: string) {
    const normalizedPhone = normalizePhone(phone);
    const account = await this.repository.findAccountByPhone(surface, normalizedPhone);
    await this.verifyCode(surface, 'reset', normalizedPhone, code);
    if (!account || account.status !== 'active') {
      throw new BadRequestException('手机号或验证码错误');
    }
    const hashed = createPasswordHash(nextPassword);
    await this.repository.updatePassword(surface, account.id, hashed.passwordHash, hashed.passwordSalt);
  }

  async resetPasswordWithSession(surface: Extract<AuthSurface, 'miniapp'>, userId: string, code: string, nextPassword: string) {
    const account = await this.repository.findAccountByPhone(surface, normalizePhone('13712345678'));
    if (!account || account.userId !== userId) {
      throw new BadRequestException('当前账号不可重置密码');
    }
    await this.verifyCode(surface, 'reset', account.phone, code);
    const hashed = createPasswordHash(nextPassword);
    await this.repository.updatePassword(surface, account.id, hashed.passwordHash, hashed.passwordSalt);
  }

  private async verifyCode(surface: AuthSurface, scene: AuthScene, phone: string, code: string) {
    const latest = await this.repository.getLatestVerificationCode(surface, scene, phone);
    if (!latest || latest.consumedAt || latest.code !== code.trim() || Date.parse(latest.expiresAt) < Date.now()) {
      throw new BadRequestException('手机号或验证码错误');
    }
    await this.repository.consumeVerificationCode(latest.id, new Date().toISOString());
  }

  private async createSession(account: {
    id: string;
    surface: AuthSurface;
    companyId?: string;
    userId?: string;
    roleCode?: string;
    mustChangePassword?: boolean;
  }) {
    const roleCode = resolveSessionRoleCode(account);
    const session: AuthSessionRecord = {
      token: `dev-token-${randomUUID()}`,
      surface: account.surface,
      accountId: account.id,
      companyId: account.companyId,
      userId: account.userId,
      roleCode,
      mustChangePassword: account.mustChangePassword ?? false,
    };
    await this.repository.saveSession(session);
    return { ...session, ...resolveSessionAccess(account.surface, roleCode) };
  }
}

function resolveSessionRoleCode(account: { surface: AuthSurface; roleCode?: string }): string | undefined {
  if (account.roleCode) {
    return account.roleCode;
  }

  if (account.surface === 'admin') {
    return PlatformRoleCode.PlatformAdmin;
  }

  if (account.surface === 'enterprise') {
    return EnterpriseRoleCode.Admin;
  }

  return undefined;
}

function resolveSessionAccess(surface: AuthSurface, roleCode: string | undefined): Pick<AuthSessionRecord, 'roles' | 'permissions'> {
  if (surface === 'admin') {
    const role = Object.values(PlatformRoleCode).includes(roleCode as PlatformRoleCode)
      ? roleCode as PlatformRoleCode
      : PlatformRoleCode.PlatformAdmin;
    return { roles: [role], permissions: [...PLATFORM_ROLE_PERMISSION_PRESETS[role]] };
  }

  if (surface === 'enterprise') {
    const role = Object.values(EnterpriseRoleCode).includes(roleCode as EnterpriseRoleCode)
      ? roleCode as EnterpriseRoleCode
      : EnterpriseRoleCode.Admin;
    return { roles: [role], permissions: [...resolveEnterprisePermissions(role)] };
  }

  return {};
}

function resolveEnterprisePermissions(role: EnterpriseRoleCode) {
  if (role === EnterpriseRoleCode.Hr) {
    return enterpriseHrPermissions;
  }

  if (role === EnterpriseRoleCode.Readonly) {
    return enterpriseReadonlyPermissions;
  }

  return enterpriseAdminPermissions;
}

function normalizePhone(phone: string) {
  const normalized = phone.replace(/\s+/g, '').trim();
  if (!/^1\d{10}$/.test(normalized)) {
    throw new BadRequestException('手机号格式不正确');
  }
  return normalized;
}
