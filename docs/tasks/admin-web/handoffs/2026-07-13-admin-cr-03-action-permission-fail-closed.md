# ADMIN-CR-03 Action Permission Fail-Closed

## 改动

- 线索列表从 `useAdminRbacVisibility()` 读取 API-backed permission snapshot，并将 ready 状态转换为 action renderer 的 `permissionSession`。
- 无权限、权限加载中或权限读取失败时不渲染 assign/followup/complete/overrideStatus 等按钮；既有 permission facade 对缺失 session 继续 fail-closed。
- 401/403 继续通过安全错误适配器处理，授权动作仍调用既有 API 并执行写后列表/详情刷新；未改 API、DTO、状态机或页面布局。
- 新增 `admin-action-permission-fail-closed.typecheck.ts` source guard，覆盖权限过滤、错误边界、API 动作和刷新路径。

## 验证

- `node ../../node_modules/.pnpm/tsx@4.22.4/node_modules/tsx/dist/cli.mjs scripts/source-guards/admin-action-permission-fail-closed.typecheck.ts`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## Git

- 分支：`fix/admin-cr-action-permission-fail-closed-20260713`。
- 基线：`main@c9acc243`。
- 运行时代码提交：`c0260836 fix: fail closed lead action permissions`。
- 文档修正：本次 handoff 修正单独提交；提交后工作树 clean。

## 风险与下一步

- 本轮未启动 API 或浏览器服务；验证覆盖静态 guard、类型和生产构建。
- 等待 CR-03 合并后再处理后续 CR，不进入 CR-04/05。
