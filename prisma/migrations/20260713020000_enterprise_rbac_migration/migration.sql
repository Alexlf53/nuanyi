-- Seed the shared-kernel RBAC catalog once. Existing role mappings are preserved.
ALTER TABLE "rbac_permissions" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "rbac_roles" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;

INSERT INTO "rbac_permissions" ("code", "surface", "name", "type", "description") VALUES
  ('platform:dashboard:read', 'platform', '工作台查看', 'menu', '查看平台工作台'),
  ('platform:audit:read', 'platform', '审核中心查看', 'menu', '查看审核任务'),
  ('platform:audit:review', 'platform', '审核处理', 'button', '处理审核结果'),
  ('platform:lead:read', 'platform', '投递线索查看', 'menu', '查看投递线索'),
  ('platform:lead:assign', 'platform', '线索分配', 'button', '分配投递线索'),
  ('platform:lead:follow', 'platform', '线索跟进', 'button', '跟进投递线索'),
  ('platform:application:override_status', 'platform', '客服代录状态', 'button', '代录业务状态'),
  ('platform:risk:read', 'platform', '风控查看', 'menu', '查看风控记录'),
  ('platform:risk:write', 'platform', '风控维护', 'button', '维护风控规则'),
  ('platform:account:write', 'platform', '平台账号维护', 'button', '维护平台账号'),
  ('platform:role:write', 'platform', '平台角色维护', 'button', '维护平台角色'),
  ('platform:operation_log:read', 'platform', '操作日志查看', 'menu', '查看操作日志'),
  ('enterprise.dashboard.view', 'enterprise', '工作台查看', 'menu', '查看企业工作台'),
  ('enterprise.company.view', 'enterprise', '企业信息查看', 'menu', '查看企业信息'),
  ('enterprise.company.edit', 'enterprise', '企业信息编辑', 'button', '编辑企业信息'),
  ('enterprise.job.view', 'enterprise', '职位查看', 'menu', '查看企业职位'),
  ('enterprise.job.create', 'enterprise', '职位创建', 'button', '创建企业职位'),
  ('enterprise.job.edit', 'enterprise', '职位编辑', 'button', '编辑企业职位'),
  ('enterprise.job.publish', 'enterprise', '职位发布', 'button', '发布企业职位'),
  ('enterprise.job.offline', 'enterprise', '职位下线', 'button', '下线企业职位'),
  ('enterprise.application.view', 'enterprise', '投递查看', 'menu', '查看投递记录'),
  ('enterprise.application.update_status', 'enterprise', '投递状态更新', 'button', '更新投递状态'),
  ('enterprise.interview.view', 'enterprise', '面试查看', 'menu', '查看面试记录'),
  ('enterprise.interview.create', 'enterprise', '面试创建', 'button', '创建面试'),
  ('enterprise.interview.update', 'enterprise', '面试更新', 'button', '更新面试'),
  ('enterprise.rbac.manage', 'enterprise', '账号角色管理', 'button', '管理企业账号角色')
ON CONFLICT ("code") DO UPDATE SET
  "surface" = EXCLUDED."surface",
  "name" = EXCLUDED."name",
  "type" = EXCLUDED."type",
  "description" = EXCLUDED."description";

INSERT INTO "rbac_roles" ("id", "surface", "code", "name", "memberCount", "scopeLabel", "menuScopeLabel", "dataScopeLabel", "statusLabel") VALUES
  ('platform:platform_admin', 'platform', 'platform_admin', '平台管理员', 3, '全局管理', NULL, NULL, NULL),
  ('platform:service_supervisor', 'platform', 'service_supervisor', '客服主管', 6, '线索管理', NULL, NULL, NULL),
  ('platform:service_staff', 'platform', 'service_staff', '运营客服', 18, '本人线索', NULL, NULL, NULL),
  ('platform:auditor', 'platform', 'auditor', '审核专员', 5, '审核中心', NULL, NULL, NULL),
  ('enterprise:enterprise_admin', 'enterprise', 'enterprise_admin', '企业管理员', 1, NULL, '全部菜单', '企业全部数据', '启用'),
  ('enterprise:enterprise_hr', 'enterprise', 'enterprise_hr', '招聘专员', 1, NULL, '职位/简历/面试', '本人负责职位', '启用'),
  ('enterprise:enterprise_readonly', 'enterprise', 'enterprise_readonly', '只读观察员', 0, NULL, '工作台/简历只读', '企业全部数据', '停用')
