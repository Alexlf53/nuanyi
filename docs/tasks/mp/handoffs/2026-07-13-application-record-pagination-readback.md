# MP-PERF-APPLICATION-RECORD-PAGINATION-READBACK-01

日期：2026-07-13
负责人：小邓
分支：`feat/mp-application-record-pagination-20260713`

## STATUS

done：投递记录消费 API `page/pageSize/totalItems/totalPages`，首屏读取第 1 页，到底继续加载下一页，空页与末页显示稳定结束反馈。

## FILES

- `apps/mp/src/adapters/miniapp-application-api.ts`
- `apps/mp/src/adapters/miniapp-application-record-mapper.ts`
- `apps/mp/src/adapters/miniapp-application-record-store.ts`
- `apps/mp/src/adapters/application-adapter.ts`
- `apps/mp/src/pages/records/index.vue`

API 记录读回后只展示已加载的 API 页；继续加载按 application id 去重并保留详情/面试/消息原有 API 读取路径。未改 API、shared-kernel、投递状态或用户范围。

## TEST

- `pnpm --filter @nuanyi/mp verify:application-pagination-readback`：通过，覆盖 API 页元信息、末页、空页和重复 application id 追加。该 script 固定使用小程序 tsconfig，避免直接 Node 入口无法解析 `@/` 路径别名。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。

## NEXT

none。

## RISK

投递记录列表依赖 API `ff1521be` 的 Prisma page read；未启动真实数据库批量数据场景，adapter contract 已覆盖分页合并和结束判断。

## GIT

待 CR 修复提交。
