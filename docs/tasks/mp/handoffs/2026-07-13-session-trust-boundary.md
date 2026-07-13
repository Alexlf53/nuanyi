# MP-CR-02-SESSION-TRUST-BOUNDARY

日期：2026-07-13
负责人：小邓
分支：`fix/mp-cr-session-trust-boundary-20260713-r3`

## STATUS

ready-for-CR：投递、消息、简历和残疾认证材料访问统一消费 `createMiniappSessionHeader()`，请求身份只来自持久化 API token 的 `Authorization: Bearer <token>`。材料访问遗留的 `miniappSessionUserId` 参数仅为调用兼容保留，不再影响请求 header 或数据范围。

## FILES

- `apps/mp/src/adapters/disability-certification-material-view.ts`
- `apps/mp/scripts/verify-miniapp-session-trust-boundary.ts`

未修改业务 API adapter 的请求路径、DTO、fixture 分支或业务状态机，也未实施其他 CR。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-session-trust-boundary.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5174/` 返回 HTTP 200，验收后已停止服务。

## NEXT

API-CR-05 已合入；后续在具备小程序有效 token 的本地 API 环境执行 token 重启、篡改兼容 userId 不越权、失效 token 401 和 403 正式错误态的真实 HTTP 验收。

## RISK

材料访问的调用签名仍接收兼容 `miniappSessionUserId`，但它不再参与请求授权。真实 HTTP 身份与 401/403 验收依赖本地 API 的有效小程序 token 数据。

## GIT

已完成聚焦提交：`fix: use bearer token for material access`。
