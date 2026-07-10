# API-E07-WORKBENCH-TODO-SUMMARY-UOW-01

日期：2026-07-10
负责人：小习
范围：`apps/api`、`packages/shared-kernel`

## 任务

基于现有入驻、职位、投递、面试、线索和站内信数据，提供企业端、平台端、小程序可演示的首页/工作台待办聚合接口。

## 改动

1. 新增 shared-kernel 聚合 DTO：
   - `EnterpriseWorkbenchSummaryDto`
   - `AdminWorkbenchSummaryDto`
   - `MiniappOverviewSummaryDto`
2. 新增三端聚合接口：
   - `GET /api/v1/enterprise/workbench/summary`
   - `GET /api/v1/admin/workbench/summary`
   - `GET /api/v1/miniapp/overview`
3. 聚合口径：
   - 企业端：待处理投递、待确认/待面试/今日面试、平台代录提醒、职位状态概览。
   - 平台端：入驻审核、残疾证审核、职位审核、投递线索、面试记录、异常面试状态数量。
   - 小程序：投递数量、待确认/待面试、未读消息、实名/残疾证状态、简历完整度。
4. 合同测试覆盖企业动作、平台代录、面试邀约/接受、审核任务和小程序未读消息后的三端 summary 读回。

## 验证

已跑：

1. `pnpm --filter @nuanyi/api exec tsx test/workbench-todo-summary-contract.test.ts`
2. `pnpm exec tsx test/*workbench*.test.ts`（在 `apps/api` 目录，提权重跑；仓库根直接跑会被 zsh 提前展开失败）
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `pnpm --filter @nuanyi/shared-kernel build`
6. `git diff --check`

补充：

1. `pnpm --filter @nuanyi/shared-kernel typecheck` 仍失败在既有 `type-tests/resume-lead-contracts.typecheck.ts` 窄联合断言，错误为 `mark_viewed` 不属于旧 union；本轮未改 action union。

## 风险和后续

1. 本轮只聚合现有 in-memory / dev repository 主链数据，不新增 Prisma summary 表或生产 data scope。
2. 真实多租户、复杂图表、收费/VIP、风控指标和通知推送不在本轮。
3. 本轮改 API runtime/controller/module/DTO；若马上接口验收，需要重启 API 并验 `/api/v1/health` 与目标接口。
