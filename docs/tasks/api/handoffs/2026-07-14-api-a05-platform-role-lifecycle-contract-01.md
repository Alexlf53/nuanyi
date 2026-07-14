# API-A05-PLATFORM-ROLE-LIFECYCLE-CONTRACT-01

- 日期：2026-07-14
- 分支：`feat/api-a05-platform-role-lifecycle-contract-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-platform-role-lifecycle-contract-20260714`

## 本轮范围

只收平台角色生命周期 API 的最小正式闭环，优先解锁平台端接 runtime：

1. create
2. status update
3. delete
4. protected 保护
5. member binding delete protection

未扩到企业账号绑定/解绑 endpoint、前端页面、schema/migration 或 data scope。

## 本轮改动

1. `packages/shared-kernel/src/permissions/index.ts`
   - 角色定义补 `protected` 元信息。
   - 平台/企业内建角色统一标记为 `protected=true`，平台内建角色同步补 `statusLabel='启用'`。
2. `apps/api/src/modules/foundation/auth/rbac-permission-source.ts`
   - `RbacRoleRecord` 补 `protected` / `roleStatus`。
   - RBAC source port 补 `createRole` / `updateRoleStatus` / `deleteRole`。
   - in-memory / Prisma source 都接入平台角色 create/status/delete。
   - Prisma 继续沿现有 `statusLabel` 存 `启用/停用`，`protected` 由内建角色 code 推导，不额外改 schema。
3. `apps/api/src/modules/apps/admin/rbac/rbac.dto.ts`
   - 平台角色读模型补 `protected` / `roleStatus`。
   - 新增 `AdminRoleCreateDto`、`AdminRoleStatusUpdateDto`。
4. `apps/api/src/modules/apps/admin/rbac/rbac.application-service.ts`
   - 新增 `createRole` / `updateRoleStatus` / `deleteRole`。
   - 边界校验：空 roleId / roleName、重复编码、非法 roleStatus。
   - 生命周期保护：受保护角色禁止停用/删除；`memberCount>0` 角色禁止删除。
   - 审计日志补 `创建角色` / `更新角色状态` / `删除角色`。
5. `apps/api/src/modules/apps/admin/rbac/rbac.controller.ts`
   - 新增：
     - `POST /api/v1/admin/settings/roles`
     - `PATCH /api/v1/admin/settings/roles/:roleId/status`
     - `DELETE /api/v1/admin/settings/roles/:roleId`
   - 继续复用 `admin.settings.roles.write` 权限元数据。
6. `apps/api/src/modules/foundation/audit-log/audit-log-writer.ts`
   - `resourceKind` 补 `role`。
7. `apps/api/test/admin-role-lifecycle-contract.test.ts`
   - HTTP 合同锁住：
     - create 返回正式角色读模型；
     - detail/status/delete 路径可用；
     - protected 角色 delete/status 返回 409；
   - service 合同锁住：
     - `memberCount>0` 自定义角色删除返回 409。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/admin-role-lifecycle-contract.test.ts`
2. `pnpm --filter @nuanyi/shared-kernel build`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

## 风险

1. 本轮只解锁平台角色 lifecycle API；企业账号绑定/解绑正式 endpoint 仍未动。
2. `protected` 目前对 Prisma 读路径仍是“内建 role code 推导”，不是库字段；这是本轮为避免 schema/migration 扩散的 stop line。
3. `memberCount` 保护当前依赖角色读模型已有计数；未在本轮切到实时账号关系聚合。

## 下一步

1. 若平台端先接入，可直接基于本轮 API 契约接 create/status/delete。
2. 下一刀再按优先级收企业账号绑定/解绑正式 endpoint / DTO。

## Git

- 当前分支：`feat/api-a05-platform-role-lifecycle-contract-20260714`
- 当前提交：待本轮提交
- 工作树：验证后提交并保持 clean
