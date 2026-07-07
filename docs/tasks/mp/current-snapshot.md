# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已到 `c98d3b4 merge: mp job list refresh pagination`。
- 当前分支：`feat/mp-job-detail-closeout-after-pagination-20260707`。
- 最近完成任务 1：`MP-JOB-LIST-REFRESH-PAGINATION-01`；职位页支持下拉刷新、第 1 页静默回刷、20 条分页追加、顶部刷新反馈槽，并补 `jobListRequestVersion` 判废旧响应。
- 最近完成任务 2：`MP-WEIXIN-PREVIEW-DEVTOOLS-SUBPACKAGES-COMPAT-01`；修复微信开发者工具热更新/启动链路仍报 `Cannot read property 'subPackages' of undefined` 的预览配置兼容问题。
- 当前任务：`MP-JOB-DETAIL-CLOSEOUT-REBASE-AFTER-PAGINATION-01`；在 `main@c98d3b4` 上重放职位详情收尾，保留刷新/分页主线能力，同时让详情直达按 `id/jobId` 拉真实 miniapp detail API，不依赖列表缓存。
- 行为边界：本轮只改小程序职位详情 page、job mapper/view model、相关 verify 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复职位页求职期望 tab，不新增本地职位 mock/fallback。
- 验证结果：已通过全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check`。真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783413344950`、职位 ID `job-11`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 16:35:56 CST`；Sass legacy JS API warning 仍为既有非阻断。
