# API admin interview seam runtime smoke and error shape

日期：2026-07-09
分支：`feat/api-admin-interview-runtime-smoke-error-shape-20260709`

## 任务目标

确保平台端即将接入的 admin interview endpoint 在运行态可用、错误形态稳定、状态流转不越权。

## 实际改动

1. 复用既有 `apps/api/test/admin-interview-contract.test.ts`，补成 controller/runtime smoke：
   - 列表 -> 详情 -> 跟进 -> `mark-passed` / `mark-not-passed`
   - 覆盖 `pending_confirmation` 直接记录结果时报错
   - 覆盖跟进备注不改状态
2. 新增最小 admin interview error mapper：
   - `apps/api/src/modules/apps/admin/interviews/interview-error-response.ts`
   - `apps/api/src/modules/apps/admin/interviews/interview-error.mapper.ts`
3. 当前 admin interview 错误包络统一返回：
   - `success: false`
   - `error.code`
   - `error.message`
   - 不透出 stack/raw/domain

## 错误口径

1. 面试不存在：
   - `404`
   - `ADMIN_INTERVIEW_NOT_FOUND`
   - `面试不存在`
2. 跟进备注缺失：
   - `400`
   - `ADMIN_INTERVIEW_FOLLOW_NOTE_REQUIRED`
   - `请先填写跟进备注`
3. 非待面试状态记录结果：
   - `400`
   - `ADMIN_INTERVIEW_RESULT_STATUS_INVALID`
   - `仅待面试状态可记录结果`
4. 非法结果动作：
   - `400`
   - `ADMIN_INTERVIEW_RESULT_ACTION_INVALID`
   - `仅支持记录通过或未通过`

## 验证

- 已通过：
  - `pnpm --filter @nuanyi/api exec tsx test/admin-interview-contract.test.ts`
  - `pnpm --filter @nuanyi/api typecheck`
  - `pnpm --filter @nuanyi/api build`
  - `git diff --check`
  - `curl http://127.0.0.1:3001/api/v1/health` 返回 `200`

## 风险

1. 当前 smoke 仍是 controller/contract 层，不是 browser 侧真实平台页联调；平台接入时仍要按新错误 code 做 toast 文案映射。
2. 本轮没有扩权限模型；admin interview 仍复用 lead read/follow 权限口径。
