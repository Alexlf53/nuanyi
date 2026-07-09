# 2026-07-09 admin-login-reset-modal-01

## 主题
平台端登录页重置密码交互收口。

## 本轮改动
- 登录页密码模式移除内嵌重置密码表单，只保留密码框下方的“忘记密码？”文本入口。
- 点击“忘记密码？”后改为打开重置密码弹窗，字段顺序固定为：账号、新密码、确认新密码、短信验证码。
- 提交前校验两次新密码一致；发送验证码走弹窗账号字段。
- 密码登录 client endpoint 切到 `POST /api/v1/admin/auth/login/password`。

## 关键文件
- `apps/admin-web/src/app/login/page.tsx`
- `apps/admin-web/src/features/platform-pages/shared/admin-auth-client.ts`
- `apps/admin-web/src/app/globals.css`

## 验证
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 真实重置密码和验证码发送仍取决于 auth API 是否已接通；未接通时继续显示中文失败提示。
- 本轮只改登录页交互，不扩短信、防刷或图形验证码能力。
