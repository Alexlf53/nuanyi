# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：职位详情页继续补 1 个真实稳定小信息位。
- 盘点结果：`benefits` 已由 `MiniappJobDto -> mapMiniappJob() -> JobSummary -> detail.vue` 稳定贯通，且 `benefitText` 已有安全兜底 `福利待遇待同步`，适合前置到“岗位信息”区块，方便用户在看岗位基础信息时顺手看到福利；本轮不碰 `standardJobCode/standardJobName`，也不改列表、投递确认或本地筛选判断。
- 本轮改动：runtime 小修，把 `福利待遇` 从“工作信息”区块前置到“岗位信息”区块，作为现成稳定字段的弱展示；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check` 通过；本轮未新增 guard，未重跑列表/投递链路定向 verify。
