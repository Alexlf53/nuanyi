# ADMIN-CR-02 Session Trust Boundary

## 任务

平台端请求准备消费 API token/session；本地 `roleCode`、`accountId` 和缺失权限不能成为授权真源。

## 改动

- `admin-api-client.ts` 保存/读取 token，并在需要 session 的请求中只发送 `Authorization: Bearer <token>`；保留 account/role 元数据 getter 仅用于兼容显示，不再发送对应授权 header。
- `admin-auth-client.ts` 暴露 `saveAdminAuthSession`，透传服务端 token 与可选 session 元数据。
- `admin-permission-facade.ts` 在权限缺失时 fail closed，保留现有权限类型和 entrypoint。
- 新增 session trust boundary guard，覆盖 Bearer、无 role/account 授权 header、token 保存 seam、401/403 前置错误边界和 fail-closed 行为。
- 未修改业务页面、状态机或假造平台角色权限。

## 验证

- `../api/node_modules/.bin/tsx scripts/source-guards/admin-session-trust-boundary.typecheck.ts`（`apps/admin-web` cwd）：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：待提交前复核。

## 等待的 API 合同

- 登录/刷新接口需返回可保存的 `token`，并明确 token 生命周期、撤销与刷新方式。
- 受保护 API 需以 `Authorization: Bearer <token>` 解析平台 session，不再以 `x-admin-session-account-id` 或 `x-admin-session-role-code` 决定授权。
- API 需提供当前账号/角色/权限返回及稳定 401/403 错误 envelope；前端收到 401/403 后由页面进入明确错误或重新登录流程。

## Git

- 分支：`fix/admin-cr-session-trust-boundary-20260713`。
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-cr-session-trust-boundary-20260713`。
- 提交：本轮聚焦提交，提交后以 `git log -1` 核对。
