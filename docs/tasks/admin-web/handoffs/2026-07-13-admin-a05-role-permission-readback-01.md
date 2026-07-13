# ADMIN-A05 Role Permission Readback

## 任务

执行 `ADMIN-A05-ROLE-PERMISSION-READBACK-01`：平台角色、权限、菜单/按钮权限页面消费持久化 RBAC API，保存后以 GET 列表和详情读回。

## 改动

- `apps/admin-web/src/features/platform-pages/settings/admin-rbac-client.ts` 集中提供权限展示元信息、菜单/按钮/数据分组标题和持久化角色 API adapter。
- `apps/admin-web/src/features/platform-pages/settings/roles-page.tsx` 移除页面静态权限码矩阵，按 adapter 展示元信息动态渲染权限分组；保存后继续通过 GET 详情刷新页面状态。
- 新增 `apps/admin-web/scripts/source-guards/admin-rbac-role-permission-runtime.typecheck.ts`，阻止页面重新引入静态菜单/按钮权限业务来源。
- 新增 `apps/admin-web/scripts/acceptance/rbac-role-permission-readback.mjs` 与 `acceptance:rbac-role-permission-readback`，通过真实 API PUT 后 GET 列表/详情读回权限码。
- 更新 `docs/tasks/admin-web/current-task.json`、`task-handoff.md`。

## 验证

- `ADMIN_RBAC_READBACK_API_BASE_URL=http://127.0.0.1:3010 pnpm --filter @nuanyi/admin-web acceptance:rbac-role-permission-readback`：通过，`service_staff` 保存后列表/详情均读回 `platform:dashboard:read`。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `node --experimental-strip-types scripts/source-guards/admin-rbac-role-permission-runtime.typecheck.ts`：通过。
- `git diff --check`：通过。
- API：`http://127.0.0.1:3010/api/v1/health` 返回 HTTP 200，诊断显示 `resumeLead.readProvider=prisma`、`resumeLead.writeProvider=prisma`；RBAC runtime 使用同一持久化 API。
- 平台端：`http://127.0.0.1:3003/settings/roles` 返回 HTTP 200；现有开发服务已探活，无需额外重启。

## 风险与未完成事项

- 非阻断：历史 `verify:source-guards:all` 在既有 disability certification audit guard 处失败，失败 token 为 `runReviewAction(row, 'reject')`，与本轮 RBAC 改动无关；本轮新增 RBAC 边界 guard 单独通过。
- 非阻断：验收脚本通过正常 API 修改 `service_staff` 权限并读回，未手工写库、未 mock 成功、未绕过 adapter。

## Git

- 分支：`feat/admin-a05-role-permission-readback-20260713`
- 提交：本轮功能提交（以最终 `git log -1` 为准）
- 工作树：提交后确认 clean
