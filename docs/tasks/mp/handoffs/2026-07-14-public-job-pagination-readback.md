# MP-PERF-PUBLIC-JOB-PAGINATION-READBACK-01

日期：2026-07-14
负责人：小邓
分支：`feat/mp-perf-public-job-pagination-20260714`

## STATUS

ready-for-CR：最新 main 已有公开职位分页读链：query 发送 `page/pageSize/keyword`，API mapper 消费 `items/pagination` 与职位 `status`，页面首屏读取第 1 页、到底追加下一页，不做本地全量 `slice/filter`。本轮补齐该边界的专用 source guard，并同步通用 job guard 对已合入 CR-06 composable/文案的断言。

## FILES

- `apps/mp/scripts/verify-miniapp-public-job-pagination-readback.ts`
- `apps/mp/scripts/verify-miniapp-job-api-source.ts`
- `docs/tasks/mp/handoffs/2026-07-14-public-job-pagination-readback.md`
- `docs/tasks/mp/task-handoff.md`

职位页面与 adapter 运行时代码本轮未改；未修改 API、RBAC、投递或认证逻辑。

## TEST

- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-public-job-pagination-readback.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts`：通过。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。
- 隔离 H5：`http://127.0.0.1:5174/` 返回 HTTP 200，验收后已停止服务。

## NEXT

待 CR；后续真实 API 验收可复用现有公开职位 page/pageSize/keyword/pagination HTTP 契约。

## RISK

当前 API 查询 DTO 没有独立 `status` 过滤参数；本轮消费公开 DTO 返回的 `status`，未向 API 伪造或扩展 status query。

## GIT

已完成聚焦提交：`test: guard public job pagination readback`。
