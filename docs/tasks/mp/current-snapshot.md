# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `f63879be Merge branch 'test/mp-application-create-failure-toast-copy-05-20260708'`。
- 当前分支：`docs/mp-application-create-failure-docs-closeout-06-20260708`。
- 当前任务：`MP-APPLICATION-CREATE-FAILURE-DOCS-CLOSEOUT-06`；小程序投递 create 失败 UX 文档收口。
- 盘点结果：当前失败 UX 已有 5 个连续边界：request failure 标题固定为 `投递失败`、页面不消费 raw code/status/debug、`finally` 释放 `submitting`、主按钮文案与 disabled 均回到可重试状态、失败标题不含“投递成功/已投递”类成功词。
- 本轮改动：docs-only，收口记录当前失败 UX 覆盖结论，不改 runtime 与 verify。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 docs-only，未重跑 typecheck/lint/build/build:mp-weixin；沿用上一包预览目录 `apps/mp/dist/build/mp-weixin`，最近生成时间 `2026-07-08 15:36:35 CST`。
