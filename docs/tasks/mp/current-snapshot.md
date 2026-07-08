# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：小程序继续改“我的投递”，只做一个最小真缺口。
- 盘点结果：`我的投递` 详情时间线已有稳定 `timeline[0].statusText`，但卡片当前只有“进度时间线”标题，求职者需要先扫第一条事件才能知道当前状态；补一行“当前状态”是更白的轻量收口点。
- 本轮改动：runtime 小修，在投递详情时间线标题下补 `当前状态：{{ timeline[0].statusText }}`；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check` 通过；本轮已重建微信预览目录，无需额外服务重启。
