# API-A05-ADMIN-ACCOUNT-ROLE-BINDING-01

- 日期：2026-07-14
- 分支：`feat/api-a05-admin-account-role-binding-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-admin-account-role-binding-20260714`
- 基线：`main@e3f5b6fc`

## 本轮范围

只补平台账号角色查询 / 绑定 / 解绑正式 API，并把读写链对齐到 `rbac_account_roles` 真源：

1. 查询某个平台账号当前绑定角色
2. 绑定角色写入 `rbac_account_roles`
3. 空数组解绑并重新读回
4. 未知角色 / 停用角色 / 无权限访问返回结构化 4xx

未扩到企业端、小程序、平台账号新增/启停逻辑重构或多角色运行时解析。

## 本轮改动

1. `apps/api/src/modules/apps/admin/rbac/admin-account.controller.ts`
   - 新增：
     - `GET /api/v1/admin/settings/accounts/:accountId/roles`
     - `PUT /api/v1/admin/settings/accounts/:accountId/roles`
   - 统一复用 `admin.settings.accounts.write` 路由权限 metadata。
2. `apps/api/src/modules/apps/admin/rbac/rbac.dto.ts`
   - 新增 `AdminAccountRoleListDto`
   - 新增 `AdminAccountRoleReplaceDto`
3. `apps/api/src/modules/apps/admin/rbac/rbac.application-service.ts`
   - 新增 `listAccountRoles` / `replaceAccountRoles`
   - 边界校验 `roleIds`
   - 未知角色返回 404，停用角色返回 409，无权限沿 guard / session 返回结构化 403
   - 绑定/解绑后补最小审计写口
4. `apps/api/src/modules/apps/admin/rbac/admin-account.prisma-repository.ts`
   - 新增平台账号角色查询与 replace 写链
   - 正式写 `rbac_account_roles`
   - 兼容期同步 `auth_accounts.roleCode = roleIds[0] ?? null`
   - 读模型改为从关系表回填 `roles[]`
5. `apps/api/test/admin-account-role-binding-contract.test.ts`
   - 新增 PostgreSQL HTTP contract，锁住查询 / 绑定 / 解绑 / 未知角色 / 停用角色 / 无权限访问

## 验证

1. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/admin-account-role-binding-contract.test.ts`
   - 通过。
2. `pnpm --filter @nuanyi/api typecheck`
   - 通过。
3. `pnpm --filter @nuanyi/api build`
   - 通过。
4. `git diff --check`
   - 通过。

## 风险

1. 本轮已支持平台账号多角色 relation 写链，但平台 real-session 多角色权限并集解析不在本轮范围。
2. `roleCode` 仍保留兼容期投影，仅用于兼容旧读口，不是本轮新增的权限真源。

## 下一步

1. 平台端账号页现在可正式接入账号角色查询 / 绑定 / 解绑 API。
2. 后续若进入平台 real-session 多角色解析，再把运行时真源完全收束到 `rbac_account_roles -> rbac_roles -> rbac_role_permissions`。

## Git

- 当前分支：`feat/api-a05-admin-account-role-binding-20260714`
- 当前提交：待本轮提交
- 工作树：提交后保持 clean
