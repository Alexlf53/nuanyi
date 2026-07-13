# ADMIN-B03 Auth API Consumption

## 任务

平台端登录、短信验证码、密码登录和重置密码接入既有 `/api/v1/admin/auth/*`；登录结果写入平台请求会话 seam。

## 改动

- 删除未使用的前端 mock auth 实现与 `admin-auth-client` 的 501/mock fallback。
- 认证 client 按既有 auth controller 的裸 JSON 响应解析密码登录、短信登录、验证码和重置密码；登录缺少 `accountId`、`roleCode` 或 token 时按 API 响应错误处理。
- 登录页保存 `accountId` 与 `roleCode` 到浏览器 session seam；共享 admin API client 在 RBAC 等 `includeAdminSessionHeader` 请求中同时发送 `x-admin-session-account-id` 与 `x-admin-session-role-code`。
- 重置密码使用绑定手机号和 `reset` 验证码场景，不再使用静态演示账号、密码、验证码或免登录入口。
- 新增真实 HTTP 验收脚本与 source guard。

## 验证

- `ADMIN_AUTH_API_BASE_URL=http://127.0.0.1:3011 pnpm --filter @nuanyi/admin-web acceptance:admin-auth-api-consumption`：通过；密码登录、短信登录、重置后密码登录及携带登录会话 header 的 RBAC 写请求均返回成功，并恢复默认密码。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `cd apps/admin-web && pnpm verify:admin-auth-api-consumption`：通过。
- `git diff --check`：通过。
- API `http://127.0.0.1:3011/api/v1/health`、平台登录页 `http://127.0.0.1:3005/login` 均返回 HTTP 200；经平台代理的密码登录返回 HTTP 201 和 API 会话字段。

## 风险与未完成事项

- 非阻断：既有 API 仅提供开发期验证码返回，不接入真实短信供应商；生产短信接入需要 API 侧独立任务。
- 未完成：无。

## Git

- 分支：`feat/admin-b03-auth-api-consumption`
- 本轮仅修改 `apps/admin-web` 与 `docs/tasks/admin-web`。
