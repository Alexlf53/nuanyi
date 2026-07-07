# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已到 `496642a merge: mp job list empty filter fix`，包含 `09dbad8 fix(mp): omit empty job list filters`。
- 当前分支：`feat/mp-job-list-refresh-pagination-20260707`。
- 最近完成任务 1：`MP-WEIXIN-PREVIEW-DEVTOOLS-SUBPACKAGES-COMPAT-01`；修复微信开发者工具热更新/启动链路仍报 `Cannot read property 'subPackages' of undefined` 的预览配置兼容问题。
- 最近完成任务 2：`MP-JOB-HOME-SEARCH-BAR-NO-EXPECTATION-ENTRY-01`；职位页移除“求职期望”入口，只保留“我的”里的求职期望功能；搜索栏放到 `全部/附近/最新` 下方，并补职位 tab `onShow` 刷新。
- 当前任务：`MP-JOB-LIST-REFRESH-PAGINATION-01`；职位页支持下拉刷新、第 1 页静默回刷、20 条分页追加，并在搜索栏和首张卡片之间补一个克制的刷新反馈槽。CR 已补请求版本判废，refresh 开始后旧 loadMore/refresh 响应不能再追加或覆盖新列表。
- 行为边界：本轮只改 `apps/mp` 职位列表 adapter/page/mapper、相关 verify 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态/权限/DTO，不恢复求职期望 tab，不新增本地职位 mock。
- 验证结果：已通过全量 `apps/mp/scripts/verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check`。真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783411336733`、职位 ID `job-6`、本机预览 API base `http://127.0.0.1:3001`。预览目录时间 `2026-07-07 16:02:29 CST`；Sass legacy JS API warning 仍为既有非阻断。
