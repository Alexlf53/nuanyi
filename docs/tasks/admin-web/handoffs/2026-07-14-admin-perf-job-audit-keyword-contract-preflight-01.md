# ADMIN-PERF Job Audit Keyword Contract Preflight

## 结果

- 平台职位审核 adapter 已将 `keyword`、`page`、`pageSize` 与 status filter 透传到列表 API，并直接消费 API `items/pagination`。
- 页面不存在 `rows.filter` 或 `visibleRows` 本地 fallback。
- API `job-posting.controller.ts` 当前未声明 `keyword` 查询字段；preflight 明确记录 stop line，不伪造服务端筛选成功，也未修改 API。
- 新增 `admin-job-audit-keyword-contract-preflight.typecheck.ts`，当 API keyword 契约落地时会要求重新审查该 stop line。

## 验证

- `node .../tsx scripts/source-guards/admin-job-audit-keyword-contract-preflight.typecheck.ts`：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## Git

- 分支：`fix/admin-perf-job-audit-keyword-contract-preflight-20260714`。
- 基线：`main@15f29b54`。
- 提交：`f2cf4754 docs: preflight job audit keyword contract`。
- 工作树：clean（handoff 与 preflight guard 已提交）。

## 阻塞

- 等待 API 正式声明并实现 keyword 服务端筛选 DTO/route 契约后，再补真实筛选 readback 验收。
