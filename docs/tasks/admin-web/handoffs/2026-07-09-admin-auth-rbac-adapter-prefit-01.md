# 2026-07-09 admin-auth-rbac-adapter-prefit-01

## 主题
平台端登录与 RBAC API adapter 预接入。

## 本轮改动
- 登录页接入 `admin-auth-client`，把密码登录、短信登录、发送验证码、忘记密码重置统一收进 API seam；接口未通时直接展示中文失败，不再本地假登录成功。
- 保留演示入口，但文案明确为演示入口，只用于本地继续看平台壳。
- `settings/roles` 接入 `admin-rbac-client`，把角色列表、角色详情、保存动作统一收进 RBAC seam；没有真实接口时列表走 demo fallback，保存明确失败/准备态，不伪造保存成功。

## 关键文件
- `apps/admin-web/src/app/login/page.tsx`
- `apps/admin-web/src/features/platform-pages/shared/admin-auth-client.ts`
- `apps/admin-web/src/features/platform-pages/settings/admin-rbac-client.ts`
- `apps/admin-web/src/features/platform-pages/settings/roles-page.tsx`

## 验证
- `pnpm --filter @nuanyi/admin-web build`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `git diff --check`

## 风险
- 当前本地仓库仍未见 admin auth / admin roles 真实 controller，登录、短信、重置密码、角色保存在 API 未合入前都会按失败态提示。
- 本轮未重启 3003；按协议这包未做页面现场验收，仅完成构建与类型验证。

## API 仍缺
- `POST /api/v1/admin/auth/login`
- `POST /api/v1/admin/auth/sms-login`
- `POST /api/v1/admin/auth/sms-code`
- `POST /api/v1/admin/auth/reset-password`
- `GET /api/v1/admin/settings/roles`
- `GET /api/v1/admin/settings/roles/:roleId`
- `PUT /api/v1/admin/settings/roles/:roleId`
