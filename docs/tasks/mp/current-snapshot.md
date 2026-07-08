# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：`我的投递` 一轮体验收口。
- 盘点结果：这轮主题定为“投递进度一眼看懂”。现有链路里，投递列表卡只显示状态 badge + `投递：时间`，但缺一行直接的当前进度摘要；记录页加载/失败提示又只提“面试”或“接受/拒绝”，对“我的投递”主视角不够统一。
- 本轮改动：围绕“时间与状态可扫读性”做 3 个相关小改动：投递列表卡补“当前进度”摘要、`投递：` 收口为 `投递于：`、记录页加载/失败提示统一成“投递和面试进展”口径；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check` 通过；本轮为非马上验收场景，仅做本地构建确认，未额外重启服务。
