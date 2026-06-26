import {
  CompanyAuthStatus,
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  getCompanyAuthStatusMeta,
  hasEnterprisePermission,
  isEnterpriseAdminSession,
  type EnterpriseSession,
} from '../src';

const adminSession: EnterpriseSession = {
  account: {
    id: 'account-admin',
    name: '企业管理员',
    phone: '13800000000',
  },
  company: {
    id: 'company-1',
    name: '暖益科技有限公司',
    shortName: '暖益科技',
    authStatus: CompanyAuthStatus.Approved,
  },
  roles: [EnterpriseRoleCode.Admin],
  permissions: [EnterprisePermissionCode.DashboardView, EnterprisePermissionCode.RbacManage],
  dataScope: EnterpriseDataScope.Company,
};

const hrSession: EnterpriseSession = {
  ...adminSession,
  roles: [EnterpriseRoleCode.Hr],
  permissions: [EnterprisePermissionCode.DashboardView],
  dataScope: EnterpriseDataScope.Self,
};

const adminIsAdmin: boolean = isEnterpriseAdminSession(adminSession);
const hrCanManageRbac: boolean = hasEnterprisePermission(
  hrSession,
  EnterprisePermissionCode.RbacManage,
);
const approvedMeta = getCompanyAuthStatusMeta(CompanyAuthStatus.Approved);

void adminIsAdmin;
void hrCanManageRbac;
void approvedMeta;
