# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已到 `6032f4b merge: mp job detail closeout after pagination`。
- 当前分支：`feat/mp-job-detail-action-feedback-smoke-20260707`。
- 最近完成任务 1：`MP-JOB-DETAIL-CLOSEOUT-REBASE-AFTER-PAGINATION-01`；在刷新/分页主线后重放职位详情收尾，详情直达支持 `id/jobId`，按真实 miniapp detail API 拉取并展示安全字段。
- 最近完成任务 2：`MP-JOB-LIST-REFRESH-PAGINATION-01`；职位页支持下拉刷新、第 1 页静默回刷、20 条分页追加、顶部刷新反馈槽，并补 `jobListRequestVersion` 判废旧响应。
- 当前任务：`MP-JOB-DETAIL-ACTION-FEEDBACK-SMOKE-01`；在职位详情页补投递前置入口反馈和防重复点击 guard，主按钮进入 `/pages/applications/check` 前显示安全 toast，导航中禁用按钮并显示 `正在打开`，页面明确说明当前不会直接提交投递。
- 行为边界：本轮只改小程序职位详情 page、相关 verify 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复职位页求职期望 tab，不新增本地职位 mock/fallback，不伪造投递成功。
- 验证结果：已通过全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`。真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783415673974`、职位 ID `job-13`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 17:14:43 CST`；Sass legacy JS API warning 仍为既有非阻断。
