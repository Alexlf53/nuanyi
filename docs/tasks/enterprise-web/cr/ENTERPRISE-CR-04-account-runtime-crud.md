# ENTERPRISE-CR-04 Account Runtime CRUD

## 目标

企业账号、角色和权限页面接入 API-CR-05 的真实 Prisma/API 读回，移除账号列表 mock，并保持现有首次改密字段消费边界。

## 只改范围

- `apps/enterprise-web/src/features/enterprise-pages`
- `apps/enterprise-web/src/features/enterprise-session`
- `apps/enterprise-web/scripts`
- `docs/tasks/enterprise-web`

## 验收

1. 账号列表从企业 API 读回，创建员工使用现有 API，固定初始密码规则由 API 负责，前端不硬编码权限或密码业务判断。
2. Admin/HR/Readonly 角色和权限页面消费持久化 API；保存后重新读回，不使用本地 mock role/session。
3. 页面统一携带 Bearer token，401/403 显示正式错误态；不新增首次改密弹窗或拦截逻辑，只透传 API 的 `mustChangePassword`。
4. 真实 API readback smoke、typecheck、build、diff check、handoff、commit、clean 全部完成。

## 约束

只做企业账号/角色页面消费，不修改 API、shared-kernel、登录产品交互、数据范围或其他端。
