# API-E06-PLATFORM-OVERRIDE-STATUS-UOW-01

日期：2026-07-10
负责人：小习
范围：`apps/api`

## 任务

平台客服代录投递/面试状态主链路：平台写入状态、原因和跟进记录后，小程序与企业端可读回最新状态历史。

## 改动

1. 平台投递线索 `override-status`：
   - 将 `contactTarget` 传入 domain。
   - application 状态代录、面试邀约代录、面试结果代录后统一追加 lead follow record。
   - follow record 使用 `contactResult=platform_override`，记录平台操作人、原因和联系对象。
   - lead 同步 `applicationStatus`、`leadStatus=following`、`latestRemark`、`updatedAt`。
2. 平台面试状态代录：
   - `mark-passed`、`mark-not-passed`、`set-status` 必须填写备注/代录原因。
   - 缺原因返回结构化中文错误：`ADMIN_INTERVIEW_OVERRIDE_REASON_REQUIRED` / `请先填写代录原因`。
3. 合同覆盖：
   - 平台代录 application 状态后，小程序 application detail、企业 application detail 可读回 `sourceType=platform` 和备注。
   - 平台代录 interview rejected/pending_interview/expired 后，平台/企业/小程序 interview 读回状态历史。
   - 平台 application override 写 lead follow record。

## 验证

已跑：

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-admin-leads-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/admin-interview-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
4. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
5. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
6. `pnpm --filter @nuanyi/api typecheck`
7. `pnpm --filter @nuanyi/api build`
8. `git diff --check`

## 风险和后续

1. 本轮不做复杂工单、批量代录、收费、外呼系统或生产 data scope。
2. 当前 follow record 仍走既有 in-memory / Prisma write seam；未新增数据库迁移。
3. 本轮改 API runtime/domain/controller service；若马上接口验收，需要重启 API 并验 `/api/v1/health`。
