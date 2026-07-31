import {
  EnterprisePermissionCode,
  type EnterpriseAccountNameUpdateResponseDto,
  type EnterpriseAccountStatusUpdateResponseDto,
  type EnterpriseRbacAccountStatus,
  type EnterpriseRbacRoleDto,
  EnterpriseRoleCode,
  PermissionType,
} from '@nuanyi/shared-kernel';

import { getEnterpriseAuthSessionFromBrowser } from '../enterprise-session/enterprise-session';
import {
  EnterpriseApiError,
  toEnterpriseApiErrorMessage,
} from '../enterprise-session/enterprise-api-error';
import { requestEnterpriseApiData } from '../enterprise-session/enterprise-api-transport';

export const enterpriseRbacEndpoints = {
  accounts: '/enterprise/accounts',
  roles: '/enterprise/roles',
  roleStatus: '/enterprise/roles/:roleId/status',
  roleDetail: '/enterprise/roles/:roleId',
  accountRoles: '/enterprise/accounts/:accountId/roles',
  accountName: '/enterprise/accounts/:accountId/name',
  accountStatus: '/enterprise/accounts/:accountId/status',
  resetPassword: '/enterprise/accounts/:accountId/reset-password',
} as const;

export const enterpriseAccountUiContract = {
  list: {
    method: 'GET',
    path: enterpriseRbacEndpoints.accounts,
    responseFields: ['accountId', 'name', 'phone', 'roles', 'statusLabel', 'lastActiveAtLabel'],
  },
  create: {
    method: 'POST',
    path: enterpriseRbacEndpoints.accounts,
    requestFields: ['name', 'phone', 'roleCode'],
    initialPasswordOwnedByApi: true,
  },
  assignRole: {
    method: 'PUT',
    path: enterpriseRbacEndpoints.accountRoles,
    requestFields: ['roleIds'],
    responseFields: ['accountId', 'roles', 'statusLabel', 'lastActiveAtLabel'],
    available: true,
  },
  updateName: {
    method: 'PUT',
    path: enterpriseRbacEndpoints.accountName,
    requestFields: ['name'],
    responseFields: ['accountId', 'name'],
    available: true,
  },
  updateStatus: {
    method: 'PATCH',
    path: enterpriseRbacEndpoints.accountStatus,
    requestFields: ['status'],
    responseFields: ['accountId', 'status'],
    available: true,
  },
  resetPassword: { method: 'POST', path: enterpriseRbacEndpoints.resetPassword, available: false },
} as const;

export const enterpriseAccountRoleWriteConstraint = {
  maxRoleIds: Number.POSITIVE_INFINITY,
  supportsMultipleRoleWrite: true,
} as const;

export interface EnterpriseRoleRecord {
  roleId: string;
  roleName: string;
  isSystemPreset: boolean;
  status: 'enabled' | 'disabled';
  permissions: EnterprisePermissionCode[];
  updatedAt?: string;
  memberCount?: number;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
}

export interface EnterpriseAccountRecord {
  accountId: string;
  name: string;
  phone: string;
  roles: EnterpriseAccountRoleRecord[];
  status: 'enabled' | 'disabled' | 'pending';
  lastActiveAt?: string;
}

export interface EnterpriseAccountRoleRecord {
  roleId: string;
  roleName: string;
  status: 'enabled' | 'disabled';
  protected: boolean;
  scopeLabel: string;
}

export interface EnterpriseRbacListQuery {
  keyword?: string;
  page: number;
  pageSize: number;
}

export interface EnterpriseAccountListQuery extends EnterpriseRbacListQuery {
  status?: EnterpriseRbacAccountStatus;
}

export interface EnterpriseRbacPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface EnterpriseRbacListResult<T> {
  items: T[];
  pagination: EnterpriseRbacPagination;
}

