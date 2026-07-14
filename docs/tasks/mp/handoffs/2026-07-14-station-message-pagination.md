# MP-PERF-STATION-MESSAGE-PAGINATION-01

日期：2026-07-14
负责人：小邓
分支：`feat/mp-perf-station-message-pagination-20260714`

## STATUS

ready-with-stop-line：消息 API adapter 新增可选 `cursor`/`limit` 查询和 page envelope 解析；旧数组响应被标记为 `pagination.supported: false`，页面不伪造 hasMore 或本地 slice，并显示“分页接口尚未就绪”的 stop line。未读数继续独立请求。

## FILES

- `apps/mp/src/adapters/miniapp-message-api.ts`
- `apps/mp/src/adapters/notification-store.ts`
- `apps/mp/src/adapters/message-adapter.ts`
- `apps/mp/src/pages/messages/index.vue`
- `apps/mp/scripts/verify-miniapp-station-message-pagination.ts`

同步放宽既有消息 source/durable readback guard 以覆盖分页函数名；未修改 API、RBAC、投递或认证逻辑。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-station-message-pagination.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-message-source-semantics.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-message-durable-readback-source.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5174/` 返回 HTTP 200，验收后已停止服务。

## NEXT

API 补齐 page/cursor DTO 后，真实响应会自动进入 `supported: true` 分支，再执行首屏、继续加载、空页和末页验收。

## RISK

当前 API `/api/v1/miniapp/messages` 仍返回数组且未声明 page/cursor/hasMore；本轮不会声称单次读取已受服务端限流，页面明确停止继续加载。

## GIT

已完成聚焦提交：`feat: add station message pagination seam`。
