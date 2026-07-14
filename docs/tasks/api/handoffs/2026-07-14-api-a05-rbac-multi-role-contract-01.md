# API-A05-RBAC-MULTI-ROLE-CONTRACT-01

日期：2026-07-14

## 本轮完成

- 在 shared-kernel 增加多角色契约：角色数组、`roleStatus`、`protected`、`memberCount`、绑定/解绑结果及审计 metadata。
- Admin/Enterprise DTO 复用 shared-kernel 契约；旧 `roleCode` 仅作为兼容期投影，不作为权限真源。
- 补强 contract 断言：同一账号可携带多角色数组、disabled 角色状态、`protected` 读回、绑定结果 audit 字段，以及 `roleCode` 仅兼容期可选投影。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/rbac-multi-role-contract.test.ts`：通过
- `pnpm --filter @nuanyi/api typecheck`：通过
- `pnpm --filter @nuanyi/api build`：通过
- `pnpm --filter @nuanyi/shared-kernel build`：通过
- `git diff --check`：通过

## 范围与风险

本轮未修改 Prisma schema、账号 CRUD、角色生命周期或前端。契约落地后，运行时多角色持久化与权限解析仍由后续任务负责。

## Git

实现基线：`d3824283`
本轮收口：补跑验证、同步 handoff、加密 contract 断言
提交后工作树：clean（本轮提交后确认）
