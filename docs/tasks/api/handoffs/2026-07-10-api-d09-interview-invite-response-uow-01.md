# API-D09-INTERVIEW-INVITE-RESPONSE-UOW-01

日期：2026-07-10
负责人：小习
范围：`apps/api`、`packages/shared-kernel`

## 任务

打通面试邀请主流程：企业可从已投递或已通过初筛的 application 发起面试邀请；邀约生成 interview、状态历史和站内消息；小程序接受/拒绝后，企业、平台、小程序可读回最新面试状态和时间线。

## 改动

1. 调整 `EnterpriseApplicationActionCode.invite_interview` 可用状态：
   - `submitted`：允许直接发起面试邀约。
   - `suitable_pending_invite`：继续允许发起面试邀约。
   - `not_suitable`、`cancelled`、`interview_invited` 等终态/非邀约态继续拒绝。
2. 更新禁用文案为安全中文：`仅已投递或已通过初筛可邀约面试`。
3. 补强 `resume-lead-interview-contract`：
   - 覆盖 submitted 直接邀约生成 `pending_confirmation` interview。
   - 覆盖邀约站内消息。
   - 覆盖小程序接受后 `pending_interview`，企业/平台/小程序读回状态历史来源为 candidate。
   - 覆盖小程序拒绝后企业/小程序读回 rejected。
   - 覆盖不合适状态不能发起邀约。

## 验证

已跑：

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/admin-interview-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
4. `pnpm --filter @nuanyi/api exec tsx test/miniapp-station-messages-contract.test.ts`
5. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
6. `pnpm --filter @nuanyi/api typecheck`
7. `pnpm --filter @nuanyi/api build`
8. `pnpm --filter @nuanyi/shared-kernel build`
9. `git diff --check`

备注：`pnpm --filter @nuanyi/api exec tsx test/*interview*.test.ts` 在当前 zsh 调用下因 glob 基于仓库根目录展开失败，已改为枚举实际 interview 测试文件逐个执行。

## 风险和后续

1. 本轮不新增状态、不做推送通知、不做复杂排期、收费或人才搜索。
2. 站内消息仍沿用现有 dev/in-memory repository；生产持久化后续独立任务处理。
3. 本轮改 shared-kernel action 矩阵，前端接入时可直接在 submitted application 上展示邀约入口。
4. 本轮改 API runtime/shared contract；若马上接口验收，需要重启 API 并验 `/api/v1/health`。
