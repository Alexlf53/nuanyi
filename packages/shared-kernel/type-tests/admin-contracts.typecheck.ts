import {
  ApplicationStatus,
  applicationStatusLabelMap,
  AuditStatus,
  AuditType,
  DataScope,
  DeliveryLeadStatus,
  getStatusMeta,
  type PaginatedResponse,
  type PaginationQuery,
  PLATFORM_ROLE_PERMISSION_PRESETS,
  PlatformPermissionCode,
  PlatformRoleCode,
  PermissionCodes,
  RiskLevel,
  type StatusMeta,
} from '../src';

const auditPending: StatusMeta<AuditStatus> = getStatusMeta('audit', AuditStatus.PlatformPending);
const leadWaiting: StatusMeta<DeliveryLeadStatus> = getStatusMeta(
  'lead',
  DeliveryLeadStatus.WaitingCompany,
);

const platformRoles: PlatformRoleCode[] = [
  PlatformRoleCode.PlatformAdmin,
  PlatformRoleCode.ServiceSupervisor,
  PlatformRoleCode.ServiceStaff,
  PlatformRoleCode.Auditor,
];

const overridePermission: PlatformPermissionCode = PlatformPermissionCode.ApplicationOverrideStatus;
const selfScope: DataScope = DataScope.Self;
const auditorPermissions = PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.Auditor];
type AuditorPermission = (typeof auditorPermissions)[number];
type AuditorCanOverride = Extract<
  AuditorPermission,
  PlatformPermissionCode.ApplicationOverrideStatus
>;
const auditorCannotOverride: AuditorCanOverride extends never ? true : never = true;

const query: PaginationQuery = {
  page: 1,
  pageSize: 20,
  keyword: '审核',
};

const response: PaginatedResponse<{ id: string; status: AuditStatus }> = {
  items: [{ id: 'audit-1', status: AuditStatus.PlatformPending }],
  page: query.page,
  pageSize: query.pageSize,
  total: 1,
};

const auditType: AuditType = AuditType.DisabilityCertificate;
const riskLevel: RiskLevel = RiskLevel.High;
const applicationStatus: ApplicationStatus = ApplicationStatus.SuitablePendingInvite;
const legacyApplicationLabel: string = applicationStatusLabelMap[ApplicationStatus.Submitted];
const legacyJobReadPermission: 'job:read' = PermissionCodes.JobRead;
const platformAuditPermission: PlatformPermissionCode = PermissionCodes.AuditRead;

void auditPending;
void leadWaiting;
void platformRoles;
void overridePermission;
void selfScope;
void auditorPermissions;
void auditorCannotOverride;
void response;
void auditType;
void riskLevel;
void applicationStatus;
void legacyApplicationLabel;
void legacyJobReadPermission;
void platformAuditPermission;