interface EnterpriseAccountApiDto {
  accountId: string;
  name: string;
  phone: string;
  roles: EnterpriseAccountRoleApiDto[];
  statusLabel: string;
  lastActiveAtLabel: string;
}

interface EnterpriseAccountRoleApiDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
  scopeLabel: string;
}

const enterprisePermissionMeta = {
  [EnterprisePermissionCode.DashboardView]: { label: '工作台查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.CompanyView]: { label: '公司资料查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.CompanyEdit]: { label: '公司资料编辑', type: PermissionType.Button },
  [EnterprisePermissionCode.JobView]: { label: '职位查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.JobCreate]: { label: '职位创建', type: PermissionType.Button },
  [EnterprisePermissionCode.JobEdit]: { label: '职位编辑', type: PermissionType.Button },
  [EnterprisePermissionCode.JobPublish]: { label: '职位发布', type: PermissionType.Button },
  [EnterprisePermissionCode.JobOffline]: { label: '职位下架', type: PermissionType.Button },
  [EnterprisePermissionCode.ApplicationView]: { label: '简历查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.ApplicationUpdateStatus]: { label: '简历状态处理', type: PermissionType.Button },
  [EnterprisePermissionCode.InterviewView]: { label: '面试查看', type: PermissionType.Menu },
  [EnterprisePermissionCode.InterviewCreate]: { label: '面试邀约', type: PermissionType.Button },
  [EnterprisePermissionCode.InterviewUpdate]: { label: '面试结果处理', type: PermissionType.Button },
  [EnterprisePermissionCode.RbacManage]: { label: '账号与角色管理', type: PermissionType.Button },
} satisfies Partial<Record<EnterprisePermissionCode, { label: string; type: PermissionType }>>;

export function getEnterprisePermissionOptions() {
  return Object.entries(enterprisePermissionMeta).map(([value, meta]) => ({
    value,
    label: meta.label,
    type: meta.type,
  }));
}

export function getEnterpriseRbacSession() {
  return getEnterpriseAuthSessionFromBrowser();
}

export function getEnterpriseRoleSaveErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '角色保存失败，请稍后重试');
}

export function getEnterpriseRoleCreateErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '角色新增失败，请稍后重试');
}

export function getEnterpriseRoleActionErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '角色操作失败，请稍后重试');
}

export function getEnterpriseAccountLoadErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '账号列表暂时不可用，请稍后刷新重试');
}

export function getEnterpriseAccountSaveErrorMessage(error?: unknown) {
  return toEnterpriseApiErrorMessage(error, '账号保存失败，请稍后重试');
}

export function getEnterpriseAccountRoleWriteLimitHint() {
  return enterpriseAccountRoleWriteConstraint.supportsMultipleRoleWrite
    ? '可同时绑定多个角色。'
    : '当前 API 仅支持保存 0 或 1 个角色。';
}

export async function getEnterpriseRoles(query: EnterpriseRbacListQuery, session: EnterpriseRbacSession): Promise<EnterpriseRbacListResult<EnterpriseRoleRecord>> {
  const payload = await requestEnterpriseRbac<EnterpriseRbacListResult<EnterpriseRbacRoleDto>>(buildEnterpriseRoleListPath(query), {
    session,
  });
  return toEnterpriseRbacListResult(payload, toEnterpriseRoleRecord);
}

export async function saveEnterpriseRole(
  role: Pick<EnterpriseRoleRecord, 'roleId' | 'roleName' | 'permissions'>,
  session: EnterpriseRbacSession,
) {
  const payload = await requestEnterpriseRbac<EnterpriseRbacRoleDto>(`${enterpriseRbacEndpoints.roles}/${encodeURIComponent(role.roleId)}`, {
    method: 'PUT',
    body: JSON.stringify({ roleName: role.roleName, permissionCodes: role.permissions }),
    session,
  });
  return toEnterpriseRoleRecord(payload);
}

