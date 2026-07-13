# MP-CR-02-SESSION-TRUST-BOUNDARY

日期：2026-07-13
负责人：小邓
分支：`fix/mp-cr-session-trust-boundary-20260713`

## STATUS

ready-for-api-contract：投递、消息、简历 adapter 继续统一消费 `createMiniappSessionHeader()`，该 transport 已改为 `Authorization: Bearer <token>`；本地 `userId` 不再作为授权 header 或数据范围来源。

## FILES

- `apps/mp/src/adapters/miniapp-session.ts`
- `apps/mp/scripts/verify-miniapp-session-trust-boundary.ts`
- `apps/mp/scripts/verify-miniapp-request-boundary.ts`

未修改业务 API adapter 的请求路径、DTO 或 fixture 分支，也未实现后续 CR。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-session-trust-boundary.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5194/#/pages/records/index` 返回 HTTP 200，验收后已停止服务。

## NEXT

等待 API 提供小程序 token session 真源、token 身份解析和 401/403 HTTP 合同后，执行有效 token 重启、篡改 userId 无法越权、失效 token 401 与 403 错误态的真实 API 验收。

## RISK

当前 API 仍以旧 `x-miniapp-session-user-id` seam 为身份来源，无法验证 bearer token 读取本人数据或 401/403。小程序不会伪造 token、权限或成功数据。

## GIT

已完成本轮聚焦提交：`fix: use bearer tokens for miniapp session transport`。
