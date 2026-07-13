# ADMIN-CR-02 Session Trust Boundary

## 目标

平台端 API 请求使用服务端 token/session；本地 `roleCode`、`accountId` 和权限缓存不能作为授权真源。

## 前置与边界

参考 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`。API 平台 session/role 真源未就绪时，只完成 transport/session 边界准备，不伪造角色权限。

## 实施范围

- `admin-auth-client.ts`：保存/读取 API token，透传服务端 session 字段。
- `admin-api-client.ts`：统一 Bearer token；role header 不再参与授权。
- `admin-permission-facade.ts`：真实权限缺失时 fail closed，保留现有页面类型。

## 验收

401/403 可被平台页面消费；篡改本地 role/account 不改变服务端授权；不改业务页面和状态机。完成 target 验证、typecheck、build、handoff、commit、clean 后等 API 真源合同。
