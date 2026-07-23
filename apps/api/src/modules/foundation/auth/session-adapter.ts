import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
  enterpriseAdminPermissions,
  enterpriseHrPermissions,
  enterpriseReadonlyPermissions,
  PLATFORM_ROLE_PERMISSION_PRESETS,
} from '@nuanyi/shared-kernel';
import { AuthRepository } from './auth.repository';
import { RbacPermissionSourcePort } from './rbac-permission-source';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext, createRequestContext } from './request-context';

export const SESSION_ADAPTER = Symbol('SESSION_ADAPTER');
export const SESSION_SOURCE_DIAGNOSTIC = Symbol('SESSION_SOURCE_DIAGNOSTIC');
export const SESSION_SOURCE_MODE_ENV = 'NUNYI_API_SESSION_SOURCE_MODE';
export const REAL_SESSION_RECORDS_ENV = 'NUNYI_API_REAL_SESSION_RECORDS';

export type SessionSourceMode = 'auto' | 'header' | 'real';
export type SessionAdapterName = 'header' | 'real';
export type SessionSourceName = 'header' | 'signed_session' | 'unconfigured';

export interface SessionSourceDiagnostic {
  mode: SessionSourceMode;
  adapter: SessionAdapterName;
  source: SessionSourceName;
  fallbackEnabled: boolean;
  realSessionEnabled: boolean;
  realSessionSourceConfigured?: boolean;
  productionReady: false;
  reason: string;
}

export interface AdminSessionRecord {
  accountId: string;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
}

export interface EnterpriseSessionRecord {
  companyId: string;
  accountId: string;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
}

export interface MiniappSessionRecord {
  accountId: string;
  userId: string;
  actor: RequestActor;
  requestContext: RequestContext;
}

export interface SessionAdapterPort {
  resolveAdmin(headers: SessionHeaderInput): AdminSessionRecord | null;
  resolveEnterprise(headers: SessionHeaderInput): EnterpriseSessionRecord | null;
  resolveMiniapp(headers: SessionHeaderInput): MiniappSessionRecord | null;
  resolveAdminAsync?(headers: SessionHeaderInput): Promise<AdminSessionRecord | null>;
  resolveEnterpriseAsync?(headers: SessionHeaderInput): Promise<EnterpriseSessionRecord | null>;
  resolveMiniappAsync?(headers: SessionHeaderInput): Promise<MiniappSessionRecord | null>;
}

export interface RealSessionSourceDiagnostic {
  configured: boolean;
  source: SessionSourceName;
}

export interface RealSessionSourcePort {
  resolveAdmin(headers: SessionHeaderInput): AdminSessionRecord | null;
  resolveEnterprise(headers: SessionHeaderInput): EnterpriseSessionRecord | null;
  resolveMiniapp(headers: SessionHeaderInput): MiniappSessionRecord | null;
  resolveAdminAsync?(headers: SessionHeaderInput): Promise<AdminSessionRecord | null>;
  resolveEnterpriseAsync?(headers: SessionHeaderInput): Promise<EnterpriseSessionRecord | null>;
  resolveMiniappAsync?(headers: SessionHeaderInput): Promise<MiniappSessionRecord | null>;
  getDiagnostic(): RealSessionSourceDiagnostic;
  requireConfigured(): void;
}

export interface SessionHeaderInput {
  accountId?: string;
  roleCode?: string;
  companyId?: string;
  userId?: string;
  authorization?: string;
  cookie?: string;
}

type RealSessionRecord =
  | {
      surface: 'admin';
      accountId: string;
      roleCode?: PlatformRoleCode;
    }
  | {
      surface: 'enterprise';
      companyId: string;
      accountId: string;
    }
  | {
      surface: 'miniapp';
      accountId: string;
      userId: string;
    };

export const PLATFORM_HEADER_ROLE_PERMISSION_PRESETS = PLATFORM_ROLE_PERMISSION_PRESETS;

