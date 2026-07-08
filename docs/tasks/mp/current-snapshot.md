# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：标准岗位展示第一刀预检；确认职位详情是否已具备 `standardJobName` 弱展示接入条件。
- 盘点结果：API 主线已新增 `standardJobCode` / `standardJobName`，但小程序当前 `MiniappJobDto`、`JobSummary`、`mapMiniappJobDetailResponse()` 和 `detail.vue` 仍未接这两个字段；因此本轮不能安全落职位详情弱展示，也不能绕过 adapter 在页面本地猜字段。若后续补齐 adapter/view model，`standardJobName` 最轻展示位仍应放在职位详情页“岗位信息”区块的弱补充信息，不进列表、不进投递确认、不展示 `standardJobCode`。
- 本轮改动：docs-only，记录“当前拿不到字段，先停在接入缺口”和后续最轻展示位建议；后续若要真正展示，只能单开任务，通过 adapter/新契约接入。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 docs-only 预检，未重跑 typecheck/lint/build/build:mp-weixin。
