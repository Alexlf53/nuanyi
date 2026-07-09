# 2026-07-09 ENTERPRISE-AUTH-RBAC-CLIENT-SEAM-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“登录与账号 RBAC API adapter 预接入”首轮收口。

本轮主题：把登录与账号/角色页收成清晰 client seam，同时保留 demo fallback

本轮改动：

1. 新增 `enterprise-auth-client.ts`：
   - 集中密码登录、短信登录、发送验证码、忘记密码重置的 endpoint seam
   - 当前仍复用 demo 登录逻辑，但页面文案明确“仅支持开发演示账号”
2. 登录页改为调用 auth client，不再直接依赖 session mock 文件。
3. 新增 `enterprise-rbac-client.ts`：
   - 集中账号列表、角色列表、角色分配、启停、重置密码的 endpoint seam
4. `/settings/accounts`、`/settings/roles` 的写动作准备态现在统一从 rbac client 读取 `待 API 接入`，不在页面散落硬编码。
5. 新增最小 typecheck，锁住 auth/rbac seam endpoint 与 demo fallback 文案。

验证：

1. `pnpm --filter @nuanyi/enterprise-web build`
2. `pnpm --filter @nuanyi/enterprise-web typecheck`
3. `git diff --check`

还等 API 什么 endpoint：

1. `POST /api/v1/enterprise/auth/sms-login`
2. `POST /api/v1/enterprise/auth/send-sms-code`
3. `POST /api/v1/enterprise/auth/reset-password`
4. `GET /api/v1/enterprise/accounts`
5. `GET /api/v1/enterprise/roles`
6. `POST /api/v1/enterprise/accounts/:accountId/role`
7. `POST /api/v1/enterprise/accounts/:accountId/enable`
8. `POST /api/v1/enterprise/accounts/:accountId/disable`
9. `POST /api/v1/enterprise/accounts/:accountId/reset-password`
