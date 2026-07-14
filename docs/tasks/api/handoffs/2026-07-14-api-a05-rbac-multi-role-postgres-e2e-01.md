# API-A05-RBAC-MULTI-ROLE-POSTGRES-E2E-01

- 日期：2026-07-14
- 分支：`feat/api-a05-rbac-multi-role-postgres-e2e-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-rbac-multi-role-postgres-e2e-20260714`

## 本轮范围

只落 RBAC 真链路第一刀的 PostgreSQL 闭环，选企业端最稳定链路：

1. 企业账号创建时写正式 `rbac_account_roles`
2. enterprise real session 不再用 `AuthSession.roleCode` 当权限真源
3. 用本地 PostgreSQL 合同锁住“旧 token 在解绑后权限立刻失效”

未扩到平台账号 runtime、多角色管理 API、data scope、前端页面或完整大而全 E2E。

## 本轮改动

1. `prisma/schema.prisma`
   - 新增正式关系模型 `RbacAccountRole`。
   - `AuthAccount` / `RbacRole` 补关系声明。
2. `prisma/migrations/20260714183000_rbac_account_role_bindings/migration.sql`
   - 建 `rbac_account_roles` 表和索引。
   - 从既有 `auth_accounts.roleCode` 向关系表做最小回填，兼容 `admin -> platform`、`enterprise -> enterprise`。
3. `apps/api/src/modules/apps/enterprise/rbac/enterprise-account.prisma-repository.ts`
   - 企业账号创建改为事务写入：
     - `auth_accounts`
     - `rbac_account_roles`
4. `apps/api/src/modules/domain/auth/auth.repository.ts`
   - 新增 enterprise runtime access 查询：从 `auth_account -> rbac_account_roles -> rbac_roles -> rbac_role_permissions` 聚合有效角色和权限。
   - 停用角色、解绑角色不会继续进入运行时权限结果。
5. `apps/api/src/modules/foundation/auth/session-adapter.ts`
   - enterprise real session 异步解析改为读取正式关系表聚合结果。
   - 账号存在但无有效绑定时，仍返回 enterprise requestContext，由 guard 落成结构化 `403 AUTH_PERMISSION_DENIED`。
6. `apps/api/test/rbac-multi-role-postgres-e2e.contract.test.ts`
   - 新增 PostgreSQL 合同：
     - header 模式创建企业管理员账号
     - 确认 `rbac_account_roles` 已写入
     - password login 拿到 bearer token
     - real session 访问 `GET /api/v1/enterprise/workbench/summary` 成功
     - 直接删除绑定关系后，旧 token 再访问返回 `403 AUTH_PERMISSION_DENIED`

## 验证

1. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm exec prisma generate --schema prisma/schema.prisma`
2. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm exec prisma migrate deploy --schema prisma/schema.prisma`
3. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/rbac-multi-role-postgres-e2e.contract.test.ts`
4. `pnpm --filter @nuanyi/api typecheck`
5. `pnpm --filter @nuanyi/api build`
6. `git diff --check`

## 风险

1. 本轮只把 enterprise real session 切到正式 `account-role -> role-permission` 真源；admin / miniapp 还没一起切。
2. 关系表已建并已支持多行绑定，但本轮只锁住“单账号绑定存在/解绑失效”的第一刀，不代表完整多角色 API 与读模型已全收口。
3. `AuthSession.roleCode` 仍保留兼容字段给旧响应和 header seam；但 enterprise real session 本轮已不再用它做权限真源。

## 下一步

1. 下一刀可继续补：
   - enterprise 多角色并集读回
   - 平台 surface 同样切到关系表真源
   - 停用角色后的旧 token 权限失效合同
2. 若前端要先接真实 RBAC，可优先基于这轮关系表真源继续补账号角色 binding 正式 API。

## Git

- 当前分支：`feat/api-a05-rbac-multi-role-postgres-e2e-20260714`
- 当前提交：待本轮提交
- 工作树：提交后保持 clean
