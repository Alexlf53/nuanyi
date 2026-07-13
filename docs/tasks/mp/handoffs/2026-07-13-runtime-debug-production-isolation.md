# MP-CR-04-RUNTIME-DEBUG-PRODUCTION-ISOLATION

日期：2026-07-13
负责人：小邓
分支：`fix/mp-cr-runtime-debug-production-isolation-20260713-r2`

## STATUS

done：调试面板仅在开发构建且 `VITE_MP_RUNTIME_DEBUG=true` 时接受 `runtimeMock=1` URL 辅助参数；生产构建 URL 参数不能显示或切换调试状态。

## FILES

- `apps/mp/src/composables/useRuntimeMock.ts`
- `apps/mp/scripts/verify-miniapp-runtime-debug-production-isolation.ts`

职位、投递记录和消息页保留原有 `RuntimeState` 的 loading、empty、error 与重试行为；未修改业务 API adapter。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-runtime-debug-production-isolation.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：职位、投递记录、消息入口均在 `http://127.0.0.1:5196/` 返回 HTTP 200，验收后已停止服务。

## NEXT

等待 CR。

## RISK

开发验收需同时设置 `VITE_MP_RUNTIME_DEBUG=true` 和 URL `runtimeMock=1`；生产构建不接受 URL 参数单独开启调试。

## GIT

已完成本轮聚焦提交：`fix: isolate miniapp runtime debug controls`。
