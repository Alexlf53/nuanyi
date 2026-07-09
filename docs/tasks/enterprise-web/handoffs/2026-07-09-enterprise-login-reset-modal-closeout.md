# 2026-07-09 ENTERPRISE-LOGIN-RESET-MODAL-CLOSEOUT-01

任务状态：已完成；企业端登录页把忘记密码/重置密码交互收成弹窗，不再把重置字段铺在登录表单下方。

本轮主题：登录页密码模式只保留轻量“忘记密码？”入口，重置密码统一走弹窗

本轮改动：

1. 登录页密码输入框下方新增轻量 `忘记密码？` 入口，点击后打开重置密码弹窗。
2. 重置密码弹窗字段顺序固定为：账号、新密码、确认新密码、短信验证码。
3. 发送验证码改为使用弹窗里的账号字段；未填账号时先提示补账号。
4. 提交前增加新密码与确认新密码一致校验；当前重置能力仍明确提示待 API 接入，不伪造成功。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

仍依赖 API：

1. `POST /api/v1/enterprise/auth/send-sms-code`
2. `POST /api/v1/enterprise/auth/reset-password`
