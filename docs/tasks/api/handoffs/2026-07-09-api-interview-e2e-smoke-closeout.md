# API 面试主链路端到端 smoke 与缺口补齐

日期：2026-07-09
分支：`feat/api-interview-e2e-smoke-closeout-20260709`

## 任务目标

基于现有 interview 接口补一条最短端到端 smoke：企业发起邀约 -> 小程序接受或拒绝 -> 企业记录通过或未通过 -> 企业/小程序读接口状态一致。

## 实际改动

1. 复用既有 `apps/api/test/resume-lead-interview-contract.test.ts`，补一段主链路 smoke，而不是新建第二套脚本。
2. 新增 smoke 覆盖：
   - 接受路径：企业邀约 -> 小程序 accept -> 企业 detail 读到 `pending_interview` -> 企业 `mark-passed` -> 小程序 detail 读到 `passed`
   - 拒绝路径：企业邀约 -> 小程序 reject -> 企业 detail 读到 `rejected`
   - 未通过路径：企业邀约 -> 小程序 accept -> 企业 `mark-not-passed` -> 小程序 detail 读到 `not_passed`
3. 本轮未改 runtime；现有接口已经满足主链路，旧入口 `cancel/mark-pending-interview/complete/reinvite` 继续只作为兼容入口存在。

## 主链路口径

1. 小程序 `accept` 继续写 `pending_interview`
2. 小程序 `reject` 继续写 `rejected`
3. 企业结果继续写：
   - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-passed`
   - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-not-passed`
4. 企业 `complete` 仍是兼容入口；本轮未恢复 `completed` 新写入
5. 平台端如需记录结果，当前优先复用企业结果入口语义，不需要新增 admin 专属结果 endpoint

## 验证

- 已通过：
  - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
  - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
  - `pnpm --filter @nuanyi/api typecheck`
  - `pnpm --filter @nuanyi/api build`
  - `git diff --check`
  - `curl http://127.0.0.1:3001/api/v1/health` 返回 `200`
- 额外说明：
  - `pnpm --filter @nuanyi/api test` 仍在仓库既有长链中途停止；停止前前序脚本已通过，本轮目标合同集合已单独补跑通过。

## 风险

1. `cancel/mark-pending-interview/complete/reinvite` 仍暴露在企业端 controller；当前没有拖乱主动作，但后续若三端只保留 P0 主动作，可以继续做路由层收口。
2. 本轮是 smoke/contract 收口，不包含平台端真实记录结果 UI；平台若要单独落结果按钮，优先复用现有企业结果语义。
