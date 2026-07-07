# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已到 `a0f0cf0 docs(lead): record enterprise and mp merge status`，包含 `6c4eceb merge: mp job list loadmore retry ux`。
- 当前分支：`feat/mp-job-detail-field-safe-copy-20260707`。
- 最近完成任务 1：`MP-JOB-FILTER-READINESS-POLISH-01`；城市、筛选、`附近/最新` quick filter 点击反馈统一为 readiness 文案，明确 `当前职位列表不会改变`，不让用户误以为筛选已生效。
- 最近完成任务 2：`MP-JOB-HOME-SEARCH-READINESS-POLISH-01`；职位页搜索栏仍位于 `全部/附近/最新` quick filter 下方，补可见 `稍后开放` readiness 文案，点击只提示 `搜索职位功能稍后开放`，不做假搜索、不改 API。
- 最近完成任务 3：`MP-JOB-LIST-LOADMORE-RETRY-UX-01`；职位列表 loadMore 失败后保留已加载职位，底部显示安全失败文案和 `重试加载更多`，重试同一下一页。
- 当前任务：`MP-JOB-DETAIL-FIELD-SAFE-COPY-01`；职位详情字段缺失时继续走 mapper/view model 安全占位，`companyDescription:null`、招聘人数、详细地址、距离、薪资、福利、发布时间等不显示 raw null/undefined，也不编造具体数据。
- 行为边界：本轮只改小程序职位详情 mapper/view model、详情页展示、相关 verify 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复职位页求职期望 tab，不新增本地职位 mock/fallback。
- 验证结果：已通过全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`。真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783418385619`、职位 ID `job-21`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 17:59:55 CST`；Sass legacy JS API warning 仍为既有非阻断。
