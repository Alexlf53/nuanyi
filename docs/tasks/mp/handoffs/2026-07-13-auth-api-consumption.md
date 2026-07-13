# MP-B01-AUTH-API-CONSUMPTION-01

日期：2026-07-13
负责人：小邓
分支：`feat/mp-b01-auth-api-consumption`

## STATUS

done：小程序认证流程已移除演示验证码和本地假登录成功路径，统一消费既有 `/api/v1/miniapp/auth/*`。

CR 修复：认证 API client 不再声明或持有 `token`；API 响应只在 `miniapp-session` 完成边界校验并写入本地 storage。request boundary guard 仅允许 session seam 出现该字段，且不再将既有 `uploadToken` 误判为登录 token。

## FILES

- `apps/mp/src/adapters/miniapp-auth-client.ts`
- `apps/mp/src/adapters/miniapp-session.ts`
- `apps/mp/src/pages/auth/login.vue`
- `apps/mp/src/components/ResetPasswordForm.vue`
- `apps/mp/scripts/verify-miniapp-auth-api-consumption-runtime.ts`

API 密码/短信登录的 `token` 和 `userId` 写入小程序 storage；后续 adapter 通过 session seam 取 `userId` 生成请求头。验证码只由 API 生成，页面不显示开发验证码，也不接真实短信供应商。

## TEST

- `pnpm --filter @nuanyi/api exec tsx ../../apps/mp/scripts/verify-miniapp-auth-api-consumption-runtime.ts`：通过，脚本启动本地 Nest API，并经小程序 adapter 验证密码登录、发送验证码、短信登录、密码重置和登录后消息请求。
- `node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts`：通过。
- `pnpm --filter @nuanyi/mp typecheck`：通过。
- `pnpm --filter @nuanyi/mp build`：通过，H5 build complete。
- `git diff --check`：通过。

## NEXT

none。

## RISK

既有 auth API 当前使用内存认证仓与开发期验证码返回，仅用于本地 API 验收；本轮未接真实短信供应商或生产 session 校验。

## GIT

待 CR 修复提交。
