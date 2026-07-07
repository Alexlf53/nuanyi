# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已包含 `6c4eceb merge: mp job list loadmore retry ux`。
- 当前分支：`feat/mp-job-card-dense-spacing-polish-20260707`。
- 最近完成任务：`MP-JOB-CARD-DENSE-SPACING-POLISH-01`；继续压缩搜索栏到首个职位卡片之间的静止灰色空隙，普通模式 `--jobs-list-top-gap` 收紧到 `8rpx`，大字模式收紧到 `12rpx`。
- 保留能力：下拉刷新反馈槽仍在刷新中展开，成功后展示 `职位已更新`；职位列表刷新、回 tab 静默刷新、分页加载更多和 `jobListRequestVersion` 竞态保护不改；职位页仍不恢复求职期望 tab，“我的”里的求职期望入口保留。
- 行为边界：本轮只改小程序职位列表页样式、`JobListSection` 大字模式间距、相关 verify 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不新增本地职位 mock/fallback。
- 验证结果：已通过定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`、`verify-miniapp-accessibility-empty-state-source.ts`，全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check`。真实 API preview smoke 通过，测试职位标题 `小程序预览联调职位 1783418902502`、职位 ID `job-23`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 18:08:35 CST`；Sass legacy JS API warning 仍为既有非阻断。