export function resolveSessionSourceMode(
  rawValue: string | undefined = process.env[SESSION_SOURCE_MODE_ENV],
  env: NodeJS.ProcessEnv = process.env,
): SessionSourceMode {
  const value = rawValue?.trim();

  if (!value) {
    return assertSessionModeAllowed('auto', env);
  }

  if (value === 'auto' || value === 'header' || value === 'real') {
    return assertSessionModeAllowed(value, env);
  }

  throw new Error(`Unsupported ${SESSION_SOURCE_MODE_ENV}: ${value}`);
}

export function createSessionSourceDiagnostic(input: { mode?: SessionSourceMode; env?: NodeJS.ProcessEnv } = {}): SessionSourceDiagnostic {
  const env = input.env ?? process.env;
  const mode = input.mode
    ? assertSessionModeAllowed(input.mode, env)
    : resolveSessionSourceMode(undefined, env);

  if (mode !== 'header') {
    const diagnostic = createRealSessionSource().getDiagnostic();

    return {
      mode,
      adapter: 'real',
      source: diagnostic.source,
      fallbackEnabled: false,
      realSessionEnabled: diagnostic.configured,
      realSessionSourceConfigured: diagnostic.configured,
      productionReady: false,
      reason: mode === 'auto'
        ? 'auto mode resolves to real session handling; header mode must be explicit'
        : diagnostic.configured
          ? 'real session source reads bearer or cookie session credentials without header fallback'
          : 'real session source is not configured yet',
    };
  }

  return {
    mode,
    adapter: 'header',
    source: 'header',
    fallbackEnabled: true,
    realSessionEnabled: false,
    productionReady: false,
    reason: 'header mode explicitly enables dev/test session fallback',
  };
}

export function createSessionAdapterForMode(
  mode: SessionSourceMode = resolveSessionSourceMode(),
  env: NodeJS.ProcessEnv = process.env,
): SessionAdapterPort {
  return assertSessionModeAllowed(mode, env) === 'header'
    ? new HeaderSessionAdapter()
    : new RealSessionAdapter(createRealSessionSource());
}

function assertSessionModeAllowed(mode: SessionSourceMode, env: NodeJS.ProcessEnv): SessionSourceMode {
  if (env.NODE_ENV === 'production' && mode !== 'real') {
    throw new Error(`${SESSION_SOURCE_MODE_ENV} must be explicitly set to real in production`);
  }

  return mode;
}

export class HeaderSessionAdapter implements SessionAdapterPort {
  resolveAdmin(headers: SessionHeaderInput): AdminSessionRecord | null {
    const accountId = headers.accountId?.trim();

    if (!accountId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: accountId,
      actorType: 'platform_admin',
      accountId,
    };
    const role = resolvePlatformHeaderRole(headers.roleCode);
    const roles = [role];
    const permissions = [...PLATFORM_HEADER_ROLE_PERMISSION_PRESETS[role]];

    return {
      accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'admin',
        roles,
        permissions,
      }),
    };
  }

  resolveEnterprise(headers: SessionHeaderInput): EnterpriseSessionRecord | null {
    const companyId = headers.companyId?.trim();
    const accountId = headers.accountId?.trim();

    if (!companyId || !accountId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: accountId,
      actorType: 'enterprise_account',
      accountId,
      companyId,
    };
    const role = resolveEnterpriseHeaderRole(headers.roleCode);
    const roles = [role];
    const permissions = role === EnterpriseRoleCode.Hr
      ? [...enterpriseHrPermissions]
      : role === EnterpriseRoleCode.Readonly
        ? [...enterpriseReadonlyPermissions]
        : [...enterpriseAdminPermissions];

    return {
      companyId,
      accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'enterprise',
        roles,
        permissions,
      }),
    };
  }

  resolveMiniapp(headers: SessionHeaderInput): MiniappSessionRecord | null {
    const accountId = headers.accountId?.trim();
    const userId = headers.userId?.trim();

    if (!accountId || !userId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: userId,
      actorType: 'miniapp_user',
      accountId,
      userId,
    };

    return {
      accountId,
      userId,
      actor,
      requestContext: createRequestContext({
        actor,
        source: 'miniapp',
      }),
    };
  }
}