export async function createEnterpriseRole(
  input: { roleName: string; permissionCodes: EnterprisePermissionCode[] },
  session: EnterpriseRbacSession,
) {
  const payload = await requestEnterpriseRbac<EnterpriseRbacRoleDto>(enterpriseRbacEndpoints.roles, {
    method: 'POST',
    body: JSON.stringify({
      roleName: input.roleName,
      permissionCodes: input.permissionCodes,
    }),
    session,
  });
  return toEnterpriseRoleRecord(payload);
}

export async function disableEnterpriseRole(roleId: string, session: EnterpriseRbacSession) {
  const payload = await requestEnterpriseRbac<EnterpriseRbacRoleDto>(
    enterpriseRbacEndpoints.roleStatus.replace(':roleId', encodeURIComponent(roleId)),
    {
      method: 'PATCH',
      body: JSON.stringify({ roleStatus: 'disabled' }),
      session,
    },
  );
  return toEnterpriseRoleRecord(payload);
}

export async function enableEnterpriseRole(roleId: string, session: EnterpriseRbacSession) {
  const payload = await requestEnterpriseRbac<EnterpriseRbacRoleDto>(
    enterpriseRbacEndpoints.roleStatus.replace(':roleId', encodeURIComponent(roleId)),
    {
      method: 'PATCH',
      body: JSON.stringify({ roleStatus: 'active' }),
      session,
    },
  );
  return toEnterpriseRoleRecord(payload);
}

export async function deleteEnterpriseRole(roleId: string, session: EnterpriseRbacSession) {
  const payload = await requestEnterpriseRbac<{ deleted?: boolean } | undefined>(
    enterpriseRbacEndpoints.roleDetail.replace(':roleId', encodeURIComponent(roleId)),
    {
      method: 'DELETE',
      session,
    },
  );
  if (payload && payload.deleted === false) {
    throw new EnterpriseApiError('unavailable', '角色删除失败，请稍后重试');
  }
}

export async function getEnterpriseAccounts(query: EnterpriseAccountListQuery, session: EnterpriseRbacSession): Promise<EnterpriseRbacListResult<EnterpriseAccountRecord>> {
  const payload = await requestEnterpriseRbac<EnterpriseRbacListResult<EnterpriseAccountApiDto>>(buildEnterpriseAccountListPath(query), {
    session,
  });
  return toEnterpriseRbacListResult(payload, toEnterpriseAccountRecord);
}

export async function replaceEnterpriseAccountRoles(
  input: { accountId: string; roleIds: string[] },
  session: EnterpriseRbacSession,
) {
  const payload = await requestEnterpriseRbac<EnterpriseAccountApiDto>(
    enterpriseRbacEndpoints.accountRoles.replace(':accountId', encodeURIComponent(input.accountId)),
    {
      method: 'PUT',
      body: JSON.stringify({ roleIds: input.roleIds }),
      session,
    },
  );
  return toEnterpriseAccountRecord(payload);
}

export async function updateEnterpriseAccountName(
  input: { accountId: string; name: string },
  session: EnterpriseRbacSession,
) {
  return requestEnterpriseRbac<EnterpriseAccountNameUpdateResponseDto>(
    enterpriseRbacEndpoints.accountName.replace(':accountId', encodeURIComponent(input.accountId)),
    {
      method: 'PUT',
      body: JSON.stringify({ name: input.name }),
      session,
    },
  );
}

export async function updateEnterpriseAccountStatus(
  input: { accountId: string; status: EnterpriseRbacAccountStatus },
  session: EnterpriseRbacSession,
) {
  return requestEnterpriseRbac<EnterpriseAccountStatusUpdateResponseDto>(
    enterpriseRbacEndpoints.accountStatus.replace(':accountId', encodeURIComponent(input.accountId)),
    {
      method: 'PATCH',
      body: JSON.stringify({ status: input.status }),
      session,
    },
  );
}

