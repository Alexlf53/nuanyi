# ENTERPRISE-E07-WORKBENCH-TODO-SUMMARY-UI-01

## 改动

- `/dashboard` 接入 `GET /api/v1/enterprise/workbench/summary`，通过 dashboard adapter 映射 `EnterpriseWorkbenchSummaryDto` 到页面 view model。
- 首页展示职位、投递、面试、平台提醒四类聚合计数，并提供 `/applications`、`/interviews`、`/jobs`、`/jobs/new` 跳转入口。
- 接口失败展示自然中文错误态和重新加载入口；不使用本地静态统计兜底。
- 删除原 dashboard 静态假数据表格/进度/时间线，避免伪造统计。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- 已重启企业端服务：`http://127.0.0.1:3002`。
- `/dashboard` HTTP 200。

## 边界

- 不改 API、shared-kernel、平台端、小程序端。
- 不做人才搜索、VIP、复杂权限、复杂图表或复杂日程。
- 不改变投递/面试状态机；只做首页聚合读回和跳转。
