# 小程序登录重置密码弹层收口

更新日期：2026-07-09
分支：`feat/mp-file-upload-foundation-seam-20260709`

## 1. 主题

- 主题：`登录前忘记密码改弹层，登录后重置密码和弹层共用一套字段与校验`

## 2. 改动点

1. 抽出 `apps/mp/src/components/ResetPasswordForm.vue`，统一字段顺序：
   - 账号
   - 新密码
   - 确认新密码
   - 短信验证码
2. 登录页保留“忘记密码”，点击后改为打开页内弹层，不再跳整页。
3. 登录后独立重置密码页复用同一表单组件，补齐确认新密码一致性校验。
4. 发送验证码继续使用账号字段，成功/失败提示沿用现有 auth seam。

## 3. 边界

1. 未接真实微信登录、OSS 或新 API。
2. 不改 `miniapp-auth-client` 接口，只收口页面交互和提交前校验。
3. 文案继续保持求职者侧中文提示，不宣称生产登录/生产短信已完成。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```