export async function createEnterpriseAccount(
  input: { name: string; phone: string; roleCode: EnterpriseRoleCode },
  session: EnterpriseRbacSession,
) {
  const payload = await requestEnterpriseRbac<{ id: string }>(enterpriseRbacEndpoints.accounts, {
    method: 'POST',
    body: JSON.stringify(input),
    session,
  });
  return payload;
}

function toEnterpriseRoleRecord(role: EnterpriseRbacRoleDto): EnterpriseRoleRecord {
  return {
    roleId: role.roleId,
    roleName: role.roleName,
    isSystemPreset: role.isSystemPreset,
    status: role.roleStatus === 'disabled' ? 'disabled' : 'enabled',
    permissions: role.permissionCodes,
    updatedAt: role.updatedAtLabel,
    memberCount: role.memberCount,
    menuScopeLabel: role.menuScopeLabel,
    dataScopeLabel: role.dataScopeLabel,
  };
}

function toEnterpriseAccountRecord(account: EnterpriseAccountApiDto): EnterpriseAccountRecord {
  return {
    accountId: account.accountId,
    name: account.name,
    phone: account.phone,
    roles: account.roles.map(toEnterpriseAccountRoleRecord),
    status: account.statusLabel === '停用' ? 'disabled' : account.statusLabel === '待激活' ? 'pending' : 'enabled',
    lastActiveAt: account.lastActiveAtLabel,
  };
}

function toEnterpriseAccountRoleRecord(role: EnterpriseAccountRoleApiDto): EnterpriseAccountRoleRecord {
  return {
    roleId: role.roleId,
    roleName: role.roleName,
    status: role.roleStatus === 'disabled' ? 'disabled' : 'enabled',
    protected: role.protected,
    scopeLabel: role.scopeLabel,
  };
}

function buildEnterpriseAccountListPath(query: EnterpriseAccountListQuery) {
  const params = new URLSearchParams();
  if (query.keyword?.trim()) params.set('keyword', query.keyword.trim());
  if (query.status) params.set('status', query.status);
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  return `${enterpriseRbacEndpoints.accounts}?${params.toString()}`;
}

function buildEnterpriseRoleListPath(query: EnterpriseRbacListQuery) {
  const params = new URLSearchParams();
  if (query.keyword?.trim()) params.set('keyword', query.keyword.trim());
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  return `${enterpriseRbacEndpoints.roles}?${params.toString()}`;
}

function toEnterpriseRbacListResult<TSource, TResult>(
  payload: EnterpriseRbacListResult<TSource>,
  mapItem: (item: TSource) => TResult,
): EnterpriseRbacListResult<TResult> {
  if (!payload || !Array.isArray(payload.items) || !isEnterpriseRbacPagination(payload.pagination)) {
    throw new EnterpriseApiError('unavailable', '账号与角色列表响应格式无效，请稍后重试');
  }
  return { items: payload.items.map(mapItem), pagination: payload.pagination };
}

function isEnterpriseRbacPagination(value: unknown): value is EnterpriseRbacPagination {
  if (!value || typeof value !== 'object') return false;
  const pagination = value as EnterpriseRbacPagination;
  return Number.isInteger(pagination.page)
    && Number.isInteger(pagination.pageSize)
    && Number.isInteger(pagination.totalItems)
    && Number.isInteger(pagination.totalPages);
}

async function requestEnterpriseRbac<T>(
  path: string,
  input: {
    method?: string;
    body?: string;
    session: EnterpriseRbacSession;
  },
): Promise<T> {
  return requestEnterpriseApiData<T>(path, {
    method: input.method ?? 'GET',
    body: input.body,
    cache: 'no-store',
    fallbackMessage: '角色与账号服务暂时不可用，请稍后重试。',
    sessionContext: input.session,
  });
}

interface EnterpriseRbacSession {
  token: string;
  permissions: EnterprisePermissionCode[];
  companyId: string;
  accountId: string;
  roles: EnterpriseRoleCode[];
}
