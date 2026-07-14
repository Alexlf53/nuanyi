# MP-CR-03-PROFILE-RUNTIME-TRUTH

日期：2026-07-13
负责人：小邓
分支：`fix/mp-cr-profile-runtime-truth-20260713`

## STATUS

blocked-by-api-contract：已移除个人资料与概览的 fixture/失败回填；当前无 profile API DTO/read 合同，页面显示既有结构外的正式 loading/error 状态，不伪造本人资料或成功数据。

## FILES

- `apps/mp/src/adapters/profile-adapter.ts`
- `apps/mp/src/adapters/me-overview-adapter.ts`
- `apps/mp/src/pages/profile/index.vue`
- `apps/mp/scripts/verify-miniapp-profile-runtime-truth.ts`

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-profile-runtime-truth.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5198/#/pages/profile/index` 返回 HTTP 200，验收后已停止服务。

## NEXT

API 提供 Bearer 认证的 profile DTO/read 合同后，将其映射到 `ProfileOverview` 并执行真实本人数据验收。

## RISK

无 profile API 真源时，“我的”页不会展示旧 fixture；这是刻意的错误态而非成功回退。

## GIT

已完成本轮聚焦提交：`fix: remove miniapp profile fixture fallback`。
