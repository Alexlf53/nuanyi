import {
  EnterprisePermissionCode,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';

export type AdminRbacP0RouteKey =
  | 'admin.auth.current.changePassword'
  | 'admin.auth.current.read'
  | 'admin.disabledMembers.list'
  | 'admin.disabledMembers.updateTier'
  | 'admin.disabledMembers.changeLogs'
  | 'admin.dashboard.read'
  | 'admin.companyMembers.list'
  | 'admin.companyMembers.updateTier'
  | 'admin.companyMembers.changeLogs'
  | 'admin.companyOnboarding.auditTasks.list'
  | 'admin.companyOnboarding.auditTasks.detail'
  | 'admin.companyOnboarding.auditTasks.logs'
  | 'admin.companyOnboarding.review'
  | 'admin.jobPostingAudit.tasks.list'
  | 'admin.jobPostingAudit.tasks.detail'
  | 'admin.jobPostingAudit.tasks.logs'
  | 'admin.jobPostingAudit.review'
  | 'admin.disabilityCertification.tasks.list'
  | 'admin.disabilityCertification.tasks.detail'
  | 'admin.disabilityCertification.logs'
  | 'admin.disabilityCertification.statusHistory'
  | 'admin.disabilityCertification.review'
  | 'admin.applicationLeads.list'
  | 'admin.applicationLeads.detail'
  | 'admin.applicationLeads.assign'
  | 'admin.applicationLeads.follow'
  | 'admin.applicationLeads.complete'
  | 'admin.marketingContactLeads.list'
  | 'admin.marketingContactLeads.detail'
  | 'admin.marketingContactLeads.assign'
  | 'admin.marketingContactLeads.follow'
  | 'admin.marketingContactLeads.complete'
  | 'admin.entities.list'
  | 'admin.entities.detail'
  | 'admin.interviews.list'
  | 'admin.interviews.detail'
  | 'admin.settings.accounts.write'
  | 'admin.settings.roles.read'
  | 'admin.settings.roles.write'
  | 'admin.settings.operationLogs.read'
  | 'admin.settings.risk.read'
  | 'admin.settings.risk.write'
  | 'admin.settings.risk.disposition'
  | 'admin.settings.risk.rules.list'
  | 'admin.settings.risk.rules.create'
  | 'admin.settings.risk.rules.update'
  | 'admin.settings.risk.rules.toggle'
  | 'admin.settings.systemConfigs.list'
  | 'admin.settings.systemConfigs.update'
  | 'admin.materials.read';

export type EnterpriseRbacP0RouteKey =
  | 'enterprise.auth.current.changePassword'
  | 'enterprise.auth.current.read'
  | 'enterprise.dashboard.read'
  | 'enterprise.companyOnboarding.current'
  | 'enterprise.companyOnboarding.submit'
  | 'enterprise.companyProfile.read'
  | 'enterprise.companyProfile.update'
  | 'enterprise.companyAlbum.list'
  | 'enterprise.companyAlbum.get'
  | 'enterprise.companyAlbum.prepare'
  | 'enterprise.companyAlbum.submit'
  | 'enterprise.companyAlbum.delete'
  | 'enterprise.companyAlbum.reorder'
  | 'enterprise.jobs.list'
  | 'enterprise.jobs.detail'
  | 'enterprise.jobs.saveDraft'
  | 'enterprise.jobs.submit'
  | 'enterprise.jobs.publish'
  | 'enterprise.jobs.offline'
  | 'enterprise.jobs.delete'
  | 'enterprise.resumes.list'
  | 'enterprise.resumes.detail'
  | 'enterprise.talentSearch.resume'
  | 'enterprise.applications.list'
  | 'enterprise.applications.detail'
  | 'enterprise.applications.downloadAttachment'
  | 'enterprise.applications.markViewed'
  | 'enterprise.applications.markNotSuitable'
  | 'enterprise.applications.inviteInterview'
  | 'enterprise.interviews.list'
  | 'enterprise.interviews.detail'
  | 'enterprise.interviews.cancel'
  | 'enterprise.interviews.markPending'
  | 'enterprise.interviews.complete'
  | 'enterprise.interviews.markPassed'
  | 'enterprise.interviews.markNotPassed'
  | 'enterprise.interviews.reinvite'
  | 'enterprise.roles.read'
  | 'enterprise.accountSettings.manage'
  | 'enterprise.companyMaterials.read'
  | 'enterprise.materials.read';

export type MiniappRbacP0RouteKey =
  | 'miniapp.jobs.list'
  | 'miniapp.jobs.detail'
  | 'miniapp.companyDetail.get'
  | 'miniapp.companyDetail.logoFile'
  | 'miniapp.companyDetail.albumFile'
  | 'miniapp.companyDetail.staticMap'
  | 'miniapp.resume.current'
  | 'miniapp.resume.save'
  | 'miniapp.resume.attachments.read'
  | 'miniapp.resume.attachments.write'
  | 'miniapp.profile.avatar.read'
  | 'miniapp.profile.avatar.write'
  | 'miniapp.jobExpectations.list'
  | 'miniapp.jobExpectations.create'
  | 'miniapp.jobExpectations.update'
  | 'miniapp.jobExpectations.delete'
  | 'miniapp.jobExpectations.setCurrent'
  | 'miniapp.jobExpectations.current'
  | 'miniapp.jobExpectations.current.update'
  | 'miniapp.applications.precheck'
  | 'miniapp.applications.create'
  | 'miniapp.interviews.list'
  | 'miniapp.interviews.detail'
  | 'miniapp.interviews.accept'
  | 'miniapp.interviews.reject'
  | 'miniapp.messages.list'
  | 'miniapp.overview.read'
  | 'miniapp.auth.current.reset'
  | 'miniapp.disabilityCertification.current'
  | 'miniapp.disabilityCertification.submit'
  | 'miniapp.materials.read';

export type RbacP0RouteKey = AdminRbacP0RouteKey | EnterpriseRbacP0RouteKey | MiniappRbacP0RouteKey;
export type RbacP0PermissionCode = PlatformPermissionCode | EnterprisePermissionCode;
export type RbacP0RouteSurface = 'admin' | 'enterprise' | 'miniapp';
export type RbacP0RouteAction = 'read' | 'write';
export type RbacP0RuntimeEnforcementStage = 'runtime_enforced' | 'candidate' | 'registry_only';
export type RbacP0DataScope =
  | 'platform_global'
  | 'platform_audit_scope'
  | 'platform_lead_scope'
  | 'enterprise_company'
  | 'miniapp_self'
  | 'public';

export interface RbacP0RoutePermissionMetadata {
  surface: RbacP0RouteSurface;
  action: RbacP0RouteAction;
  permissions: readonly RbacP0PermissionCode[];
  dataScope: RbacP0DataScope;
  runtimeEnforced: boolean;
  runtimeEnforcementStage: RbacP0RuntimeEnforcementStage;
}

export const ADMIN_RBAC_P0_ROUTE_PERMISSIONS = {
  'admin.auth.current.changePassword': [],
  'admin.auth.current.read': [],
  'admin.disabledMembers.list': [PlatformPermissionCode.AccountWrite],
  'admin.disabledMembers.updateTier': [PlatformPermissionCode.AccountWrite],
  'admin.disabledMembers.changeLogs': [PlatformPermissionCode.AccountWrite],
  'admin.dashboard.read': [PlatformPermissionCode.DashboardRead],
  'admin.companyMembers.list': [PlatformPermissionCode.AccountWrite],
  'admin.companyMembers.updateTier': [PlatformPermissionCode.AccountWrite],
  'admin.companyMembers.changeLogs': [PlatformPermissionCode.AccountWrite],
  'admin.companyOnboarding.auditTasks.list': [PlatformPermissionCode.AuditRead],
  'admin.companyOnboarding.auditTasks.detail': [PlatformPermissionCode.AuditRead],
  'admin.companyOnboarding.auditTasks.logs': [PlatformPermissionCode.AuditRead],
  'admin.companyOnboarding.review': [PlatformPermissionCode.AuditReview],
  'admin.jobPostingAudit.tasks.list': [PlatformPermissionCode.AuditRead],
  'admin.jobPostingAudit.tasks.detail': [PlatformPermissionCode.AuditRead],
  'admin.jobPostingAudit.tasks.logs': [PlatformPermissionCode.AuditRead],
  'admin.jobPostingAudit.review': [PlatformPermissionCode.AuditReview],
  'admin.disabilityCertification.tasks.list': [PlatformPermissionCode.AuditRead],
  'admin.disabilityCertification.tasks.detail': [PlatformPermissionCode.AuditRead],
  'admin.disabilityCertification.logs': [PlatformPermissionCode.AuditRead],
  'admin.disabilityCertification.statusHistory': [PlatformPermissionCode.AuditRead],
  'admin.disabilityCertification.review': [PlatformPermissionCode.AuditReview],
  'admin.applicationLeads.list': [PlatformPermissionCode.LeadRead],
  'admin.applicationLeads.detail': [PlatformPermissionCode.LeadRead],
  'admin.applicationLeads.assign': [PlatformPermissionCode.LeadAssign],
  'admin.applicationLeads.follow': [PlatformPermissionCode.LeadFollow],
  'admin.applicationLeads.complete': [PlatformPermissionCode.LeadFollow],
  'admin.marketingContactLeads.list': [PlatformPermissionCode.LeadRead],
  'admin.marketingContactLeads.detail': [PlatformPermissionCode.LeadRead],
  'admin.marketingContactLeads.assign': [PlatformPermissionCode.LeadAssign],
  'admin.marketingContactLeads.follow': [PlatformPermissionCode.LeadFollow],
  'admin.marketingContactLeads.complete': [PlatformPermissionCode.LeadFollow],
  'admin.entities.list': [PlatformPermissionCode.LeadRead],
  'admin.entities.detail': [PlatformPermissionCode.LeadRead],
  'admin.interviews.list': [PlatformPermissionCode.LeadRead],
  'admin.interviews.detail': [PlatformPermissionCode.LeadRead],
  'admin.settings.accounts.write': [PlatformPermissionCode.AccountWrite],
  'admin.settings.roles.read': [PlatformPermissionCode.RoleWrite],
  'admin.settings.roles.write': [PlatformPermissionCode.RoleWrite],
  'admin.settings.operationLogs.read': [PlatformPermissionCode.OperationLogRead],
  'admin.settings.risk.read': [PlatformPermissionCode.RiskRead],
  'admin.settings.risk.write': [PlatformPermissionCode.RiskWrite],
  'admin.settings.risk.disposition': [PlatformPermissionCode.RiskWrite],
  'admin.settings.risk.rules.list': [PlatformPermissionCode.RiskRead],
  'admin.settings.risk.rules.create': [PlatformPermissionCode.RiskWrite],
  'admin.settings.risk.rules.update': [PlatformPermissionCode.RiskWrite],
  'admin.settings.risk.rules.toggle': [PlatformPermissionCode.RiskWrite],
  'admin.settings.systemConfigs.list': [PlatformPermissionCode.RoleWrite],
  'admin.settings.systemConfigs.update': [PlatformPermissionCode.RoleWrite],
  'admin.materials.read': [PlatformPermissionCode.AuditRead],
} as const satisfies Record<AdminRbacP0RouteKey, readonly PlatformPermissionCode[]>;

export const ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS = {
  'enterprise.auth.current.changePassword': [],
  'enterprise.auth.current.read': [],
  'enterprise.dashboard.read': [EnterprisePermissionCode.DashboardView],
  'enterprise.companyOnboarding.current': [EnterprisePermissionCode.CompanyView],
  'enterprise.companyOnboarding.submit': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.companyProfile.read': [EnterprisePermissionCode.CompanyView],
  'enterprise.companyProfile.update': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.companyAlbum.list': [EnterprisePermissionCode.CompanyView],
  'enterprise.companyAlbum.get': [EnterprisePermissionCode.CompanyView],
  'enterprise.companyAlbum.prepare': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.companyAlbum.submit': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.companyAlbum.delete': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.companyAlbum.reorder': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.jobs.list': [EnterprisePermissionCode.JobView],
  'enterprise.jobs.detail': [EnterprisePermissionCode.JobView],
  'enterprise.jobs.saveDraft': [EnterprisePermissionCode.JobCreate],
  'enterprise.jobs.submit': [EnterprisePermissionCode.JobPublish],
  'enterprise.jobs.publish': [EnterprisePermissionCode.JobPublish],
  'enterprise.jobs.offline': [EnterprisePermissionCode.JobOffline],
  'enterprise.jobs.delete': [EnterprisePermissionCode.JobEdit],
  'enterprise.resumes.list': [EnterprisePermissionCode.ApplicationView],
  'enterprise.resumes.detail': [EnterprisePermissionCode.ApplicationView],
  'enterprise.talentSearch.resume': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.list': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.detail': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.downloadAttachment': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.markViewed': [EnterprisePermissionCode.ApplicationUpdateStatus],
  'enterprise.applications.markNotSuitable': [EnterprisePermissionCode.ApplicationUpdateStatus],
  'enterprise.applications.inviteInterview': [
    EnterprisePermissionCode.ApplicationUpdateStatus,
    EnterprisePermissionCode.InterviewCreate,
  ],
  'enterprise.interviews.list': [EnterprisePermissionCode.InterviewView],
  'enterprise.interviews.detail': [EnterprisePermissionCode.InterviewView],
  'enterprise.interviews.cancel': [EnterprisePermissionCode.InterviewUpdate],
  'enterprise.interviews.markPending': [EnterprisePermissionCode.InterviewUpdate],
  'enterprise.interviews.complete': [EnterprisePermissionCode.InterviewUpdate],
  'enterprise.interviews.markPassed': [EnterprisePermissionCode.InterviewUpdate],
  'enterprise.interviews.markNotPassed': [EnterprisePermissionCode.InterviewUpdate],
  'enterprise.interviews.reinvite': [
    EnterprisePermissionCode.InterviewUpdate,
    EnterprisePermissionCode.InterviewCreate,
  ],
  'enterprise.roles.read': [EnterprisePermissionCode.RbacManage],
  'enterprise.accountSettings.manage': [EnterprisePermissionCode.RbacManage],
  'enterprise.companyMaterials.read': [EnterprisePermissionCode.CompanyView],
  'enterprise.materials.read': [EnterprisePermissionCode.ApplicationView],
} as const satisfies Record<EnterpriseRbacP0RouteKey, readonly EnterprisePermissionCode[]>;

export const MINIAPP_RBAC_P0_ROUTE_PERMISSIONS = {
  'miniapp.jobs.list': [],
  'miniapp.jobs.detail': [],
  'miniapp.companyDetail.get': [],
  'miniapp.companyDetail.logoFile': [],
  'miniapp.companyDetail.albumFile': [],
  'miniapp.companyDetail.staticMap': [],
  'miniapp.resume.current': [],
  'miniapp.resume.save': [],
  'miniapp.resume.attachments.read': [],
  'miniapp.resume.attachments.write': [],
  'miniapp.profile.avatar.read': [],
  'miniapp.profile.avatar.write': [],
  'miniapp.jobExpectations.list': [],
  'miniapp.jobExpectations.create': [],
  'miniapp.jobExpectations.update': [],
  'miniapp.jobExpectations.delete': [],
  'miniapp.jobExpectations.setCurrent': [],
  'miniapp.jobExpectations.current': [],
  'miniapp.jobExpectations.current.update': [],
  'miniapp.applications.precheck': [],
  'miniapp.applications.create': [],
  'miniapp.interviews.list': [],
  'miniapp.interviews.detail': [],
  'miniapp.interviews.accept': [],
  'miniapp.interviews.reject': [],
  'miniapp.messages.list': [],
  'miniapp.overview.read': [],
  'miniapp.auth.current.reset': [],
  'miniapp.disabilityCertification.current': [],
  'miniapp.disabilityCertification.submit': [],
  'miniapp.materials.read': [],
} as const satisfies Record<MiniappRbacP0RouteKey, readonly never[]>;

const ADMIN_AUDIT_ROUTE_KEYS = [
  'admin.companyOnboarding.auditTasks.list',
  'admin.companyOnboarding.auditTasks.detail',
  'admin.companyOnboarding.auditTasks.logs',
  'admin.companyOnboarding.review',
  'admin.jobPostingAudit.tasks.list',
  'admin.jobPostingAudit.tasks.detail',
  'admin.jobPostingAudit.tasks.logs',
  'admin.jobPostingAudit.review',
  'admin.disabilityCertification.tasks.list',
  'admin.disabilityCertification.tasks.detail',
  'admin.disabilityCertification.logs',
  'admin.disabilityCertification.statusHistory',
  'admin.disabilityCertification.review',
] as const satisfies readonly AdminRbacP0RouteKey[];

const ADMIN_LEAD_ROUTE_KEYS = [
  'admin.applicationLeads.list',
  'admin.applicationLeads.detail',
  'admin.applicationLeads.assign',
  'admin.applicationLeads.follow',
  'admin.applicationLeads.complete',
] as const satisfies readonly AdminRbacP0RouteKey[];

const ADMIN_RUNTIME_ENFORCED_ROUTE_KEYS = [
  ...(Object.keys(ADMIN_RBAC_P0_ROUTE_PERMISSIONS) as AdminRbacP0RouteKey[]),
] as const satisfies readonly AdminRbacP0RouteKey[];

const ENTERPRISE_RUNTIME_ENFORCED_ROUTE_KEYS = [
  ...(Object.keys(ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS) as EnterpriseRbacP0RouteKey[]),
] as const satisfies readonly EnterpriseRbacP0RouteKey[];

const MINIAPP_RUNTIME_ENFORCED_ROUTE_KEYS = [
  ...(Object.keys(MINIAPP_RBAC_P0_ROUTE_PERMISSIONS) as MiniappRbacP0RouteKey[]),
] as const satisfies readonly MiniappRbacP0RouteKey[];

const WRITE_ACTION_ROUTE_KEYS = [
  'admin.companyMembers.updateTier',
  'admin.companyOnboarding.review',
  'admin.jobPostingAudit.review',
  'admin.disabilityCertification.review',
  'admin.applicationLeads.assign',
  'admin.applicationLeads.follow',
  'admin.applicationLeads.complete',
  'admin.settings.accounts.write',
  'admin.settings.roles.write',
  'admin.settings.risk.write',
  'admin.settings.risk.disposition',
  'admin.settings.risk.rules.create',
  'admin.settings.risk.rules.update',
  'admin.settings.risk.rules.toggle',
  'admin.settings.systemConfigs.update',
  'enterprise.companyOnboarding.submit',
  'enterprise.companyProfile.update',
  'enterprise.companyAlbum.prepare',
  'enterprise.companyAlbum.submit',
  'enterprise.companyAlbum.delete',
  'enterprise.companyAlbum.reorder',
  'enterprise.jobs.saveDraft',
  'enterprise.jobs.submit',
  'enterprise.jobs.publish',
  'enterprise.jobs.offline',
  'enterprise.jobs.delete',
  'enterprise.applications.markViewed',
  'enterprise.applications.markNotSuitable',
  'enterprise.applications.inviteInterview',
  'enterprise.interviews.cancel',
  'enterprise.interviews.markPending',
  'enterprise.interviews.complete',
  'enterprise.interviews.markPassed',
  'enterprise.interviews.markNotPassed',
  'enterprise.interviews.reinvite',
  'enterprise.accountSettings.manage',
  'miniapp.resume.save',
  'miniapp.resume.attachments.write',
  'miniapp.profile.avatar.write',
  'miniapp.jobExpectations.create',
  'miniapp.jobExpectations.update',
  'miniapp.jobExpectations.delete',
  'miniapp.jobExpectations.setCurrent',
  'miniapp.jobExpectations.current.update',
  'miniapp.applications.precheck',
  'miniapp.applications.create',
  'miniapp.interviews.accept',
  'miniapp.interviews.reject',
  'miniapp.disabilityCertification.submit',
] as const satisfies readonly RbacP0RouteKey[];

export const RBAC_P0_ROUTE_PERMISSIONS = {
  ...ADMIN_RBAC_P0_ROUTE_PERMISSIONS,
  ...ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS,
  ...MINIAPP_RBAC_P0_ROUTE_PERMISSIONS,
} as const satisfies Record<RbacP0RouteKey, readonly RbacP0PermissionCode[]>;

function getRouteSurface(routeKey: RbacP0RouteKey): RbacP0RouteSurface {
  if (routeKey.startsWith('admin.')) {
    return 'admin';
  }
  if (routeKey.startsWith('enterprise.')) {
    return 'enterprise';
  }

  return 'miniapp';
}

function getRouteDataScope(routeKey: RbacP0RouteKey): RbacP0DataScope {
  if ((ADMIN_AUDIT_ROUTE_KEYS as readonly string[]).includes(routeKey)) {
    return 'platform_audit_scope';
  }
  if ((ADMIN_LEAD_ROUTE_KEYS as readonly string[]).includes(routeKey)) {
    return 'platform_lead_scope';
  }
  if (routeKey.startsWith('admin.')) {
    return 'platform_global';
  }
  if (routeKey.startsWith('enterprise.')) {
    return 'enterprise_company';
  }
  if (
    routeKey === 'miniapp.jobs.list' ||
    routeKey === 'miniapp.jobs.detail' ||
    routeKey === 'miniapp.companyDetail.get' ||
    routeKey === 'miniapp.companyDetail.logoFile' ||
    routeKey === 'miniapp.companyDetail.albumFile' ||
    routeKey === 'miniapp.companyDetail.staticMap'
  ) {
    return 'public';
  }

  return 'miniapp_self';
}

function createRoutePermissionMetadata(routeKey: RbacP0RouteKey): RbacP0RoutePermissionMetadata {
  const runtimeEnforcedRoutes = (
    routeKey.startsWith('admin.')
      ? ADMIN_RUNTIME_ENFORCED_ROUTE_KEYS
      : routeKey.startsWith('enterprise.')
        ? ENTERPRISE_RUNTIME_ENFORCED_ROUTE_KEYS
        : MINIAPP_RUNTIME_ENFORCED_ROUTE_KEYS
  ) as readonly string[];
  const runtimeEnforced = runtimeEnforcedRoutes.includes(routeKey);
  const runtimeEnforcementStage: RbacP0RuntimeEnforcementStage = runtimeEnforced
    ? 'runtime_enforced'
    : 'registry_only';

  return {
    surface: getRouteSurface(routeKey),
    action: (WRITE_ACTION_ROUTE_KEYS as readonly string[]).includes(routeKey) ? 'write' : 'read',
    permissions: RBAC_P0_ROUTE_PERMISSIONS[routeKey],
    dataScope: getRouteDataScope(routeKey),
    runtimeEnforced,
    runtimeEnforcementStage,
  };
}

export const RBAC_P0_ROUTE_PERMISSION_METADATA = Object.fromEntries(
  (Object.keys(RBAC_P0_ROUTE_PERMISSIONS) as RbacP0RouteKey[]).map((routeKey) => [
    routeKey,
    createRoutePermissionMetadata(routeKey),
  ]),
) as Record<RbacP0RouteKey, RbacP0RoutePermissionMetadata>;

export function getRequiredRoutePermissions(routeKey: RbacP0RouteKey): readonly RbacP0PermissionCode[] {
  return RBAC_P0_ROUTE_PERMISSION_METADATA[routeKey].permissions;
}

export function getRoutePermissionMetadata(routeKey: RbacP0RouteKey): RbacP0RoutePermissionMetadata {
  return RBAC_P0_ROUTE_PERMISSION_METADATA[routeKey];
}
