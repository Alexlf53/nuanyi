# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：标准岗位编码主线配套巡检下一刀预备；小程序端展示位建议盘点。
- 盘点结果：API 已新增 `standardJobCode` / `standardJobName`，小程序当前仍不展示、不消费，也不用它们做本地筛选或可见性；若未来接入，列表页不建议展示编码/名称，详情页最多放在“岗位信息”弱信息位，投递确认页不建议展示。
- 本轮改动：docs-only，记录“建议展示位 / 不建议展示位 / 不能拿它做本地筛选或可见性条件”的建议；后续若要真正接入，只能单开任务，通过 adapter/新契约接入。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 docs-only，未重跑 typecheck/lint/build/build:mp-weixin。
