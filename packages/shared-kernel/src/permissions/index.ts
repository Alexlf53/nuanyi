import { PlatformRoleCode } from '../enums';

export enum PermissionType {
  Menu = 'menu',
  Button = 'button',
  Data = 'data',
}

export enum PlatformPermissionCode {
  DashboardRead = 'platform:dashboard:read',
  AuditRead = 'platform:audit:read',
  AuditReview = 'platform:audit:review',
  LeadRead = 'platform:lead:read',
  LeadAssign = 'platform:lead:assign',
  LeadFollow = 'platform:lead:follow',
  ApplicationOverrideStatus = 'platform:application:override_status',
  RiskRead = 'platform:risk:read',
  RiskWrite = 'platform:risk:write',
  AccountWrite = 'platform:account:write',
  RoleWrite = 'platform:role:write',
  OperationLogRead = 'platform:operation_log:read',
}

export enum EnterpriseRoleCode {
  Admin = 'enterprise_admin',
  Hr = 'enterprise_hr',
  Readonly = 'enterprise_readonly',
}

export enum EnterpriseDataScope {
  Self = 'self',
  Company = 'company',
}

export enum EnterprisePermissionCode {
  DashboardView = 'enterprise.dashboard.view',
  CompanyView = 'enterprise.company.view',
  CompanyEdit = 'enterprise.company.edit',
  JobView = 'enterprise.job.view',
  JobCreate = 'enterprise.job.create',
  JobEdit = 'enterprise.job.edit',
  JobPublish = 'enterprise.job.publish',
  JobOffline = 'enterprise.job.offline',
  ApplicationView = 'enterprise.application.view',
  ApplicationUpdateStatus = 'enterprise.application.update_status',
  InterviewView = 'enterprise.interview.view',
  InterviewCreate = 'enterprise.interview.create',
  InterviewUpdate = 'enterprise.interview.update',
  RbacManage = 'enterprise.rbac.manage',
}

export const LegacyInitializationPermissionCodes = {
  JobRead: 'job:read',
  JobWrite: 'job:write',
} as const;

export const enterpriseAdminPermissions = [
  EnterprisePermissionCode.DashboardView,
  EnterprisePermissionCode.CompanyView,
  EnterprisePermissionCode.CompanyEdit,
  EnterprisePermissionCode.JobView,
  EnterprisePermissionCode.JobCreate,
  EnterprisePermissionCode.JobEdit,
  EnterprisePermissionCode.JobPublish,
  EnterprisePermissionCode.JobOffline,
  EnterprisePermissionCode.ApplicationView,
  EnterprisePermissionCode.ApplicationUpdateStatus,
  EnterprisePermissionCode.InterviewView,
  EnterprisePermissionCode.InterviewCreate,
  EnterprisePermissionCode.InterviewUpdate,
  EnterprisePermissionCode.RbacManage,
] as const;

export const enterpriseHrPermissions = [
  EnterprisePermissionCode.DashboardView,
  EnterprisePermissionCode.CompanyView,
  EnterprisePermissionCode.JobView,
  EnterprisePermissionCode.JobCreate,
  EnterprisePermissionCode.JobEdit,
  EnterprisePermissionCode.JobPublish,
  EnterprisePermissionCode.JobOffline,
  EnterprisePermissionCode.ApplicationView,
  EnterprisePermissionCode.ApplicationUpdateStatus,
  EnterprisePermissionCode.InterviewView,
  EnterprisePermissionCode.InterviewCreate,
  EnterprisePermissionCode.InterviewUpdate,
] as const;

export const enterpriseReadonlyPermissions = [
  EnterprisePermissionCode.DashboardView,
  EnterprisePermissionCode.ApplicationView,
] as const;

export interface RoleDefinition<TRole extends string = string, TPermission extends string = string> {
  roleId: TRole;
  roleName: string;
  permissionCodes: readonly TPermission[];
  memberCount: number;
  protected?: boolean;
  scopeLabel?: string;
  menuScopeLabel?: string;
  dataScopeLabel?: string;
  statusLabel?: string;
  roleStatus: 'active' | 'disabled';
}

