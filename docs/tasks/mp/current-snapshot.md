# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：小程序改“我的投递”或职位详情相邻链路，只做一个最小真缺口。
- 盘点结果：`我的投递` 详情摘要卡当前只展示“更新于”，但 `ApplicationRecord.submittedAt` 已稳定存在，且对求职者判断更直接；相较继续碰职位详情，这是更白的轻量展示收口点。
- 本轮改动：runtime 小修，在投递详情摘要卡把时间文案收口为“投递于 ... · 更新于 ...”；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check` 通过；本轮已重建微信预览目录，无需额外服务重启。
