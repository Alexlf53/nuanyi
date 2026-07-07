# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已到 `484f9d6 merge: mp job detail action feedback`。
- 当前分支：`feat/mp-job-list-loadmore-retry-ux-20260707`。
- 最近完成任务 1：`MP-JOB-DETAIL-ACTION-FEEDBACK-SMOKE-01`；职位详情投递前置入口增加安全 toast、导航中禁用与防重复点击 guard，不伪造投递成功。
- 最近完成任务 2：`MP-JOB-DETAIL-CLOSEOUT-REBASE-AFTER-PAGINATION-01`；在刷新/分页主线后重放职位详情收尾，详情直达支持 `id/jobId`，按真实 miniapp detail API 拉取并展示安全字段。
- 当前任务：`MP-JOB-LIST-LOADMORE-RETRY-UX-01`；职位列表 loadMore 下一页失败后保留已加载职位，底部显示安全失败文案和 `重试加载更多` 按钮，点击后复用同一下一页 loadMore seam，不重置第一页。
- 行为边界：本轮只改小程序职位列表页、`JobListSection`、相关 verify 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复职位页求职期望 tab，不新增本地职位 mock/fallback，不暴露 raw error/statusCode/session/token。
- 验证结果：已通过全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`。真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783416872329`、职位 ID `job-17`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 17:34:59 CST`；Sass legacy JS API warning 仍为既有非阻断。
