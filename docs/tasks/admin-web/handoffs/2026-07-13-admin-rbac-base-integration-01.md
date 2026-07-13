# ADMIN-RBAC-BASE-INTEGRATION-01

## 改动

- 保留 `adminRouteMatrix` 作为路由、菜单标题、面包屑和分组元信息；菜单可见性继续只通过 `AdminRbacVisibility` 的 API `permissionCodes` 判断。
- 新增共享权限 facade 的当前 session 入口：provider 在角色权限 API ready 时注入 `{ permissions }`，loading、401/403、角色不存在或失败时清理并 fail closed。
- 现有审核策略、线索动作等省略显式 session 的按钮检查会消费 provider 注入的 API permission session；显式传入 session 的调用语义不变。
- 角色权限保存后的既有 `refresh()` 继续从持久化 RBAC API 读回；未改 API、DTO、业务状态或页面布局。

## 验证

- `node .../tsx scripts/source-guards/admin-rbac-persisted-menu-action.typecheck.ts`：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## Git

- 分支：`feat/admin-rbac-base-integration-20260713`。
- 基线：`main@03572ded`。
- 运行时代码提交：`0591593a fix: unify admin rbac permission consumption`。
- 文档修正：本段修正单独提交；提交后工作树 clean。

## 风险

- API 登录响应当前仍保存 roleCode/token；权限真源由现有受控 RBAC roles API 读回，不在前端推导 role 权限。
- 未启动真实 API/浏览器做动作点击验证。