export class FailClosedSessionAdapter implements SessionAdapterPort {
  resolveAdmin(): AdminSessionRecord | null {
    return null;
  }

  resolveEnterprise(): EnterpriseSessionRecord | null {
    return null;
  }

  resolveMiniapp(): MiniappSessionRecord | null {
    return null;
  }

  async resolveAdminAsync(): Promise<AdminSessionRecord | null> {
    return null;
  }

  async resolveEnterpriseAsync(): Promise<EnterpriseSessionRecord | null> {
    return null;
  }

  async resolveMiniappAsync(): Promise<MiniappSessionRecord | null> {
    return null;
  }
}

export function createRealSessionSource(): RealSessionSourcePort {
  const source = RuntimeAuthSessionSource.instance;

  return source ?? new UnconfiguredRealSessionSource();
}

export class RuntimeAuthSessionSource implements RealSessionSourcePort {
  static instance: RuntimeAuthSessionSource | null = null;
  private readonly envRealSessionSource = EnvRealSessionSource.fromEnv();

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly rbacPermissionSource: RbacPermissionSourcePort,
  ) {
    RuntimeAuthSessionSource.instance = this;
  }

  resolveAdmin(headers: SessionHeaderInput): AdminSessionRecord | null {
    throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_ASYNC_REQUIRED', '平台真实 session 必须通过异步持久化解析');
  }

  resolveEnterprise(headers: SessionHeaderInput): EnterpriseSessionRecord | null {
    throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_ASYNC_REQUIRED', '企业真实 session 必须通过异步持久化解析');
  }

  resolveMiniapp(headers: SessionHeaderInput): MiniappSessionRecord | null {
    const session = this.resolveSession(headers);
    if (!session) {
      return this.envRealSessionSource?.resolveMiniapp(headers) ?? null;
    }
    if (session.surface !== 'miniapp' || !session.userId) return null;
    const actor: RequestActor = {
      actorId: session.userId,
      actorType: 'miniapp_user',
      accountId: session.accountId,
      userId: session.userId,
    };
    return {
      accountId: session.accountId,
      userId: session.userId,
      actor,
      requestContext: createRequestContext({ actor, source: 'miniapp' }),
    };
  }

  async resolveAdminAsync(headers: SessionHeaderInput): Promise<AdminSessionRecord | null> {
    const session = await this.resolveSessionAsync(headers);
    if (!session) {
      return this.envRealSessionSource?.resolveAdmin(headers) ?? null;
    }
    if (session.surface !== 'admin') {
      return null;
    }

    const roles = await this.rbacPermissionSource.listActiveRolesForAccount({
      surface: 'platform',
      accountId: session.accountId,
    });

    if (roles.length === 0) {
      throw createAuthHttpException(403, 'AUTH_PERMISSION_DENIED', '没有操作权限');
    }

    return createAdminSessionRecord(session.accountId, roles);
  }

  async resolveEnterpriseAsync(headers: SessionHeaderInput): Promise<EnterpriseSessionRecord | null> {
    const session = await this.resolveSessionAsync(headers);
    if (!session) {
      return this.envRealSessionSource?.resolveEnterprise(headers) ?? null;
    }
    if (session.surface !== 'enterprise' || !session.companyId || !matchesEnterpriseCompany(headers.companyId, session.companyId)) return null;
    const roles = await this.rbacPermissionSource.listActiveRolesForAccount({
      surface: 'enterprise',
      accountId: session.accountId,
      companyId: session.companyId,
    });

    if (roles.length === 0) {
      throw createAuthHttpException(403, 'AUTH_PERMISSION_DENIED', '没有操作权限');
    }

    return createEnterpriseSessionRecord(session.companyId, session.accountId, roles);
  }

  async resolveMiniappAsync(headers: SessionHeaderInput): Promise<MiniappSessionRecord | null> {
    const session = await this.resolveSessionAsync(headers);
    if (!session) {
      return this.envRealSessionSource?.resolveMiniapp(headers) ?? null;
    }

    return this.resolveMiniapp({ authorization: `Bearer ${session.token}` });
  }

  getDiagnostic(): RealSessionSourceDiagnostic {
    return {
      configured: true,
      source: 'signed_session',
    };
  }

  requireConfigured(): void {}

  private resolveSession(headers: SessionHeaderInput) {
    const credential = extractSessionCredential(headers);
    return credential ? this.authRepository.getSessionSync(credential) : null;
  }

  private async resolveSessionAsync(headers: SessionHeaderInput) {
    const credential = extractSessionCredential(headers);
    return credential ? await this.authRepository.getSession(credential) : null;
  }
}

