# ENTERPRISE-B02 Auth API Consumption

## 改动

- 企业端密码登录、短信登录、验证码发送和密码重置改为调用 `/api/v1/enterprise/auth/*`，短信输入组件已与表单值绑定。
- 仅保存 API 返回的 `token`、`companyId`、`accountId`、`roleCode`；缺失或未知角色会明确失败。
- 移除演示验证码、本地 mock role 和 mock 登录 cookie；保护页与企业 RBAC 请求统一读取 API session，RBAC 请求携带 company/account/role headers。

## 验证

- `pnpm --filter @nuanyi/enterprise-web verify:auth-api-consumption`
- `node apps/enterprise-web/scripts/verify-enterprise-auth-api-consumption.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `curl -I http://127.0.0.1:3000/login`
- `git diff --check`

## 服务

- API 已启动于 `http://127.0.0.1:3001`，`GET /api/v1/health` 返回 HTTP 200。
- 企业端已启动于 `http://127.0.0.1:3000`，`GET /login` 返回 HTTP 200。

## 风险

- 当前 API session 仍是 header seam；企业端保存 API 会话 cookie 以供服务端页面读取，尚未替代为生产级 HttpOnly/签名会话。

STATUS: done
FILES: login page, enterprise auth/session seam, protected page, RBAC client, verification and handoff files
TEST: API HTTP auth/RBAC smoke, source boundary, typecheck, build, login HTTP check, diff check
NEXT: none
RISK: production-grade session storage remains outside this task
