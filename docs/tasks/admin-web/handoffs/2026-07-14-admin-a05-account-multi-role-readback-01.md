# ADMIN-A05 Account Multi-Role Readback 01

## 结果

- 平台端把旧的 `roleCode -> 角色列表 -> permissionCodes` 全局权限消费链切掉：`AdminRbacVisibility` 现在直接消费登录 session 持久化的 `roles/permissions`，菜单、路由入口和按钮显隐不再把 `roleCode` 当权限真源。
- `admin-api-client.ts` / `admin-auth-client.ts` 的平台 session 改为 Bearer token + `accountId` + `roles` + `permissions` 结构；缺少真实权限字段时按登录接口响应错误处理，不再回退本地 mock session 或单一 `roleCode` 语义。
- `roles-page.tsx` 角色权限页保留 list/save，但详情面板改为 `detail` 读回；进入页面后会用持久化角色列表同步当前 session 的权限集合，保存后同步更新当前 session 权限并刷新全局可见性。
- `admin-rbac-client.ts` 保持持久化 RBAC API 为角色权限唯一业务真源，并新增当前 session 权限同步辅助；静态 `adminRouteMatrix` 仍只保留导航元信息。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `node --experimental-strip-types scripts/source-guards/admin-session-trust-boundary.typecheck.ts`：通过。
- `node --experimental-strip-types scripts/source-guards/admin-rbac-role-permission-runtime.typecheck.ts`：通过。
- `node --experimental-strip-types scripts/source-guards/admin-rbac-persisted-menu-action.typecheck.ts`：通过。
- `git diff --check`：通过。
- 真实 API 读写验证：本地 `3001` 健康检查仍显示 `auth.sessionSource` 为 `header/auto` 降级，且 `curl /api/v1/admin/auth/login/password` 实际只返回 `token/accountId/roleCode`，没有 `roles/permissions`；`3011` 也未启动。当前环境没有可用的 real-session API 实例，无法完成“Bearer + real session + 角色页保存”现场 HTTP 验收，只完成了代码路径与构建验证。

## Git

- 分支：`feat/admin-a05-account-multi-role-readback-01`。
- 基线：`main@b02c578a`。
- 提交：待本轮提交。
- 工作树：待提交后复核 clean。

## 下一步与风险

- 下一步应在已开启 real session / RBAC permission source 的 API 环境中复跑登录、角色列表/detail/save 和菜单显隐验收，确认登录响应已返回 `roles/permissions`。
- 当前 `apps/api` 主线与本地 `3001` 仍暴露旧 `roleCode`/header 降级行为，前端这次已按新真源收口；若现场 API 没同步到同一合同，登录后会显式失败而不是回退旧链路。
