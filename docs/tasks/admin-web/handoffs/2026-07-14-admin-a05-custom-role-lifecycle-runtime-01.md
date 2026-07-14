# ADMIN-A05 平台角色生命周期运行时接入

## 本轮结果

- 平台角色页已接入新增角色、启停角色、删除角色三条真实运行时动作。
- 角色页继续以持久化 RBAC API 为真源；没有回退静态矩阵、mock 权限或本地角色数据。
- 受保护角色停用/删除、已绑定账号角色删除等失败场景，统一通过 API 返回 message 直接反馈到页面。

## 运行时代码

1. `apps/admin-web/src/features/platform-pages/settings/admin-rbac-client.ts`
   - 新增角色生命周期 endpoints：create / updateStatus / delete。
   - 写动作统一携带 Bearer、`x-admin-session-account-id`、`x-admin-session-role-code`。
   - 角色 DTO 对齐主线 `protected`、`roleStatus`、`memberCount` 字段。
2. `apps/admin-web/src/features/platform-pages/settings/roles-page.tsx`
   - 新增“新增角色”弹窗。
   - 在角色列表增加启停、删除动作。
   - 详情区展示角色状态、保留角色标记、成员数。
   - 冲突失败时显示 API message，用于保留角色保护 / 绑定账号保护反馈。
3. `apps/admin-web/scripts/source-guards/admin-custom-role-lifecycle-readiness.typecheck.ts`
   - 从 stop-line guard 改为运行时 guard，要求角色页必须走 create/status/delete 真 API seam，且禁止 mock/demo/local fallback。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`
- `node --experimental-strip-types scripts/source-guards/admin-custom-role-lifecycle-readiness.typecheck.ts`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险与后续

- 本轮只覆盖角色页 lifecycle，不扩到平台账号新增、启停、角色绑定写动作。
- 若后续补角色生命周期真实 HTTP 冒烟，优先补 create/status/delete acceptance 脚本，不要把页面逻辑再拆散回本地 if/else。

## Git 状态

- 分支：`feat/admin-a05-custom-role-lifecycle-runtime-20260714`
- 基线：`main@b1c21c07`
- 运行时代码提交：待本轮验证和提交后补充
