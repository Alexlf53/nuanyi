# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：标准岗位字段消费预备；补一条 `standardJobName` 后续展示位的 docs-only 建议。
- 盘点结果：API 已新增 `standardJobCode` / `standardJobName`，小程序当前仍不展示、不消费，也不用它们做本地筛选或可见性；若未来确需展示，`standardJobName` 最轻的落点是职位详情页“岗位信息”区块里的弱补充信息，不进列表卡片、不进详情主标题、不进投递确认页，`standardJobCode` 仍不建议对用户可见。
- 本轮改动：docs-only，补充“职位详情页若后续展示 `standardJobName` 的最轻展示位”建议；后续若要真正接入，只能单开任务，通过 adapter/新契约接入。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 docs-only，未重跑 typecheck/lint/build/build:mp-weixin。
