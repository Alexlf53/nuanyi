# 企业端 Auth 登录与密码重置

## 本轮改动

- 企业端登录页支持手机号密码登录与短信验证码登录切换。
- 新增忘记密码/重置密码弹窗，使用手机号 + 短信验证码 + 新密码。
- 抽出企业端 `SmsCodeField`，统一短信验证码输入、获取验证码按钮、倒计时和图形验证码占位。
- `enterpriseAuthEndpoints` 补充短信登录、发送验证码和重置密码的后续 API seam。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`

## 风险与说明

- 当前仍在既有企业端 mock session 内实现，演示验证码为 `123456`。
- 真实短信、防刷、密码策略和服务端 session 校验后续由 API/auth 模块接管。

## Git 状态

- 分支：`feat/auth-password-sms-reset-20260709`
- 工作树：等待组长 CR/提交。
