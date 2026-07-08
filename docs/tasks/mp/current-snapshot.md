# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：`职位详情` 一轮体验收口。
- 盘点结果：这轮主题定为“投递前一眼看懂岗位核心条件”。现有职位详情里，“岗位信息”缺一条总览，`招聘人数` 混在岗位要求里不够顺手，底部弱提示也没把“岗位要求校验”说清；这些都可直接用现有稳定字段收口，不必碰 `standardJobName`。
- 本轮改动：围绕“岗位信息层级 + 投递前理解”做 3 个相关小改动：岗位信息区补总览摘要、`招聘人数` 移到工作信息、底部弱提示补齐“岗位要求校验”口径；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check` 通过；本轮为非马上验收场景，仅做本地构建确认，未额外重启服务。
