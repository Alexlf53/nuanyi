# MP-PERF-INTERVIEW-PAGINATION-READBACK-01

日期：2026-07-13
负责人：小邓
分支：`feat/mp-interview-pagination-readback-20260713`

## STATUS

done：面试列表消费 API `items/pagination`，首屏请求第 1 页，面试 tab 到底继续追加下一页，空页和末页均有稳定反馈。

## FILES

- `apps/mp/src/adapters/miniapp-interview-mapper.ts`
- `apps/mp/src/adapters/miniapp-interview-api.ts`
- `apps/mp/src/adapters/miniapp-application-record-store.ts`
- `apps/mp/src/adapters/application-adapter.ts`
- `apps/mp/src/pages/records/index.vue`

投递记录首屏不再用无参数面试列表读取；投递详情只在记录缓存已带有效 interviewId 时读取单条面试详情，不扫描整个面试列表。未改 API、shared-kernel、用户范围或状态口径。

## TEST

- `pnpm --filter @nuanyi/mp verify:interview-pagination-readback`：通过，覆盖分页元信息、末页、空页和重复 interview 追加。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。

## NEXT

none。

## RISK

应用详情 DTO 仅为终态面试提供 summary；未在记录页加载对应面试前，详情不会额外扫描面试列表，避免恢复全量读取。

## GIT

`5da9810c feat: paginate miniapp interview records`
