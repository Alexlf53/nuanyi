export type AuthSurface = 'admin' | 'enterprise' | 'miniapp';
export type AuthScene = 'login' | 'reset';

export interface AuthAccountRecord {
  id: string;
  surface: AuthSurface;
  accountKey: string;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  status: 'active' | 'disabled';
  companyId?: string;
  userId?: string;
  roleCode?: string;
  mustChangePassword?: boolean;
  displayName?: string;
  registeredCompanyName?: string;
  certifiedCompanyName?: string;
}

export interface AuthVerificationCodeRecord {
  id: string;
  surface: AuthSurface;
  scene: AuthScene;
  phone: string;
  code: string;
  expiresAt: string;
  consumedAt?: string;
  createdAt: string;
}

export interface AuthSessionRecord {
  token: string;
  surface: AuthSurface;
  accountId: string;
  companyId?: string;
  userId?: string;
  roles?: string[];
  permissions?: string[];
  mustChangePassword: boolean;
}

export interface EnterpriseCurrentAuthIdentityRecord {
  accountId: string;
  accountName: string;
  companyId: string;
  companyName: string;
}

export interface AdminCurrentAuthIdentityRecord {
  accountId: string;
  accountName: string;
  mustChangePassword: boolean;
}

export interface ActiveAdminCurrentAuthAccountRecord extends AuthAccountRecord {
  surface: 'admin';
  status: 'active';
  displayName: string;
}

export interface AuthRepositoryPort {
  findAccountByPhone(surface: AuthSurface, phone: string): Promise<AuthAccountRecord | null>;
  findActiveMiniappAccount(accountId: string, userId: string): Promise<AuthAccountRecord | null>;
  findOrCreateMiniappAccount(phone: string): Promise<{ account: AuthAccountRecord; created: boolean }>;
  findAdminAccountByCredential(credential: string): Promise<AuthAccountRecord | null>;
  findActiveAdminAccount(accountId: string): Promise<AuthAccountRecord | null>;
  findActiveAdminCurrentAuthAccount(accountId: string): Promise<ActiveAdminCurrentAuthAccountRecord | null>;
  findEnterpriseCurrentIdentity(
    accountId: string,
    companyId: string,
  ): Promise<EnterpriseCurrentAuthIdentityRecord | null>;
  saveVerificationCode(code: AuthVerificationCodeRecord): Promise<AuthVerificationCodeRecord>;
  getLatestVerificationCode(surface: AuthSurface, scene: AuthScene, phone: string): Promise<AuthVerificationCodeRecord | null>;
  consumeVerificationCode(id: string, consumedAt: string): Promise<void>;
  updatePassword(surface: AuthSurface, accountId: string, passwordHash: string, passwordSalt: string): Promise<void>;
  consumePasswordChangePrompt(accountId: string): Promise<boolean>;
  deleteSessionsForAccount(accountId: string): Promise<void>;
  saveSession(session: AuthSessionRecord): Promise<void>;
  getSession(token: string): Promise<AuthSessionRecord | null>;
}
