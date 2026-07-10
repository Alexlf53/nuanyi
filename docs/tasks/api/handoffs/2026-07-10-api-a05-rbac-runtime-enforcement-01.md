# A05 RBAC 运行时权限拦截

- 日期：2026-07-10
- 分支：`feat/api-rbac-runtime-enforcement`
- 范围：`apps/api`、`docs/tasks/api`

## 任务

补齐 RBAC P0 运行时权限拦截缺口，确保 header session seam 中的 `roleCode` 会参与平台角色权限写操作判断。

## 改动

1. `AdminRbacController.save()` 读取 `x-admin-session-role-code` 并传给 application service。
2. `AdminRbacApplicationService.saveRole()` 使用 `{ accountId, roleCode }` resolve header session，继续按 `PlatformPermissionCode.RoleWrite` 判断。
3. 新增 `rbac-runtime-enforcement-contract.test.ts`：
   - `service_staff` 保存平台角色权限返回 `AUTH_PERMISSION_DENIED`。
   - `platform_admin` 仍可保存。
4. 修正 `rbac-mainline-contract.test.ts` 手动调用参数。
5. 修正 `rbac-session-seam-contract.test.ts` 中手动 new `AdminApplicationLeadApplicationService` 的过期构造参数，保持 header session seam 回归可测。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/rbac-runtime-enforcement-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/rbac-mainline-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
4. `pnpm --filter @nuanyi/api typecheck`
5. `pnpm --filter @nuanyi/api build`
6. `git diff --check`

## 风险

1. 本轮只补平台角色保存接口的运行时权限缺口；其他 route guard 全局化仍不在本切片。
2. 真实账号/session 仍未接入，按要求保留 header seam。

## 未完成

1. `API-A05-DATA-SCOPE-01`

## Git

- 当前分支：`feat/api-rbac-runtime-enforcement`
- 当前提交：本提交 `fix: enforce admin rbac role writes`
- 工作树：提交后 clean
