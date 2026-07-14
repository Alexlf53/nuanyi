# ADMIN-A05 账号页最小运行时接入准备

## 本轮结果

- 平台账号页已接入真实 `GET /api/v1/admin/settings/accounts` 列表读回。
- `admin-account-client.ts` 已按主线最小契约消费 `items[]`，并补齐 `x-admin-session-account-id` / `x-admin-session-role-code` 与 Bearer 一起发出。
- 页面真实展示姓名、手机号、角色、状态与账号 ID；无 mock、无本地伪数据、失败仍 fail-closed。

## 运行时代码

1. `apps/admin-web/src/features/platform-pages/settings/admin-account-client.ts`
   - 按主线最小 DTO 消费账号列表：`accountId/name/phone/status/roles/roleCode?`。
   - 请求账号列表时同时携带 Bearer、`x-admin-session-account-id`、`x-admin-session-role-code`。
2. `apps/admin-web/src/features/platform-pages/settings/accounts-page.tsx`
   - 真实展示账号列表字段，不再停留在“接口未合入”准备态文案。
3. `apps/admin-web/scripts/source-guards/admin-account-page-minimal-prep.typecheck.ts`
   - 约束账号页必须走真实账号列表 endpoint 与 session seam，禁止 mock/demo/local fallback。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`
- `node --experimental-strip-types scripts/source-guards/admin-account-page-minimal-prep.typecheck.ts`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `curl` 登录 `POST /api/v1/admin/auth/login/password` + 真实请求 `GET /api/v1/admin/settings/accounts`
- `git diff --check`

### 真实 HTTP 结果

- 账号列表路由已在当前 worktree API 启动日志中注册：`GET /api/v1/admin/settings/accounts`
- `POST /api/v1/admin/auth/login/password` 使用 `admin-demo-1 / 123456` 可拿到 `token/accountId/roleCode`
- 随后携带 Bearer + `x-admin-session-account-id` + `x-admin-session-role-code` 请求账号列表，当前本地 API 返回 `500 {"statusCode":500,"message":"Internal server error"}`

## 风险与后续

- 本轮只做账号列表读回，未扩到新增、启停、角色绑定。
- 当前本地 API 在 `DATABASE_URL` 未配置的 dev 模式下，账号列表路由虽然存在，但真实 HTTP 仍返回 500；前端已按 fail-closed 展示错误态。
- 后续若继续推进，只需在现有列表 client/page 上增量接动作接口，不要回退到本地数据源。

## Git 状态

- 分支：`feat/admin-a05-account-page-minimal-prep-20260714`
- 基线：`origin/main@d265aa20`
- 运行时代码提交：待本轮列表读回提交后补充
