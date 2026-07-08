# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `0ebbc751 merge: mp demo guard slim`。
- 当前分支：`feat/mp-job-list-pagination-refresh-final-20260708`。
- 当前任务：`MP-JOB-LIST-PAGINATION-REFRESH-FINAL-01`；职位列表刷新分页功能收尾，确认下拉刷新、回到底部职位 tab 自动刷新、下滑加载更多和每页 20 条的真实职位列表路径。
- 功能状态：职位页首屏 `onLoad` 加载第 1 页；首次 `onShow` 跳过避免双请求，后续回到底部职位 tab 刷新第 1 页；`onPullDownRefresh` 刷新第 1 页并在 finally 停止原生刷新；`onReachBottom` 加载下一页并追加；`JOB_LIST_PAGE_SIZE = 20`；`jobListRequestVersion` 继续判废旧 refresh/loadMore 响应。
- 边界：不按求职期望过滤职位，不把求职期望入口放回职位 tab；求职期望只保留在“我的”。本轮不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复 mock/fallback 职位。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783476942722` / `job-30`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 10:17:33 CST`。
