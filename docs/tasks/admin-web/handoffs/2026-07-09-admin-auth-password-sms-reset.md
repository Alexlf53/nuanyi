# 平台端 Auth 登录与密码重置

## 本轮改动

- 平台端登录页支持密码登录与短信验证码登录切换。
- 新增忘记密码/重置密码弹窗，使用手机号 + 短信验证码 + 新密码。
- 抽出 `SmsCodeField`，统一短信验证码输入、获取验证码按钮、倒计时和图形验证码占位。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`
- `pnpm --filter @nuanyi/admin-web typecheck`

## 风险与说明

- 当前为前端 mock 演示验证码 `123456`，真实短信、防刷、密码策略后续由 API/auth 接管。
- 图形验证码当前是占位展示，不声明已具备真实防机器批量能力。

## Git 状态

- 分支：`feat/auth-password-sms-reset-20260709`
- 工作树：等待组长 CR/提交。
