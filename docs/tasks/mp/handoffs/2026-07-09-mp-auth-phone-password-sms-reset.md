# 小程序手机号登录与密码重置

## 本轮改动

- 新增小程序登录页 `pages/auth/login`，支持手机号密码登录与短信验证码登录。
- 新增小程序密码重置页 `pages/auth/reset-password`，支持登录前忘记密码和登录后重置密码入口。
- “我的 - 设置”新增重置密码入口。
- 抽出 `SmsCodeInput`，统一短信验证码输入、获取验证码按钮、倒计时和图形验证码占位。
- `miniapp-session` 补充手机号登录、短信登录、发送验证码和重置密码 mock seam。

## 验证

- `pnpm --filter @nuanyi/mp typecheck`

## 风险与说明

- 当前为 dev-header/mock session，演示验证码为 `123456`，不涉及真实微信登录和真实短信。
- 图形验证码当前是占位展示，不声明已具备真实防机器批量能力。

## Git 状态

- 分支：`feat/auth-password-sms-reset-20260709`
- 工作树：等待组长 CR/提交。
