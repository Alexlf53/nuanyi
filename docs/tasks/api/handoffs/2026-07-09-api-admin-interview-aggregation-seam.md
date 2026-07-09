# API admin interview aggregation seam

日期：2026-07-09
分支：`feat/api-admin-interview-aggregation-seam-20260709`

## 任务目标

给平台端 `/interviews` 提供最小真实 read/write seam：列表、详情、跟进备注、记录通过/未通过；复用既有 resume lead/interview domain，不新造状态机。

## 实际改动

1. shared-kernel
   - 新增 admin interview 最小 DTO / query / request：
     - `AdminInterviewQueryDto`
     - `AdminInterviewListItemDto`
     - `AdminInterviewDetailDto`
     - `FollowAdminInterviewRequestDto`
     - `AdminInterviewResultRequestDto`
2. domain
   - 在 `ResumeLeadInterviewDomainService` / `ResumeLeadDomainService` 增加 admin 面试聚合 facade：
     - `listAdminInterviews`
     - `getAdminInterview`
     - `followAdminInterview`
     - `transitionAdminInterview`
   - 平台跟进备注只追加 `followRecords`，不改状态
   - 平台记录结果只允许 `pending_interview -> passed/not_passed`
3. admin BFF
   - 新增：
     - `GET /api/v1/admin/interviews`
     - `GET /api/v1/admin/interviews/:interviewId`
     - `POST /api/v1/admin/interviews/:interviewId/follow-records`
     - `POST /api/v1/admin/interviews/:interviewId/mark-passed`
     - `POST /api/v1/admin/interviews/:interviewId/mark-not-passed`
   - 权限先复用现有 lead follow/read 口径，不扩新 RBAC registry
4. 合同测试
   - 新增 `apps/api/test/admin-interview-contract.test.ts`

## DTO / 接口口径

1. 列表返回：
   - 企业、职位、求职者、时间/方式/地点、状态、最近备注
2. 详情返回：
   - 列表字段
   - `statusHistory`
   - `followRecords`
   - `resumeSnapshot`
3. 跟进备注：
   - 只记一条 followup，不改面试状态
4. 结果记录：
   - 仅允许待面试记录 `passed/not_passed`
   - 非法状态返回友好中文：
     - `仅待面试状态可记录结果`
     - `仅支持记录通过或未通过`

## 验证

- 已通过：
  - `pnpm --filter @nuanyi/api exec tsx test/admin-interview-contract.test.ts`
  - `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
  - `pnpm --filter @nuanyi/api typecheck`
  - `pnpm --filter @nuanyi/api build`
  - `git diff --check`
  - `curl http://127.0.0.1:3001/api/v1/health` 返回 `200`
- 额外说明：
  - 本轮未强推全量 `pnpm --filter @nuanyi/api test`，目标合同集合已覆盖新增 admin seam 与既有 resume lead 总合同。

## 风险

1. 当前 admin interview 跟进记录先挂在 interview in-memory/domain seam；如果后续要持久化到 Prisma，需要在 `interview_follow_records` 一类表或现有面试历史落点补 write repo。
2. 当前权限复用 lead follow/read 键，只是先让平台主链可用；后续若平台 interview 操作独立出菜单/按钮权限，再补专用 route key。
