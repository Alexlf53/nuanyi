export enum UserRoleCode {
  Candidate = 'candidate',
  EnterpriseAdmin = 'enterprise_admin',
  PlatformAdmin = 'platform_admin',
}

export enum PlatformRoleCode {
  PlatformAdmin = 'platform_admin',
  ServiceSupervisor = 'service_supervisor',
  ServiceStaff = 'service_staff',
  Auditor = 'auditor',
}

export enum DataScope {
  All = 'all',
  Department = 'department',
  Self = 'self',
}

export * from './resume';
export * from './company';
export * from './disability-certification';
export * from './public-job';
export * from './standard-job-catalog';
export * from './administrative-division';
