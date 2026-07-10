# ADMIN-E07-WORKBENCH-TODO-SUMMARY-UI-01

## 任务状态

已完成平台端 `/dashboard` 工作台 summary adapter 和页面消费收口；页面不再展示本地静态待办统计。

## 改动范围

- `apps/admin-web/src/features/platform-pages/dashboard/dashboard-contract.ts`：定义工作台 summary view model，覆盖审核待办、线索待办、面试待办和异常提醒入口。
- `apps/admin-web/src/features/platform-pages/dashboard/dashboard-api.ts`：新增 `GET /api/v1/admin/workbench/summary` 请求层，统一走 `requestAdminJson` 和 admin session header。
- `apps/admin-web/src/features/platform-pages/dashboard/dashboard-page.tsx`：首屏读取真实 summary；待办卡片、待办表格和异常提醒只渲染接口返回数据，读取失败显示自然错误态。
- `apps/admin-web/src/features/platform-pages/shared/info-panel.tsx`：支持提醒标题跳转到接口返回的现有页面入口。

## CR 修正

- `dashboard-contract.ts` 已改为真实 `AdminWorkbenchSummaryDto` 输入形状：`audits`、`applicationLeads`、`interviews`、`abnormalStatusCount`。
- `dashboard-api.ts` 负责把真实 DTO 映射成页面 `DashboardSummary` 卡片数组；页面不直接消费 API DTO。

## 未触碰范围

- 未新增一级菜单。
- 未做复杂图表、导出、权限配置或生产 data scope。
- 未改 API、shared-kernel、企业端、小程序端。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl --connect-timeout 5 -I http://127.0.0.1:3003/dashboard`：HTTP 200。

## Stop Line / 风险

- 当前分支源码未看到 `admin/workbench/summary` controller；页面已按真实 `AdminWorkbenchSummaryDto` 映射，接口不可用时 `/dashboard` 会展示“工作台数据暂不可用，请稍后重试”。

## Git 状态

- 分支：`feat/admin-e07-workbench-todo-summary-ui`
- 本轮提交范围仅包含 `apps/admin-web` dashboard/共享提醒组件和平台 handoff。
