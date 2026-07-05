import {
  EnterprisePermissionCode,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';

export type AdminRbacP0RouteKey =
  | 'admin.dashboard.read'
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
  | 'admin.settings.accounts.write'
  | 'admin.settings.roles.write'
  | 'admin.settings.operationLogs.read'
  | 'admin.settings.risk.read'
  | 'admin.settings.risk.write';

export type EnterpriseRbacP0RouteKey =
  | 'enterprise.dashboard.read'
  | 'enterprise.companyOnboarding.current'
  | 'enterprise.companyOnboarding.submit'
  | 'enterprise.companyProfile.read'
  | 'enterprise.companyProfile.update'
  | 'enterprise.jobs.list'
  | 'enterprise.jobs.detail'
  | 'enterprise.jobs.saveDraft'
  | 'enterprise.jobs.submit'
  | 'enterprise.jobs.publish'
  | 'enterprise.jobs.offline'
  | 'enterprise.jobs.delete'
  | 'enterprise.resumes.list'
  | 'enterprise.resumes.detail'
  | 'enterprise.applications.list'
  | 'enterprise.applications.detail'
  | 'enterprise.applications.markSuitable'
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
  | 'enterprise.accountSettings.manage';

export type MiniappRbacP0RouteKey =
  | 'miniapp.jobs.list'
  | 'miniapp.jobs.detail'
  | 'miniapp.resume.current'
  | 'miniapp.resume.save'
  | 'miniapp.applications.precheck'
  | 'miniapp.applications.create'
  | 'miniapp.interviews.list'
  | 'miniapp.interviews.detail'
  | 'miniapp.interviews.accept'
  | 'miniapp.interviews.reject'
  | 'miniapp.disabilityCertification.current'
  | 'miniapp.disabilityCertification.submit';

export type RbacP0RouteKey = AdminRbacP0RouteKey | EnterpriseRbacP0RouteKey | MiniappRbacP0RouteKey;
export type RbacP0PermissionCode = PlatformPermissionCode | EnterprisePermissionCode;

export const ADMIN_RBAC_P0_ROUTE_PERMISSIONS = {
  'admin.dashboard.read': [PlatformPermissionCode.DashboardRead],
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
  'admin.settings.accounts.write': [PlatformPermissionCode.AccountWrite],
  'admin.settings.roles.write': [PlatformPermissionCode.RoleWrite],
  'admin.settings.operationLogs.read': [PlatformPermissionCode.OperationLogRead],
  'admin.settings.risk.read': [PlatformPermissionCode.RiskRead],
  'admin.settings.risk.write': [PlatformPermissionCode.RiskWrite],
} as const satisfies Record<AdminRbacP0RouteKey, readonly PlatformPermissionCode[]>;

export const ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS = {
  'enterprise.dashboard.read': [EnterprisePermissionCode.DashboardView],
  'enterprise.companyOnboarding.current': [EnterprisePermissionCode.CompanyView],
  'enterprise.companyOnboarding.submit': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.companyProfile.read': [EnterprisePermissionCode.CompanyView],
  'enterprise.companyProfile.update': [EnterprisePermissionCode.CompanyEdit],
  'enterprise.jobs.list': [EnterprisePermissionCode.JobView],
  'enterprise.jobs.detail': [EnterprisePermissionCode.JobView],
  'enterprise.jobs.saveDraft': [EnterprisePermissionCode.JobCreate],
  'enterprise.jobs.submit': [EnterprisePermissionCode.JobPublish],
  'enterprise.jobs.publish': [EnterprisePermissionCode.JobPublish],
  'enterprise.jobs.offline': [EnterprisePermissionCode.JobOffline],
  'enterprise.jobs.delete': [EnterprisePermissionCode.JobEdit],
  'enterprise.resumes.list': [EnterprisePermissionCode.ApplicationView],
  'enterprise.resumes.detail': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.list': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.detail': [EnterprisePermissionCode.ApplicationView],
  'enterprise.applications.markSuitable': [EnterprisePermissionCode.ApplicationUpdateStatus],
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
  'enterprise.accountSettings.manage': [EnterprisePermissionCode.RbacManage],
} as const satisfies Record<EnterpriseRbacP0RouteKey, readonly EnterprisePermissionCode[]>;

export const MINIAPP_RBAC_P0_ROUTE_PERMISSIONS = {
  'miniapp.jobs.list': [],
  'miniapp.jobs.detail': [],
  'miniapp.resume.current': [],
  'miniapp.resume.save': [],
  'miniapp.applications.precheck': [],
  'miniapp.applications.create': [],
  'miniapp.interviews.list': [],
  'miniapp.interviews.detail': [],
  'miniapp.interviews.accept': [],
  'miniapp.interviews.reject': [],
  'miniapp.disabilityCertification.current': [],
  'miniapp.disabilityCertification.submit': [],
} as const satisfies Record<MiniappRbacP0RouteKey, readonly never[]>;

export const RBAC_P0_ROUTE_PERMISSIONS = {
  ...ADMIN_RBAC_P0_ROUTE_PERMISSIONS,
  ...ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS,
  ...MINIAPP_RBAC_P0_ROUTE_PERMISSIONS,
} as const satisfies Record<RbacP0RouteKey, readonly RbacP0PermissionCode[]>;

export function getRequiredRoutePermissions(routeKey: RbacP0RouteKey): readonly RbacP0PermissionCode[] {
  return RBAC_P0_ROUTE_PERMISSIONS[routeKey];
}