export const PermissionCodes = {
  ...LegacyInitializationPermissionCodes,
  ...PlatformPermissionCode,
} as const;

export interface PermissionDefinition<TCode extends string = string> {
  code: TCode;
  name: string;
  type: PermissionType;
  description: string;
}

export const platformPermissionDefinitions: Record<
  PlatformPermissionCode,
  PermissionDefinition<PlatformPermissionCode>
> = {
  [PlatformPermissionCode.DashboardRead]: {
    code: PlatformPermissionCode.DashboardRead,
    name: '工作台查看',
    type: PermissionType.Menu,
    description: '查看平台工作台待办入口和统计卡片。',
  },
  [PlatformPermissionCode.AuditRead]: {
    code: PlatformPermissionCode.AuditRead,
    name: '审核中心查看',
    type: PermissionType.Menu,
    description: '查看残疾证、企业入驻和职位发布审核任务。',
  },
  [PlatformPermissionCode.AuditReview]: {
    code: PlatformPermissionCode.AuditReview,
    name: '审核处理',
    type: PermissionType.Button,
    description: '提交审核通过、驳回或人工复核处理结果。',
  },
  [PlatformPermissionCode.LeadRead]: {
    code: PlatformPermissionCode.LeadRead,
    name: '投递线索查看',
    type: PermissionType.Menu,
    description: '查看平台投递线索池和线索详情。',
  },
  [PlatformPermissionCode.LeadAssign]: {
    code: PlatformPermissionCode.LeadAssign,
    name: '线索分配',
    type: PermissionType.Button,
    description: '领取、分配或调整投递线索负责人。',
  },
  [PlatformPermissionCode.LeadFollow]: {
    code: PlatformPermissionCode.LeadFollow,
    name: '线索跟进',
    type: PermissionType.Button,
    description: '记录求职者沟通、企业催办和下次跟进时间。',
  },
  [PlatformPermissionCode.ApplicationOverrideStatus]: {
    code: PlatformPermissionCode.ApplicationOverrideStatus,
    name: '客服代录状态',
    type: PermissionType.Button,
    description: '平台客服代录投递或面试业务状态。',
  },
  [PlatformPermissionCode.RiskRead]: {
    code: PlatformPermissionCode.RiskRead,
    name: '风控查看',
    type: PermissionType.Menu,
    description: '查看固定规则、黑白名单和风险命中记录。',
  },
  [PlatformPermissionCode.RiskWrite]: {
    code: PlatformPermissionCode.RiskWrite,
    name: '风控维护',
    type: PermissionType.Button,
    description: '维护黑名单、白名单和固定风控规则。',
  },
  [PlatformPermissionCode.AccountWrite]: {
    code: PlatformPermissionCode.AccountWrite,
    name: '平台账号维护',
    type: PermissionType.Button,
    description: '新增、编辑、启用或停用平台账号。',
  },
  [PlatformPermissionCode.RoleWrite]: {
    code: PlatformPermissionCode.RoleWrite,
    name: '平台角色维护',
    type: PermissionType.Button,
    description: '维护平台角色、菜单权限、按钮权限和数据范围。',
  },
  [PlatformPermissionCode.OperationLogRead]: {
    code: PlatformPermissionCode.OperationLogRead,
    name: '操作日志查看',
    type: PermissionType.Menu,
    description: '检索审核、代录、权限变更和黑白名单操作日志。',
  },
};

export const PLATFORM_ROLE_PERMISSION_PRESETS = {
  [PlatformRoleCode.PlatformAdmin]: Object.values(PlatformPermissionCode),
  [PlatformRoleCode.ServiceSupervisor]: [
    PlatformPermissionCode.DashboardRead,
    PlatformPermissionCode.LeadRead,
    PlatformPermissionCode.LeadAssign,
    PlatformPermissionCode.LeadFollow,
    PlatformPermissionCode.ApplicationOverrideStatus,
    PlatformPermissionCode.OperationLogRead,
  ],
  [PlatformRoleCode.ServiceStaff]: [
    PlatformPermissionCode.DashboardRead,
    PlatformPermissionCode.LeadRead,
    PlatformPermissionCode.LeadFollow,
    PlatformPermissionCode.ApplicationOverrideStatus,
  ],
  [PlatformRoleCode.Auditor]: [
    PlatformPermissionCode.DashboardRead,
    PlatformPermissionCode.AuditRead,
    PlatformPermissionCode.AuditReview,
  ],
} as const satisfies Record<PlatformRoleCode, readonly PlatformPermissionCode[]>;

