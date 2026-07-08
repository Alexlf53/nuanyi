# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：小程序开始吃标准岗位名，但只做职位详情一处弱展示。
- 盘点结果：职位详情链路当前仍拿不到可安全展示的 `standardJobName`。`MiniappJobDto` 还未声明该字段，`JobSummary` 也未接入，`mapMiniappJob()` / `mapMiniappJobDetailResponse()` 和 `detail.vue` 都没有稳定来源；因此本轮不能安全落职位详情弱展示，也不能绕过 adapter 在页面本地猜字段。
- 本轮改动：docs-only，记录“当前仍拿不到 `standardJobName`，先停在 adapter/view model 缺口”；不改 runtime。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 docs-only，未重跑 typecheck/build。