export class UnconfiguredRealSessionSource implements RealSessionSourcePort {
  resolveAdmin(): AdminSessionRecord | null {
    return null;
  }

  resolveEnterprise(): EnterpriseSessionRecord | null {
    return null;
  }

  resolveMiniapp(): MiniappSessionRecord | null {
    return null;
  }

  getDiagnostic(): RealSessionSourceDiagnostic {
    return {
      configured: false,
      source: 'unconfigured',
    };
  }

  requireConfigured(): void {
    throw createAuthHttpException(401, 'AUTH_REAL_SESSION_SOURCE_UNCONFIGURED', '真实登录来源尚未配置');
  }
}

export class RealSessionAdapter implements SessionAdapterPort {
  constructor(private readonly realSessionSource: RealSessionSourcePort) {}

  resolveAdmin(headers: SessionHeaderInput): AdminSessionRecord | null {
    this.realSessionSource.requireConfigured();

    return this.realSessionSource.resolveAdmin(headers);
  }

  resolveEnterprise(headers: SessionHeaderInput): EnterpriseSessionRecord | null {
    this.realSessionSource.requireConfigured();

    return this.realSessionSource.resolveEnterprise(headers);
  }

  resolveMiniapp(headers: SessionHeaderInput): MiniappSessionRecord | null {
    this.realSessionSource.requireConfigured();

    return this.realSessionSource.resolveMiniapp(headers);
  }

  async resolveAdminAsync(headers: SessionHeaderInput): Promise<AdminSessionRecord | null> {
    this.realSessionSource.requireConfigured();
    return this.realSessionSource.resolveAdminAsync
      ? await this.realSessionSource.resolveAdminAsync(headers)
      : this.realSessionSource.resolveAdmin(headers);
  }

  async resolveEnterpriseAsync(headers: SessionHeaderInput): Promise<EnterpriseSessionRecord | null> {
    this.realSessionSource.requireConfigured();
    return this.realSessionSource.resolveEnterpriseAsync
      ? await this.realSessionSource.resolveEnterpriseAsync(headers)
      : this.realSessionSource.resolveEnterprise(headers);
  }

  async resolveMiniappAsync(headers: SessionHeaderInput): Promise<MiniappSessionRecord | null> {
    this.realSessionSource.requireConfigured();
    return this.realSessionSource.resolveMiniappAsync
      ? await this.realSessionSource.resolveMiniappAsync(headers)
      : this.realSessionSource.resolveMiniapp(headers);
  }
}

export class EnvRealSessionSource implements RealSessionSourcePort {
  private constructor(private readonly recordsByCredential: Map<string, RealSessionRecord>) {}

