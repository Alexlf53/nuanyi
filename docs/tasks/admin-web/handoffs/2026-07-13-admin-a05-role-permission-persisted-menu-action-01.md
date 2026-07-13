# ADMIN-A05 Role Permission Persisted Menu Action

## 任务

执行 `ADMIN-A05-ROLE-PERMISSION-PERSISTED-MENU-ACTION-01`：平台菜单与角色权限维护按钮只消费既有持久化 RBAC API 的角色权限读回。

## 改动

- 新增 `admin-rbac-visibility.tsx`：以已保存会话的 `roleCode` 查找 `adminRbacClient.list()` 返回的角色，唯一使用返回的 `permissionCodes` 判断菜单、路由和按钮可见性；无会话、接口失败、角色缺失均默认拒绝。
- `admin-shell.tsx` 将 `adminRouteMatrix` 限定为导航元信息，按可见性模块过滤菜单与分组，并在加载、拒绝或错误时显示安全反馈，不渲染页面业务内容。
- `roles-page.tsx` 仅在当前 API 读回权限含 `RoleWrite` 时显示保存按钮；权限勾选框同步禁用。
- 新增 `verify:rbac-persisted-menu-action`，防止恢复无条件静态菜单或页面内静态角色判断。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`：通过（仅构建 worktree 依赖，未改共享包）。
- `pnpm --filter @nuanyi/admin-web verify:rbac-persisted-menu-action`：通过。
- `ADMIN_RBAC_READBACK_API_BASE_URL=http://127.0.0.1:3001 pnpm --filter @nuanyi/admin-web acceptance:rbac-role-permission-readback`：通过；正常 API PUT 后 GET 列表与详情读回 `service_staff -> platform:dashboard:read`。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `git diff --check`、任务 JSON 解析：通过。
- API `http://127.0.0.1:3001/api/v1/health`：HTTP 200。
- 本分支构建服务 `http://127.0.0.1:3013/settings/roles`：HTTP 200；运行时代码已在该地址探活。

## Contract Gap 与风险

- API role list 仅返回角色 `permissionCodes`，没有菜单/按钮 route binding；本轮使用稳定 route-permission 对照解释读回权限码，未将 `adminRouteMatrix` 用作授权来源。
- `candidates` 与 `settings/configs` 没有现有对应的 shared-kernel 权限码或 API binding，默认隐藏；需要后续 API/shared-kernel 契约补齐后再接入。
- 历史 `verify:source-guards:all` 因既有 `admin-api-client.typecheck.ts` 仍断言已移除的 `NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID` 失败，与本轮无关；本轮新增守卫单独通过。

## Git

- 分支：`feat/admin-rbac-persisted-menu-action`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-rbac-persisted-menu-action`
- 提交：待本轮最终验证后创建。
