# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：`公开职位列表` 做一轮模块级收口。
- 盘点结果：这轮主题定为“列表卡先帮你做第一轮判断”。现有职位列表卡对岗位要求露出不够直接，列表页也缺一条统一的投递前理解提示，空态 action 还是偏“功能准备中”而不是求职者视角。
- 本轮改动：围绕“岗位信息扫读 + 投递前理解 + 弱提示口径”做 3 个相关小改动：职位卡补岗位要求摘要、列表顶部补投递前理解提示、空态 action 从功能口径收口为求职者口径；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check` 通过；本轮为非马上验收场景，仅做本地构建确认，未额外重启服务。
