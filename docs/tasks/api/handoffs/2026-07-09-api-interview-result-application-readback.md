# API 面试结果回流投递状态主链路

日期：2026-07-09

任务：API 面试结果回流投递状态主链路

本轮改动：

1. 不扩 application 状态枚举，继续保留申请主状态为当前读链状态。
2. 给 enterprise / miniapp application 读链补最小 `interviewResultSummary`：
   - `interviewId`
   - `status` (`passed` / `not_passed`)
   - `concludedAt`
   - `remark`
3. 摘要来源于同 application 最新已完结面试结果，不新造结果状态机。
4. contract 覆盖：
   - 小程序接受后企业标记通过，miniapp application records/detail 读回 `passed`
   - 企业标记未通过，enterprise application list/detail 读回 `not_passed`

验证：

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

运行/服务：

1. 本轮改了 API runtime；合主仓后需重启 API 3001 再联调企业端和小程序投递记录页。