  static fromEnv(env: NodeJS.ProcessEnv = process.env): EnvRealSessionSource | null {
    const raw = env[REAL_SESSION_RECORDS_ENV]?.trim();

    if (!raw) {
      return null;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
    const recordsByCredential = new Map<string, RealSessionRecord>();

    for (const [credential, record] of Object.entries(parsed as Record<string, unknown>)) {
      if (!credential.trim()) {
        continue;
      }
      const normalized = normalizeRealSessionRecord(record);

      if (normalized) {
        recordsByCredential.set(credential, normalized);
      }
    }

    return recordsByCredential.size > 0 ? new EnvRealSessionSource(recordsByCredential) : null;
  }

  resolveAdmin(headers: SessionHeaderInput): AdminSessionRecord | null {
    const record = this.resolveRecord(headers);

    if (!record || record.surface !== 'admin') {
      return null;
    }

    const role = record.roleCode ?? PlatformRoleCode.PlatformAdmin;
    const actor: RequestActor = {
      actorId: record.accountId,
      actorType: 'platform_admin',
      accountId: record.accountId,
    };
    const roles = [role];
    const permissions = [...PLATFORM_ROLE_PERMISSION_PRESETS[role]];

    return {
      accountId: record.accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'admin',
        roles,
        permissions,
      }),
    };
  }

  resolveEnterprise(headers: SessionHeaderInput): EnterpriseSessionRecord | null {
    const record = this.resolveRecord(headers);

    if (!record || record.surface !== 'enterprise') {
      return null;
    }

    const actor: RequestActor = {
      actorId: record.accountId,
      actorType: 'enterprise_account',
      accountId: record.accountId,
      companyId: record.companyId,
    };
    const roles = [EnterpriseRoleCode.Admin];
    const permissions = [...enterpriseAdminPermissions];

    return {
      companyId: record.companyId,
      accountId: record.accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'enterprise',
        roles,
        permissions,
      }),
    };
  }

  resolveMiniapp(headers: SessionHeaderInput): MiniappSessionRecord | null {
    const record = this.resolveRecord(headers);

    if (!record || record.surface !== 'miniapp') {
      return null;
    }

    const actor: RequestActor = {
      actorId: record.userId,
      actorType: 'miniapp_user',
      accountId: record.accountId,
      userId: record.userId,
    };

    return {
      accountId: record.accountId,
      userId: record.userId,
      actor,
      requestContext: createRequestContext({
        actor,
        source: 'miniapp',
      }),
    };
  }

  getDiagnostic(): RealSessionSourceDiagnostic {
    return {
      configured: true,
      source: 'signed_session',
    };
  }

  requireConfigured(): void {}

  private resolveRecord(headers: SessionHeaderInput): RealSessionRecord | null {
    const credential = extractSessionCredential(headers);

    return credential ? this.recordsByCredential.get(credential) ?? null : null;
  }
}

function createEnterpriseSessionRecord(
  companyId: string,
  accountId: string,
  roleRecords: readonly {
    roleId: string;
    permissionCodes: readonly string[];
  }[],
): EnterpriseSessionRecord {
  const actor: RequestActor = {
    actorId: accountId,
    actorType: 'enterprise_account',
    accountId,
    companyId,
  };
  const roles = roleRecords
    .map((role) => role.roleId)
    .filter(isEnterpriseRoleCode);
  const permissionList = [...new Set(
    roleRecords
      .flatMap((role) => role.permissionCodes)
      .filter(isEnterprisePermissionCode),
  )];
  return {
    companyId,
    accountId,
    actor,
    roles,
    permissions: permissionList,
    requestContext: createRequestContext({ actor, source: 'enterprise', roles, permissions: permissionList }),
  };
}

function createAdminSessionRecord(
  accountId: string,
  roleRecords: readonly {
    roleId: string;
    permissionCodes: readonly string[];
  }[],
): AdminSessionRecord {
  const actor: RequestActor = {
    actorId: accountId,
    actorType: 'platform_admin',
    accountId,
  };
  const roles = roleRecords
    .map((role) => role.roleId)
    .filter((role): role is PlatformRoleCode => Object.values(PlatformRoleCode).includes(role as PlatformRoleCode));
  const permissions = [...new Set(
    roleRecords
      .flatMap((role) => role.permissionCodes)
      .filter((permission): permission is PlatformPermissionCode =>
        Object.values(PlatformPermissionCode).includes(permission as PlatformPermissionCode),
      ),
  )];

  return {
    accountId,
    actor,
    roles,
    permissions,
    requestContext: createRequestContext({ actor, source: 'admin', roles, permissions }),
  };
}

