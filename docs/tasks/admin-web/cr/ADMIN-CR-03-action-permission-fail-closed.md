# ADMIN-CR-03 Action Permission Fail Closed

## 目标

平台页面的菜单、按钮和写操作只消费 API 持久化权限；权限缺失、401、403 时 fail closed，不默认放行或暴露后端细节。

## 只改文件

- `apps/admin-web/src/features/platform-pages/shared/admin-permission-facade.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
- `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
- `apps/admin-web/scripts/source-guards/admin-action-permission-fail-closed.typecheck.ts`
- `docs/tasks/admin-web`

## 验收

1. 无权限 session 不渲染 lead assign/followup/complete/override 按钮。
2. API 401/403 保持结构化错误态，不把 permission code、role 或 raw message 展示给用户。
3. 已授权动作仍走现有 API 并在成功后刷新列表/详情；不改 DTO、状态机或 API。
4. 运行 source guard、平台 typecheck/build、`git diff --check`，更新 handoff、commit、clean。

## 约束

只做本任务，不进入材料代理、系统配置或 API-CR-04/05；一次只修改本任务列出的 3 个运行时代码文件和 1 个 guard。
