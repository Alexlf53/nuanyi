# API-D08-ENTERPRISE-APPLICATION-STATUS-UOW-01

日期：2026-07-10
负责人：小习
范围：`apps/api`、`packages/shared-kernel`

## 任务

企业处理投递状态 UOW 收口：企业对投递执行已查看、合适、不合适、取消、邀约面试时，同步 application、status history、application lead，并让小程序投递记录与平台线索池读回最新状态。

## 改动

1. `packages/shared-kernel` 补企业投递动作契约：
   - 新增 `mark_viewed`、`cancel` action code。
   - 新增 `MarkEnterpriseApplicationViewedRequestDto`、`CancelEnterpriseApplicationRequestDto`。
   - 继续复用既有 `ApplicationStatus`，不新增状态枚举。
2. 企业投递 API 补动作入口：
   - `POST /api/v1/enterprise/applications/:applicationId/actions/mark-viewed`
   - `POST /api/v1/enterprise/applications/:applicationId/actions/cancel`
   - 既有 `mark-suitable`、`mark-not-suitable`、`invite-interview` 接入站内消息写入。
3. domain / Prisma write UOW 收口：
   - 企业状态变化统一写 application status history。
   - application lead 同步 `applicationStatus`、`statusStartedAt`、`latestRemark`、`updatedAt`。
   - `afterPersist` 放在 Prisma transaction 内，站内消息写失败时不返回假成功。
4. 读回口径：
   - 小程序 application record/detail 继续读 application 当前状态和 status history。
   - 平台 admin application leads list/detail 可读 application linkage、lead status、最新状态来源和备注。

## 验证

已跑：

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-admin-leads-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
4. `pnpm --filter @nuanyi/api exec tsx test/miniapp-station-messages-contract.test.ts`
5. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
6. `pnpm --filter @nuanyi/api typecheck`
7. `pnpm --filter @nuanyi/api build`
8. `git diff --check`

## 风险和后续

1. 本轮未做 Prisma 大迁移；继续复用既有 application / lead / station message seam。
2. 站内消息当前仍是 dev/in-memory repository 口径，生产持久化后续独立收口。
3. 企业取消当前允许在 active application 状态下执行；面试已邀约及终态不允许继续取消。
4. 本轮改 API runtime / DTO / domain，若马上做本地接口验收，需要重启 API 并验 `/api/v1/health`。
