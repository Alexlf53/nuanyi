# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已包含 `6c4eceb merge: mp job list loadmore retry ux`。
- 当前分支：`feat/mp-job-card-dense-spacing-polish-20260707`。
- 最近完成任务 1：`MP-JOB-LIST-REFRESH-FEEDBACK-SMOKE-02`；只补 source guard，锁住下拉刷新成功提示、刷新失败不清空旧列表、回 tab 静默刷新不显示成功槽。
- 最近完成任务 2：`MP-JOB-DETAIL-FIELD-SAFE-COPY-01`；职位详情字段缺失时继续走 mapper/view model 安全占位，不显示 raw null/undefined，也不编造具体数据。
- 最近完成任务 3：`MP-JOB-FILTER-READINESS-POLISH-01`；城市、筛选、`附近/最新` quick filter 点击反馈统一为 readiness 文案，明确 `当前职位列表不会改变`。
- 当前任务：`MP-JOB-CARD-DENSE-SPACING-POLISH-01`；继续压缩职位首页搜索栏与首张职位卡片之间的静止灰色空隙，普通模式列表顶部间距收紧到 `8rpx`，大字模式收紧到 `12rpx`。
- 行为边界：本轮只做小程序职位首页密度小修和 source guard；保留下拉刷新反馈槽、`职位已更新` 成功反馈、分页加载更多、loadMore retry 和 `jobListRequestVersion` 竞态保护。不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不恢复职位页求职期望 tab，不新增本地职位 mock。
- 验证结果：已通过全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`。真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783418902502`、职位 ID `job-23`、本机 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 18:08:35 CST`；Sass legacy JS API warning 仍为既有非阻断。
