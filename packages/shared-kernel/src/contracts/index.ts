import {
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
} from '../permissions';
import { CompanyAuthStatus } from '../status';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type SortDirection = 'asc' | 'desc';

export interface DateRangeQuery {
  startDate?: string;
  endDate?: string;
}

export interface PaginationQuery {
  page: number;
  pageSize: number;
  keyword?: string;
  sortBy?: string;
  sortDirection?: SortDirection;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  page: number;
  pageSize: number;
  total: number;
}

export interface EnterpriseSessionAccount {
  id: string;
  name: string;
  phone: string;
}

export interface EnterpriseSessionCompany {
  id: string;
  name: string;
  shortName: string;
  authStatus: CompanyAuthStatus;
}

export interface EnterpriseSession {
  account: EnterpriseSessionAccount;
  company: EnterpriseSessionCompany;
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
  dataScope: EnterpriseDataScope;
}

export function isEnterpriseAdminSession(session: EnterpriseSession): boolean {
  return session.roles.includes(EnterpriseRoleCode.Admin);
}

export function hasEnterprisePermission(
  session: Pick<EnterpriseSession, 'permissions'>,
  permission: EnterprisePermissionCode,
): boolean {
  return session.permissions.includes(permission);
}
