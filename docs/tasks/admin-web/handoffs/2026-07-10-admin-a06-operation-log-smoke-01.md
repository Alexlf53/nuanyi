# ADMIN-A06-OPERATION-LOG-SMOKE-01

日期：2026-07-10
负责人：小毛
分支：`feat/admin-a06-operation-log-smoke`

## 任务

核对并收口平台端 `/settings/logs` 操作日志页面：能进入页面，表格字段覆盖操作人、动作、目标对象、前后状态和时间；API 缺口不造成功日志。

## 改动

1. 新增 `operation-log-api.ts`，集中管理操作日志列表请求、DTO 到页面行模型映射和中文错误提示。
2. `/settings/logs` 移除静态日志样例和导出入口，改为页面加载/查询/刷新时走 adapter。
3. 日志列表字段改为操作者、模块、操作、对象、前后状态、结果、时间；失败时显示自然中文错误态，空表不显示假数据。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过，`/settings/logs` 进入静态路由产物。
- `git diff --check`：通过。
- `curl --connect-timeout 5 -I http://127.0.0.1:3003/settings/logs`：HTTP 200。

## 风险 / Stop Line

当前仓库未发现平台操作日志查询 API controller。页面默认请求 `GET /api/v1/admin/settings/operation-logs`；API 未提供该路由时只会展示加载失败，不会展示本地伪造日志。后续 API 需确认最终路由、分页结构、筛选参数和状态前后值字段。

## Git

本轮提交包含 `/settings/logs` 页面、操作日志 adapter 和平台 handoff。
