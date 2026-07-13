# MP-CR-01-APPLICATION-RECORD-API-TRUTH

日期：2026-07-13
负责人：小邓
分支：`fix/mp-cr-application-record-api-truth-20260713`

## STATUS

done：投递记录、面试记录与详情不再在 API 未启用或读取失败时回填 fixture；指定详情 API 读取失败立即返回 `fallback`，不会因缓存面试继续读取而伪装为成功。

## FILES

- `apps/mp/src/adapters/application-adapter.ts`
- `apps/mp/src/adapters/miniapp-application-record-store.ts`
- `apps/mp/src/adapters/interview-adapter.ts`
- `apps/mp/src/pages/applications/detail.vue`
- `apps/mp/scripts/verify-miniapp-application-record-api-truth.ts`

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-api-truth.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5190/#/pages/records/index` 返回 HTTP 200，验收后已停止服务。
- CR 回归覆盖详情 API 请求失败时的立即 `fallback` 返回，避免缓存面试读回覆盖错误状态。

## NEXT

等待 CR。

## RISK

本轮没有修改投递前置校验、DTO、session header 或状态机；API 暂不可用时投递/面试区保持空数据并使用既有错误重试状态，不展示其他用户或 fixture 记录。

## GIT

已完成本轮聚焦提交：`fix: use API truth for miniapp application records`，含本次 CR 修正。
