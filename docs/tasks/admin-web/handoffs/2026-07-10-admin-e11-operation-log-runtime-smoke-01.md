# ADMIN-E11-OPERATION-LOG-RUNTIME-SMOKE-01

日期：2026-07-10
负责人：小毛
分支：`feat/admin-e11-operation-log-runtime`

## 任务

验证角色保存产生的操作日志能被 `/settings/logs` 真实查询、展示和刷新，并验证 API 不可用时页面错误态。

## 改动

1. 修正 `operation-log-api.ts` 与 API-A06 DTO 的字段映射：`targetObject` 映射到目标对象，`operatedAt` 映射到时间。
2. 未修改 API controller/service，也未在平台端复制日志业务规则。

## 验证

- API 重启日志：成功注册 `/api/v1/admin/settings/roles`、`PUT /:roleId` 和 `/api/v1/admin/settings/operation-logs` 路由；因当前执行环境无法从独立 shell 访问监听端口，未完成角色保存后的 HTTP 读回验收。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl -I http://127.0.0.1:3003/settings/roles`：HTTP 200。
- `curl -I http://127.0.0.1:3003/settings/logs`：HTTP 200。

## 风险 / 未完成

当前环境的 API 监听进程在独立 shell 中无法连接，且浏览器连接器不可用，因此角色保存、日志刷新和 API 失败态只能由代码与构建验证确认，不能宣称真实运行链路已验收。需在可访问 API 的本地环境补做并确认 `操作人、模块、动作、目标对象、前后状态、结果、时间` 八项字段。

## Git

本轮仅改平台端操作日志 adapter 与平台端 handoff；未改 API。
