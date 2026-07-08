# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：`面试详情/面试通知` 一轮模块收口。
- 盘点结果：这轮主题定为“面试安排一眼看懂”。现有面试详情里，轮次/方式/时间分散在状态卡和事实区里，用户要来回扫；弱提示又有“面试进展”与“面试安排”两套说法，口径不够一致。
- 本轮改动：围绕“当前面试进展 / 时间地点理解 / 弱提示一致性”做 3 个相关小改动：面试卡补一行总览摘要、事实区聚焦地点/联系人/备注、详情页同步提示统一成“面试安排和进展”口径；同步更新 mp handoff/current-snapshot。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp build`、`git diff --check` 通过；本轮为非马上验收场景，仅做本地构建确认，未额外重启服务。
