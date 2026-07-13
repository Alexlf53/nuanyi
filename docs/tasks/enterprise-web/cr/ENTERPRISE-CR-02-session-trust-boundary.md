# ENTERPRISE-CR-02 Session Trust Boundary

## 目标

企业端 API 请求使用服务端 token/session；cookie 中的 roleCode、permissions、company/account 字段不能作为授权真源。

## 前置与边界

API-CR-01 已合入；API-CR-02 的完整角色映射未合入前，不新增本地权限推断。参考 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`。

## 实施范围

- `enterprise-auth-client.ts`：保存 token、`mustChangePassword` 和服务端 session 字段。
- `enterprise-session.ts`：本地 session 只作显示缓存，授权以 API 为准。
- `enterprise-api-error.ts`：统一消费 401/403。

## 验收

请求携带 Bearer token；篡改本地 role/permissions 不改变服务端授权；401/403 进入现有错误态；不改业务页面和状态机。完成 target 验证、typecheck、build、handoff、commit、clean 后等 API 角色合同。
