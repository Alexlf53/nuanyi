# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `669efdc3 merge: mp job list catalog visibility guard`，并包含 API `a203515f`、平台 `596caeab`、企业 `8c411da1`。
- 当前分支：`fix/mp-job-list-refresh-pagination-closeout-20260708`。
- 当前任务：`MP-JOB-LIST-REFRESH-PAGINATION-CLOSEOUT-02`；小程序职位列表刷新/分页体验收尾。
- 盘点结果：职位页已有 `onLoad` 首屏加载第 1 页、`onShow` 回到底部职位 tab 后刷新第 1 页、`onPullDownRefresh` 下拉刷新第 1 页、`onReachBottom` 加载下一页；`JOB_LIST_PAGE_SIZE = 20`；`isRefreshing/isLoadingMore` 防重复请求；`jobListRequestVersion` 判废旧 refresh/loadMore；刷新失败进入安全错误态，loadMore 失败保留已有列表并展示重试。
- 本轮改动：不改 runtime，只在 `verify-miniapp-job-api-source.ts` 增加 1 条 source guard，锁住重复 refresh/loadMore 拦截与下拉刷新及时 stop。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增职位过滤逻辑；职位列表仍不按求职期望或标准岗位本地枚举过滤，搜索栏位置和现有视觉不变。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中普通严格全量因沙箱拦截本机 `127.0.0.1:3001` preview smoke 报 `EPERM`，启动本机 API 并提权后通过，测试职位 `小程序预览联调职位 1783482148760` / `job-6`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 11:43:25 CST`。
