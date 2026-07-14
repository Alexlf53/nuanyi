# API-A05-ENTERPRISE-ACCOUNT-ROLE-BINDING-RUNTIME-ALIGN-01

- 日期：2026-07-14
- 分支：`feat/api-a05-rbac-multi-role-postgres-e2e-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-rbac-multi-role-postgres-e2e-20260714`

## 本轮范围

只修企业账号绑定/解绑契约，让它与已合入的 `rbac_account_roles` 真源一致：

1. 企业账号角色查询 / replace / 空数组解绑
2. 正式写 `rbac_account_roles`
3. `roles[]` 读模型与关系表一致
4. 最小 PostgreSQL contract 证明绑定后权限生效、解绑后同一 token 失效

未扩到平台账号 API、platform runtime、data scope 或前端页面。

## 本轮改动

1. `apps/api/src/modules/apps/enterprise/rbac/rbac.dto.ts`
   - 新增 `EnterpriseAccountRoleDto`、`EnterpriseAccountRoleReplaceDto`、`EnterpriseAccountRoleListDto`。
   - `EnterpriseAccountDto` 补 `roles[]`，保留兼容期 `roleName` / `scopeLabel` 投影。
2. `apps/api/src/modules/apps/enterprise/rbac/enterprise-account.prisma-repository.ts`
   - 企业账号列表改为从 `rbac_account_roles -> rbac_roles` 读 `roles[]`。
   - 新增账号角色查询 / replace。
   - `replaceRoles` 改为正式写关系表，并同步维护兼容期 `auth_accounts.roleCode` 投影。
3. `apps/api/src/modules/apps/enterprise/rbac/rbac.application-service.ts`
   - 新增 `listAccountRoles` / `replaceAccountRoles`。
   - 继续限制当前 stop line：`roleIds` 仅支持 `0/1`。
   - 停用角色拒绝绑定；跨企业账号返回 404；绑定/解绑补审计。
4. `apps/api/src/modules/apps/enterprise/rbac/rbac.controller.ts`
   - 新增：
     - `GET /api/v1/enterprise/accounts/:accountId/roles`
     - `PUT /api/v1/enterprise/accounts/:accountId/roles`
5. `apps/api/test/enterprise-account-role-binding-contract.test.ts`
   - PostgreSQL 合同锁住：
     - header admin 创建 HR 账号
     - 正式 endpoint 绑定成 Admin
     - 同一 bearer token 在 real session 下获得账号写权限
     - 再用正式 endpoint 空数组解绑
     - 同一 bearer token 随后返回 `403 AUTH_PERMISSION_DENIED`

## 验证

1. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm exec prisma generate --schema prisma/schema.prisma`
2. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/enterprise-account-role-binding-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

## 风险

1. 本轮写链已切到正式关系表，但 stop line 仍只支持单账号 `0/1` 角色 replace，不是完整多角色 API。
2. 兼容期 `auth_accounts.roleCode` 仍保留为投影字段，避免旧响应和旧登录口径立即断裂；enterprise real session 已不再靠它判权。

## 下一步

1. 若继续 RBAC 主线，下一刀可把平台账号绑定/解绑也收口到关系表真源。
2. 若前端先接企业账号角色页，可直接用本轮正式 endpoint 和 `roles[]` 读模型。

## Git

- 当前分支：`feat/api-a05-rbac-multi-role-postgres-e2e-20260714`
- 当前提交：待本轮提交
- 工作树：提交后保持 clean
