# MP-CR-05-MESSAGE-SOURCE-SEMANTICS

日期：2026-07-14
负责人：小邓
分支：`fix/mp-cr-message-source-semantics-20260714`

## STATUS

ready-for-CR：消息 adapter 只声明 API 数据来源；消息页面以 loading-safe 空态启动，不再从 `getMessages()` 读取本地消息。API 读取失败保留 API 返回的 notice，并显示正式 error state，不回填 fixture 或伪造已读结果。

## FILES

- `apps/mp/src/adapters/message-adapter.ts`
- `apps/mp/src/pages/messages/index.vue`
- `apps/mp/scripts/verify-miniapp-message-source-semantics.ts`

未修改 API、RBAC、投递、认证、shared DTO 映射或消息 API 请求路径。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-message-source-semantics.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-message-durable-readback-source.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5174/` 返回 HTTP 200，验收后已停止服务。

## NEXT

待 CR；后续真实 API 验收使用有效 Bearer session 覆盖消息列表、未读数、单条已读和全部已读后的读回。

## RISK

消息 API 错误时页面会显示正式 error state 和重试，不展示本地消息；真实 HTTP 已读读回仍依赖可用的小程序 session 数据。

## GIT

已完成聚焦提交：`fix: enforce API-only message source semantics`。
