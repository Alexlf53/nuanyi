# MP-CR-06-PAGE-BOUNDARY-SPLIT

日期：2026-07-14
负责人：小邓
分支：`fix/mp-cr-page-boundary-split-20260714`

## STATUS

ready-for-CR：`/pages/applications/check.vue` 的 API read/create workflow 和投递条件派生状态已收敛至 `useApplicationCheck`。页面只保留路由参数、成功提示、跳转与视图渲染，不再直接调用投递 adapter；API、DTO、投递语义和已有失败重试规则未变。

## FILES

- `apps/mp/src/pages/applications/check.vue`
- `apps/mp/src/composables/useApplicationCheck.ts`
- `apps/mp/scripts/verify-miniapp-application-check-page-boundary.ts`
- `apps/mp/scripts/verify-miniapp-application-api-source.ts`

未修改 API、RBAC、投递 adapter、认证或消息逻辑。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-check-page-boundary.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5174/` 返回 HTTP 200，验收后已停止服务。

## NEXT

待 CR；后续真实 API 验收沿用现有投递前置校验与创建流程。

## RISK

`verify-miniapp-adapter-facade-source.ts` 在最新 main 失败：它仍断言面试 adapter 使用 `mergeInterviewRecordsFromApi([detailInterview])`，实际实现已改为 `upsertInterviewRecord(detailInterview)`。此面试 adapter 断言不在本轮页面边界范围内，未修改。

## GIT

已完成聚焦提交：`refactor: split application check page state`。