ON CONFLICT ("id") DO UPDATE SET
  "surface" = EXCLUDED."surface",
  "code" = EXCLUDED."code",
  "name" = EXCLUDED."name",
  "memberCount" = EXCLUDED."memberCount",
  "scopeLabel" = EXCLUDED."scopeLabel",
  "menuScopeLabel" = EXCLUDED."menuScopeLabel",
  "dataScopeLabel" = EXCLUDED."dataScopeLabel",
  "statusLabel" = EXCLUDED."statusLabel";

INSERT INTO "rbac_role_permissions" ("roleId", "permissionCode") VALUES
  ('platform:platform_admin', 'platform:dashboard:read'), ('platform:platform_admin', 'platform:audit:read'), ('platform:platform_admin', 'platform:audit:review'), ('platform:platform_admin', 'platform:lead:read'), ('platform:platform_admin', 'platform:lead:assign'), ('platform:platform_admin', 'platform:lead:follow'), ('platform:platform_admin', 'platform:application:override_status'), ('platform:platform_admin', 'platform:risk:read'), ('platform:platform_admin', 'platform:risk:write'), ('platform:platform_admin', 'platform:account:write'), ('platform:platform_admin', 'platform:role:write'), ('platform:platform_admin', 'platform:operation_log:read'),
  ('platform:service_supervisor', 'platform:dashboard:read'), ('platform:service_supervisor', 'platform:lead:read'), ('platform:service_supervisor', 'platform:lead:assign'), ('platform:service_supervisor', 'platform:lead:follow'), ('platform:service_supervisor', 'platform:application:override_status'), ('platform:service_supervisor', 'platform:operation_log:read'),
  ('platform:service_staff', 'platform:dashboard:read'), ('platform:service_staff', 'platform:lead:read'), ('platform:service_staff', 'platform:lead:follow'), ('platform:service_staff', 'platform:application:override_status'),
  ('platform:auditor', 'platform:dashboard:read'), ('platform:auditor', 'platform:audit:read'), ('platform:auditor', 'platform:audit:review'),
  ('enterprise:enterprise_admin', 'enterprise.dashboard.view'), ('enterprise:enterprise_admin', 'enterprise.company.view'), ('enterprise:enterprise_admin', 'enterprise.company.edit'), ('enterprise:enterprise_admin', 'enterprise.job.view'), ('enterprise:enterprise_admin', 'enterprise.job.create'), ('enterprise:enterprise_admin', 'enterprise.job.edit'), ('enterprise:enterprise_admin', 'enterprise.job.publish'), ('enterprise:enterprise_admin', 'enterprise.job.offline'), ('enterprise:enterprise_admin', 'enterprise.application.view'), ('enterprise:enterprise_admin', 'enterprise.application.update_status'), ('enterprise:enterprise_admin', 'enterprise.interview.view'), ('enterprise:enterprise_admin', 'enterprise.interview.create'), ('enterprise:enterprise_admin', 'enterprise.interview.update'), ('enterprise:enterprise_admin', 'enterprise.rbac.manage'),
  ('enterprise:enterprise_hr', 'enterprise.dashboard.view'), ('enterprise:enterprise_hr', 'enterprise.company.view'), ('enterprise:enterprise_hr', 'enterprise.job.view'), ('enterprise:enterprise_hr', 'enterprise.job.create'), ('enterprise:enterprise_hr', 'enterprise.job.edit'), ('enterprise:enterprise_hr', 'enterprise.job.publish'), ('enterprise:enterprise_hr', 'enterprise.job.offline'), ('enterprise:enterprise_hr', 'enterprise.application.view'), ('enterprise:enterprise_hr', 'enterprise.application.update_status'), ('enterprise:enterprise_hr', 'enterprise.interview.view'), ('enterprise:enterprise_hr', 'enterprise.interview.create'), ('enterprise:enterprise_hr', 'enterprise.interview.update'),
  ('enterprise:enterprise_readonly', 'enterprise.dashboard.view'), ('enterprise:enterprise_readonly', 'enterprise.application.view')
ON CONFLICT ("roleId", "permissionCode") DO NOTHING;
