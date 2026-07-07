# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已包含 `6c4eceb merge: mp job list loadmore retry ux`。
- 当前分支：`test/mp-my-job-expectation-entry-guard-20260707`。
- 当前任务：`MP-MY-JOB-EXPECTATION-ENTRY-GUARD-01`；只补 source guard，锁住求职期望入口只保留在“我的”页常用功能和统一 navigation facade，职位 tab / `JobHomeFilters` 不再出现求职期望 tab 或入口。
- 最近完成任务 1：`MP-JOB-CARD-DENSE-SPACING-POLISH-01`；继续压缩职位首页搜索栏与首张职位卡片之间的静止灰色空隙，普通模式列表顶部间距收紧到 `8rpx`，大字模式收紧到 `12rpx`。
- 最近完成任务 2：`MP-JOB-LIST-REFRESH-FEEDBACK-SMOKE-02`；只补 source guard，锁住下拉刷新成功提示、刷新失败不清空旧列表、回 tab 静默刷新不显示成功槽。
- 最近完成任务 3：`MP-JOB-DETAIL-FIELD-SAFE-COPY-01`；职位详情字段缺失时继续走 mapper/view model 安全占位。
- 保留能力：“我的”页 `求职期望` 入口继续跳转 `/pages/jobs/expectations`；求职期望页面、adapter、编辑 readiness 文案和保存不可用逻辑不删除。
- 行为边界：本轮只改小程序 verify guard 和 `docs/tasks/mp/*`；不改运行时页面、不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复职位页求职期望 tab，不新增本地职位 mock/fallback。
- 验证结果：已通过定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`、`verify-miniapp-accessibility-empty-state-source.ts`、`verify-miniapp-coverage-source.ts`，全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check`。真实 API preview smoke 通过，测试职位标题 `小程序预览联调职位 1783419188384`、职位 ID `job-24`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 18:13:22 CST`；Sass legacy JS API warning 仍为既有非阻断。
