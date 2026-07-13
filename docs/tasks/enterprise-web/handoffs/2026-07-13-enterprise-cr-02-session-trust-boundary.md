# ENTERPRISE-CR-02 Session Trust Boundary

## 改动

- 企业登录 session 保存并校验 API `token` 与 `mustChangePassword`。
- 提供 `getEnterpriseBearerHeaders`，统一将 API token 作为 Bearer 身份传输。
- cookie 中的 roleCode 不再推导本地 permissions/roles；本地权限 fail-closed，待 API 角色合同由后续 CR 消费。
- 保留 `enterprise-api-error` 的统一 401/403 错误归一化，不改业务页面或状态机。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-session-trust-boundary.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`

## 风险与未完成事项

- API-CR-02 角色权限合同尚未进入本端；本地导航权限按 fail-closed 处理，后续 CR 需接入 API 权限结果。
- 未实施 ENTERPRISE-CR-03 至 05，未改业务状态机。

## Git 状态

- 分支：`feat/enterprise-cr-02-session-trust-boundary-20260713`
- 待提交：企业 session/auth/error、边界验收和企业端 handoff。

STATUS: done
FILES: enterprise auth client, session boundary, API error boundary, verification and handoff files
TEST: session trust boundary, typecheck, build, diff check
NEXT: none
RISK: API role contract remains for later CR; local authorization fails closed
