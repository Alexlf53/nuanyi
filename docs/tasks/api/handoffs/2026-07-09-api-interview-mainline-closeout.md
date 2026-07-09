# API 面试状态机与三端动作主链路收口

日期：2026-07-09
分支：`feat/api-interview-mainline-closeout-20260709`

## 任务目标

围绕现有 interview 模块收紧主流程状态机，确保企业发起邀约、求职者接受/拒绝、企业记录通过/未通过后三端读到一致状态；不再对外新写 `accepted` / `completed` 展示态。

## 实际改动

1. 共享状态流转
   - 调整 `packages/shared-kernel/src/contracts/index.ts`
   - 主写流转改为：
     - `pending_confirmation -> pending_interview | rejected | expired | cancelled`
     - `pending_interview -> passed | not_passed | cancelled`
   - 保留 `accepted` / `completed` 仅作 legacy 兼容枚举，不再作为当前主线新写入目标
2. API runtime
   - `apps/api/src/modules/domain/applications/resume-lead.interview-domain-service.ts`
     - 求职者接受兼容写入统一收敛到 `pending_interview`
     - 企业 `completed` 写入入口收紧，不再单独落 `completed`
   - `apps/api/src/modules/apps/miniapp/interviews/interview.application-service.ts`
     - `accept` 动作直接返回 `pending_interview`
   - `apps/api/src/modules/apps/enterprise/interviews/interview.application-service.ts`
     - `complete` 兼容入口直接走 `markPassed`
3. 合同测试
   - 更新 `apps/api/test/resume-lead-interview-contract.test.ts`
   - 更新 `apps/api/test/resume-lead-prisma-write-contract.test.ts`
   - 更新 `apps/api/test/resume-lead-prisma-read-contract.test.ts`
   - 更新 `apps/api/test/resume-mvp-freeze-boundary-guard.test.ts`

## 三端对接口径

1. 企业端
   - 发起邀约继续走既有企业投递/面试接口
   - 记录结果优先使用：
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-passed`
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-not-passed`
   - 兼容 `POST /api/v1/enterprise/interviews/:interviewId/actions/complete`，当前直接视为“记录通过”
2. 小程序
   - `POST /api/v1/miniapp/interviews/:interviewId/actions/accept` 返回状态统一为 `pending_interview`
   - `POST /api/v1/miniapp/interviews/:interviewId/actions/reject` 返回 `rejected`
3. 平台端
   - 继续复用现有 interview 读链与结果记录链；本轮未新增平台专属 endpoint

## 验证

- 已通过：
  - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
  - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
  - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts`
  - `pnpm --filter @nuanyi/api exec tsx test/resume-mvp-freeze-boundary-guard.test.ts`
  - `pnpm --filter @nuanyi/api typecheck`
  - `pnpm --filter @nuanyi/api lint`
  - `pnpm --filter @nuanyi/api build`
  - `git diff --check`
- 额外说明：
  - `pnpm --filter @nuanyi/api test` 跑到仓库既有链 `resume-lead-contract.test.ts` 前已通过前序脚本；随后单跑 `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` 已通过。
  - 本轮尝试本地重启 API 3001 以补 `health`，当前未拿到有效启动日志，未完成 `health` 回查；合主仓后仍需按协议重启 API 3001 并验 `GET /api/v1/health`。

## 风险

1. `accepted` / `completed` 仍保留在 shared enum 和历史读链里做兼容，前端展示需继续使用最新 display helper，不要直接把这两个 legacy 值重新当成主展示态。
2. 本轮改了 shared contract 和 API runtime；合主仓后需要重启 API 3001 再联调三端面试流程。