export const platformRoleDefinitions: Record<
  PlatformRoleCode,
  RoleDefinition<PlatformRoleCode, PlatformPermissionCode>
> = {
  [PlatformRoleCode.PlatformAdmin]: {
    roleId: PlatformRoleCode.PlatformAdmin,
    roleName: '平台管理员',
    memberCount: 3,
    protected: true,
    statusLabel: '启用',
    roleStatus: 'active',
    scopeLabel: '全局管理',
    permissionCodes: PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.PlatformAdmin],
  },
  [PlatformRoleCode.ServiceSupervisor]: {
    roleId: PlatformRoleCode.ServiceSupervisor,
    roleName: '客服主管',
    memberCount: 6,
    protected: true,
    statusLabel: '启用',
    roleStatus: 'active',
    scopeLabel: '线索管理',
    permissionCodes: PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.ServiceSupervisor],
  },
  [PlatformRoleCode.ServiceStaff]: {
    roleId: PlatformRoleCode.ServiceStaff,
    roleName: '运营客服',
    memberCount: 18,
    protected: true,
    statusLabel: '启用',
    roleStatus: 'active',
    scopeLabel: '本人线索',
    permissionCodes: PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.ServiceStaff],
  },
  [PlatformRoleCode.Auditor]: {
    roleId: PlatformRoleCode.Auditor,
    roleName: '审核专员',
    memberCount: 5,
    protected: true,
    statusLabel: '启用',
    roleStatus: 'active',
    scopeLabel: '审核中心',
    permissionCodes: PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.Auditor],
  },
};

export const ENTERPRISE_ROLE_PERMISSION_PRESETS = {
  [EnterpriseRoleCode.Admin]: enterpriseAdminPermissions,
  [EnterpriseRoleCode.Hr]: enterpriseHrPermissions,
  [EnterpriseRoleCode.Readonly]: enterpriseReadonlyPermissions,
} as const satisfies Record<EnterpriseRoleCode, readonly EnterprisePermissionCode[]>;

export const enterpriseRoleDefinitions: Record<
  EnterpriseRoleCode,
  RoleDefinition<EnterpriseRoleCode, EnterprisePermissionCode>
> = {
  [EnterpriseRoleCode.Admin]: {
    roleId: EnterpriseRoleCode.Admin,
    roleName: '企业管理员',
    memberCount: 1,
    protected: true,
    menuScopeLabel: '全部菜单',
    dataScopeLabel: '企业全部数据',
    statusLabel: '启用',
    roleStatus: 'active',
    permissionCodes: ENTERPRISE_ROLE_PERMISSION_PRESETS[EnterpriseRoleCode.Admin],
  },
  [EnterpriseRoleCode.Hr]: {
    roleId: EnterpriseRoleCode.Hr,
    roleName: '招聘专员',
    memberCount: 1,
    protected: true,
    menuScopeLabel: '职位/简历/面试',
    dataScopeLabel: '本人负责职位',
    statusLabel: '启用',
    roleStatus: 'active',
    permissionCodes: ENTERPRISE_ROLE_PERMISSION_PRESETS[EnterpriseRoleCode.Hr],
  },
  [EnterpriseRoleCode.Readonly]: {
    roleId: EnterpriseRoleCode.Readonly,
    roleName: '只读观察员',
    memberCount: 0,
    protected: true,
    menuScopeLabel: '工作台/简历只读',
    dataScopeLabel: '企业全部数据',
    statusLabel: '停用',
    roleStatus: 'disabled',
    permissionCodes: ENTERPRISE_ROLE_PERMISSION_PRESETS[EnterpriseRoleCode.Readonly],
  },
};
