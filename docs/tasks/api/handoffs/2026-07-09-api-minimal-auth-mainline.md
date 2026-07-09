# API 最小账号认证模型与登录重置接口

日期：2026-07-09

任务：API 最小账号认证模型与登录重置接口

本轮改动：

1. 新增最小 auth Prisma 模型：
   - `auth_accounts`
   - `auth_verification_codes`
2. 新增最小 dev auth domain：
   - 账号密码登录
   - 短信验证码发送/校验
   - 忘记密码重置
   - 小程序登录后按当前账号重置密码
3. 密码 hash 使用 Node `crypto.scryptSync`，不明文存储。
4. token 先走 dev token seam，返回 bearer token；不扩 refresh token。
5. 新增 endpoint：
   - `POST /api/v1/admin/auth/send-sms-code`
   - `POST /api/v1/admin/auth/login/password`
   - `POST /api/v1/admin/auth/login/sms`
   - `POST /api/v1/admin/auth/reset-password`
   - `POST /api/v1/enterprise/auth/send-sms-code`
   - `POST /api/v1/enterprise/auth/login/password`
   - `POST /api/v1/enterprise/auth/login/sms`
   - `POST /api/v1/enterprise/auth/reset-password`
   - `POST /api/v1/miniapp/auth/send-sms-code`
   - `POST /api/v1/miniapp/auth/login/password`
   - `POST /api/v1/miniapp/auth/login/sms`
   - `POST /api/v1/miniapp/auth/reset-password`
   - `POST /api/v1/miniapp/auth/reset-password/current`

验证：

1. `pnpm --filter @nuanyi/api exec tsx test/auth-mainline-contract.test.ts`
2. `pnpm --filter @nuanyi/api prisma:generate`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `pnpm --filter @nuanyi/api test`：
   - 现状仍停在仓库既有长链；前序脚本通过后，仍按原有方式在 `standard job catalog` 后退出，未见本轮 auth 新红灯
6. `pnpm --filter @nuanyi/shared-kernel build`
7. `pnpm --filter @nuanyi/shared-kernel typecheck`：
   - 当前被仓库既有 `type-tests/resume-lead-contracts.typecheck.ts` 中 legacy `InterviewStatus.Accepted` 断言阻塞，不是本轮 auth 引入
8. `git diff --check`

运行/服务：

1. 本轮改了 Prisma schema 与 API runtime；合主仓后需重启 API 3001。
