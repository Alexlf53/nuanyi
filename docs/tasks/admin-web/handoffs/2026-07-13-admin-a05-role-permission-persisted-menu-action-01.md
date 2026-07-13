# ADMIN-A05 Role Permission Persisted Menu Action

## 任务

执行 `ADMIN-A05-ROLE-PERMISSION-PERSISTED-MENU-ACTION-01`：平台菜单与角色权限维护按钮只消费既有持久化 RBAC API 的角色权限读回。

## 改动

- RBAC client 将 API `permissionCodes` 设为必填边界字段，拒绝缺失或未知权限码；保存请求完成后统一 GET 角色详情读回。
- visibility 提供 API 刷新能力，读取失败、无会话或角色缺失时清空旧权限并默认拒绝；路由缺少明确权限码继续默认拒绝。
- 角色页保存后使用 client 的详情读回更新表单，再刷新当前会话角色的 API 权限，菜单和角色维护按钮不保留旧状态。
- `adminRouteMatrix` 明确只承载导航展示元信息；guard 覆盖刷新读回与无权限码拒绝边界。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`：通过（仅构建 worktree 依赖，未改共享包）。
- `pnpm --filter @nuanyi/admin-web verify:rbac-persisted-menu-action`：通过。
- `ADMIN_RBAC_READBACK_API_BASE_URL=http://127.0.0.1:3001 pnpm --filter @nuanyi/admin-web acceptance:rbac-role-permission-readback`：通过；正常 API PUT 后 GET 列表与详情读回 `service_staff -> platform:dashboard:read`。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `git diff --check`、任务 JSON 解析：通过。
- API `http://127.0.0.1:3001/api/v1/health`：HTTP 200。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- 本 worktree 平台端 `http://127.0.0.1:3014/settings/roles`：HTTP 200。

## Contract Gap 与风险

- API role list 仅返回角色 `permissionCodes`，没有菜单/按钮 route binding；稳定权限码仅作为展示/路由元信息，实际放行只以 API 读回权限码为准。
- `candidates` 与 `settings/configs` 没有现有对应的 shared-kernel 权限码或 API binding，默认隐藏；需要后续 API/shared-kernel 契约补齐后再接入。
- 本地 API 未配置 `DATABASE_URL`，本轮真实 HTTP 验收使用其内存 RBAC provider；验证的是 API 保存后读回链路，不构成数据库耐久性证明。
- 历史 `verify:source-guards:all` 因既有 `admin-api-client.typecheck.ts` 仍断言已移除的 `NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID` 失败，与本轮无关；本轮新增守卫单独通过。

## Git

- 分支：`feat/admin-rbac-persisted-menu-action-readback-20260713`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-rbac-persisted-menu-action-readback-20260713`
- 提交：本轮聚焦提交，提交后以 `git log -1` 核对。