function isEnterpriseRoleCode(value: string): value is EnterpriseRoleCode {
  return Object.values(EnterpriseRoleCode).includes(value as EnterpriseRoleCode);
}

function isEnterprisePermissionCode(value: string): value is EnterprisePermissionCode {
  return Object.values(EnterprisePermissionCode).includes(value as EnterprisePermissionCode);
}

function matchesEnterpriseCompany(requestedCompanyId: string | undefined, sessionCompanyId: string): boolean {
  return !requestedCompanyId?.trim() || requestedCompanyId.trim() === sessionCompanyId;
}

function resolvePlatformHeaderRole(rawRoleCode: string | undefined): PlatformRoleCode {
  const roleCode = rawRoleCode?.trim();

  if (!roleCode) {
    return PlatformRoleCode.PlatformAdmin;
  }

  if (Object.values(PlatformRoleCode).includes(roleCode as PlatformRoleCode)) {
    return roleCode as PlatformRoleCode;
  }

  return PlatformRoleCode.Auditor;
}

function resolveEnterpriseHeaderRole(rawRoleCode: string | undefined): EnterpriseRoleCode {
  const roleCode = rawRoleCode?.trim();

  if (roleCode && Object.values(EnterpriseRoleCode).includes(roleCode as EnterpriseRoleCode)) {
    return roleCode as EnterpriseRoleCode;
  }

  return EnterpriseRoleCode.Admin;
}

export class UnconfiguredSessionAdapter implements SessionAdapterPort {
  resolveAdmin(): AdminSessionRecord | null {
    return null;
  }

  resolveEnterprise(): EnterpriseSessionRecord | null {
    return null;
  }

  resolveMiniapp(): MiniappSessionRecord | null {
    return null;
  }
}

function normalizeRealSessionRecord(record: unknown): RealSessionRecord | null {
  if (!record || typeof record !== 'object') {
    return null;
  }

  const candidate = record as Record<string, unknown>;

  if (candidate.surface === 'admin' && typeof candidate.accountId === 'string') {
    const roleCode = typeof candidate.roleCode === 'string' &&
      Object.values(PlatformRoleCode).includes(candidate.roleCode as PlatformRoleCode)
      ? candidate.roleCode as PlatformRoleCode
      : undefined;

    return {
      surface: 'admin',
      accountId: candidate.accountId,
      ...(roleCode ? { roleCode } : {}),
    };
  }
  if (
    candidate.surface === 'enterprise' &&
    typeof candidate.companyId === 'string' &&
    typeof candidate.accountId === 'string'
  ) {
    return {
      surface: 'enterprise',
      companyId: candidate.companyId,
      accountId: candidate.accountId,
    };
  }
  if (candidate.surface === 'miniapp' && typeof candidate.accountId === 'string' && typeof candidate.userId === 'string') {
    return {
      surface: 'miniapp',
      accountId: candidate.accountId,
      userId: candidate.userId,
    };
  }

  return null;
}

function extractSessionCredential(headers: SessionHeaderInput): string | null {
  const bearer = headers.authorization?.trim().match(/^Bearer\s+(.+)$/i)?.[1]?.trim();

  if (bearer) {
    return bearer;
  }

  return extractCookie(headers.cookie, 'nuanyi_session') ?? extractCookie(headers.cookie, 'session');
}

function extractCookie(rawCookie: string | undefined, name: string): string | null {
  if (!rawCookie) {
    return null;
  }

  for (const part of rawCookie.split(';')) {
    const [rawName, ...rawValue] = part.trim().split('=');

    if (rawName === name) {
      const value = rawValue.join('=').trim();

      return value ? decodeURIComponent(value) : null;
    }
  }

  return null;
}
