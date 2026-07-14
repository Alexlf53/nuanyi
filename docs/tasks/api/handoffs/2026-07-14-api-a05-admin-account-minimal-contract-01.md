# API-A05-ADMIN-ACCOUNT-MINIMAL-CONTRACT-01

- 日期：2026-07-14
- 分支：`feat/api-a05-admin-account-minimal-contract-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-admin-account-minimal-contract-20260714`

## 本轮范围

只补平台账号最小正式 API 契约，先解锁平台端账号页真实读回：

1. `GET /api/v1/admin/settings/accounts`
2. `POST /api/v1/admin/settings/accounts`
3. `PATCH /api/v1/admin/settings/accounts/:accountId/status`
4. 最小平台账号 DTO 与 HTTP contract

未扩到平台多角色绑定、完整账号管理、真实 admin session 真源切换或前端页面。

## 本轮改动

1. `apps/api/src/modules/apps/admin/rbac/admin-account.controller.ts`
   - 新增平台账号最小正式 endpoint：
     - `GET /api/v1/admin/settings/accounts`
     - `POST /api/v1/admin/settings/accounts`
     - `PATCH /api/v1/admin/settings/accounts/:accountId/status`
   - 统一复用 `admin.settings.accounts.write` 路由权限 metadata。
2. `apps/api/src/modules/apps/admin/rbac/admin-account.prisma-repository.ts`
   - 平台账号列表改为真实读取 `auth_accounts + rbac_account_roles + rbac_roles`。
   - 创建账号时真实写入 `auth_accounts` 与 `rbac_account_roles`，并保留兼容期 `roleCode` 投影。
   - 状态切换真实写回 `auth_accounts.status`。
3. `apps/api/src/modules/apps/admin/rbac/rbac.application-service.ts`
   - 新增 `listAccounts` / `createAccount` / `updateAccountStatus`。
   - 边界校验：手机号、角色存在、停用角色拒绝、重复手机号冲突。
   - 写操作补最小审计留痕。
4. `apps/api/src/modules/apps/admin/rbac/rbac.dto.ts`
   - 新增平台账号最小 DTO：
     - `AdminAccountRoleDto`
     - `AdminAccountDto`
     - `AdminAccountListDto`
     - `AdminAccountCreateDto`
     - `AdminAccountStatusUpdateDto`
   - 读模型至少包含 `accountId`、`name`、`phone`、`status`、`roles`，并保留兼容期 `roleCode`。
5. `apps/api/src/modules/apps/admin-bff/admin-bff.module.ts`
   - 注册平台账号 controller 与 Prisma repository provider。
6. `apps/api/test/admin-account-minimal-contract.test.ts`
   - PostgreSQL HTTP 合同锁住：
     - 无权限 session 读列表返回 403
     - 创建平台账号成功
     - 列表读回真实 Prisma 数据
     - 重复手机号返回 409
     - 状态切换成功
     - 应用重启后列表仍能读回 `disabled` 状态

## 验证

1. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/admin-account-minimal-contract.test.ts`
2. `pnpm --filter @nuanyi/api typecheck`
3. `pnpm --filter @nuanyi/api build`
4. `git diff --check`

## 风险

1. 本轮只解锁平台账号列表/创建/状态切换；多角色绑定、解绑、真实 admin session 持久化角色解析仍未收口。
2. `roles[]` 已来自关系表真源，但当前创建口仍只支持一个初始角色，是本轮 stop line。

## 下一步

1. 若平台端继续接真实账号页，可直接使用本轮列表/创建/状态切换接口。
2. 后续再补平台账号角色绑定/解绑正式 endpoint，并把 admin real session 真源切到 `rbac_account_roles`。

## Git

- 当前分支：`feat/api-a05-admin-account-minimal-contract-20260714`
- 当前提交：待本轮提交
- 工作树：提交后保持 clean
