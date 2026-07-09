# API 面试平台改状态与三端字段一致性收口

日期：2026-07-09

任务：API 面试平台改状态与三端字段一致性收口

本轮改动：

1. 新增平台最小改状态入口：`POST /api/v1/admin/interviews/:interviewId/set-status`
2. 平台改状态复用现有 `transitionAdminInterview`，支持 P0 状态：
   - `pending_interview`
   - `rejected`
   - `cancelled`
   - `expired`
   - `passed`
   - `not_passed`
3. 不允许非法回退或跳转，错误统一结构化 400。
4. 复核三端详情字段，当前 `contactMethod` / `addressOrLink` 已可稳定读回；本轮在 contract 里锁住平台详情字段和平台改状态回读。

验证：

1. `pnpm --filter @nuanyi/api exec tsx test/admin-interview-contract.test.ts`
2. `pnpm --filter @nuanyi/api typecheck`
3. `pnpm --filter @nuanyi/api build`
4. `git diff --check`

运行/服务：

1. 本轮改了 API runtime；合主仓后需重启 API 3001 再让前端联调平台面试记录池。
