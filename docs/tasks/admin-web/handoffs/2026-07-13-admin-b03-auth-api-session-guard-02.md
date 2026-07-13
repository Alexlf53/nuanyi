# ADMIN-B03 Auth Session Guard CR Fix

## CR 修复

移除共享 admin API client 的 `DEMO_ADMIN_SESSION_ACCOUNT_ID` 与环境变量会话回退。业务请求仅使用登录 API 写入浏览器的 `accountId` 和 `roleCode`；无 session 时抛出“平台登录状态缺失，请先登录”。

## 改动

- `admin-api-client.ts` 统一通过 `getAdminSession()` 读取已保存 API session，并在 `includeAdminSessionHeader` 请求中成对写入账号和角色 header。
- source guard 禁止 demo/env session token，并断言无 session 的显式错误。
- 保留真实 HTTP 验收中的登录返回会话 header RBAC 写请求验证。

## 验证

- `ADMIN_AUTH_API_BASE_URL=http://127.0.0.1:3011 pnpm --filter @nuanyi/admin-web acceptance:admin-auth-api-consumption`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `cd apps/admin-web && pnpm verify:admin-auth-api-consumption`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 非阻断：未登录直接访问旧业务页现在会得到明确登录状态缺失错误；路由级登录重定向不在本轮范围。
- 未完成：无。

## Git

- 分支：`feat/admin-b03-auth-api-consumption`
- 本轮仅修改 `apps/admin-web` 与 `docs/tasks/admin-web`。
