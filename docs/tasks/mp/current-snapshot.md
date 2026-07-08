# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：`我的投递` 再做一轮模块级收口。
- 盘点结果：这轮主题定为“投递状态不用猜”。现有“我的投递”里，列表卡说“当前进度”，详情页时间线说“当前状态”，详情摘要卡却没有同级摘要；失败提示也只说“不伪造结果”，没有把“状态与时间不会乱写”说透。
- 本轮改动：围绕“状态与时间口径对齐”做 3 个相关小改动：详情摘要卡补“当前进度”、时间线摘要从“当前状态”统一成“当前进度”、失败弱提示补齐“投递状态与关键时间不会被伪造”；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check` 通过；本轮为非马上验收场景，仅做本地构建确认，未额外重启服务。
