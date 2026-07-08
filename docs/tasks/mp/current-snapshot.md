# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `66a0c8cb merge: standard job code draft seam`。
- 当前分支：`test/mp-standard-job-code-read-consumption-guard-20260708`。
- 当前任务：标准岗位编码主线配套巡检；小程序端只读消费排查。
- 盘点结果：API 已新增 `standardJobCode` / `standardJobName`，但 `apps/mp` 当前没有展示或消费这两个字段；职位列表/详情/投递校验仍只消费既有职位 view model，也不把它们当本地筛选或可见性条件。
- 本轮改动：docs-only，记录小程序当前“不展示、不消费、不本地筛选”的结论；后续若要展示或消费，只能单开任务，通过 adapter/新契约接入。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 docs-only，未重跑 typecheck/lint/build/build:mp-weixin；沿用上一轮预览目录 `apps/mp/dist/build/mp-weixin`，最近生成时间 `2026-07-08 16:08:12 CST`。
