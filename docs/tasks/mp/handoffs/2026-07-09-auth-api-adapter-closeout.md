# 小程序登录重置 API adapter 预接入

更新日期：2026-07-09
分支：`feat/mp-auth-api-adapter-closeout-20260709`

## 1. 主题

- 主题：`手机号登录、验证码和重置密码先走 auth client seam`
- 目标：把登录/重置密码从纯本地 mock 收成可切真实 API 的 adapter seam，同时保留当前手机号主流程。

## 2. 改动点

1. 新增最小 auth client：
   - `apps/mp/src/adapters/miniapp-auth-client.ts`
   - 收口发送验证码、密码登录、验证码登录、密码重置 4 个入口。
2. session 继续做最小封装：
   - `apps/mp/src/adapters/miniapp-session.ts`
   - 页面仍只调 session adapter；真实 API 不通时，才明确回落到演示流程。
3. 登录/重置页补自然成功提示：
   - `apps/mp/src/pages/auth/login.vue`
   - `apps/mp/src/pages/auth/reset-password.vue`
   - 真实 API 成功时显示“验证码已发送”，演示流程才显示演示验证码。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端。
2. 未做微信登录、复杂 token 刷新、复杂防刷、消息系统。
3. session 仍按现有最小方式保存，不新增权限系统。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
