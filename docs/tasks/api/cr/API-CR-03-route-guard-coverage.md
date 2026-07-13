# API-CR-03 Route Guard Coverage

## 目标

让现有 `@RequireRoutePermission` 元数据在平台、企业端、小程序所有受保护路由上统一经过运行时 guard，按持久化 session/RBAC 返回结构化 401/403。

## 只读范围

1. `apps/api/src/modules/foundation/auth/route-permission.guard.ts`
2. `apps/api/src/modules/foundation/auth/authorization-policy.ts`
3. `apps/api/src/app.diagnostics.ts`
4. 带 `@RequireRoutePermission` 的三端 controller 与现有 RBAC HTTP contract

## 实施范围

1. 补齐 guard 注册、异步 session 解析和 route metadata 覆盖，使 admin/enterprise/miniapp 受保护路由均实际执行。
2. 保留现有 route key、DTO、业务 service 和结构化 401/403 错误码。
3. 新增最小诊断/HTTP contract，证明三端各至少一条读路由和一条写路由的允许、拒绝、无 token 行为。

## 验收

- 诊断不再显示企业/小程序运行时覆盖为 0。
- 三端受保护路由均能真实返回 401/403，授权 token 可通过。
- 不改权限码、角色映射、数据范围和业务状态机。
- PostgreSQL/HTTP contract、typecheck、build、diff check、handoff、commit、clean 全部通过。

## 边界

本轮只收口 guard 覆盖，不进入 API-CR-04/05，不迁移历史角色，不修改三端前端。
