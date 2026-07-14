# API-A05-RBAC-MULTI-ROLE-RESOLUTION-01

日期：2026-07-14

## 本轮进展

- 补齐正式 Prisma RBAC 关系模型：`schema.prisma` 新增 `RbacAccountRole`，`AuthAccount` / `RbacRole` 建立正式 relation，并新增 `20260714154000_rbac_account_role_binding` migration 创建 `rbac_account_roles`、补外键、按 `auth_accounts.roleCode -> rbac_roles` 回填既有绑定。
- 企业账号创建改为通过正式 Prisma relation 在创建 `auth_accounts` 时同步写入 `rbac_account_roles`；不再走 raw SQL 临时写库链路。
- 真实 session 的 enterprise 权限解析现在只认 `auth_sessions -> auth_accounts -> rbac_account_roles -> rbac_role_permissions`；不再依赖 `roleCode` / preset / header seam 作为 real session 权限真源。
- `RbacPermissionSource` 改为走 Prisma relation 读取账号绑定角色与权限；不再查询 schema 中不存在的运行时字段，也不再吞掉错误后回退兼容权限。
- 修正 platform surface 映射：运行时权限查询统一将平台 RBAC surface `platform` 映射到 `auth_accounts.surface = 'admin'`；migration 回填统一将 `admin -> platform`，避免平台账号查不到绑定或历史回填漏写。
- `rbac-session-seam` / `rbac-route-guard-coverage` / `enterprise-auth-prisma-source-runtime` 三条合同已按统一后的链路通过。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`：通过
- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/rbac-route-guard-coverage-http-contract.test.ts`：通过
- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/enterprise-auth-prisma-source-runtime-contract.test.ts`：通过
- `pnpm --filter @nuanyi/api typecheck`：通过
- `pnpm --filter @nuanyi/api build`：通过
- `git diff --check`：通过

## 当前阻塞

- 无。当前剩余动作仅为提交后进入 CR。

## Git

- 本轮追加提交：`fix: align admin platform surface mapping`
- 当前工作树：clean
