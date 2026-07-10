# B04 投递前置实名/残疾人认证 precheck 演示闭环

- 日期：2026-07-10
- 范围：`packages/shared-kernel`、`apps/api`
- 目标：给 miniapp application `precheck/create` 补齐实名与残疾人认证前置阻断，保持结构化 4xx。

## 本轮改动

1. `MiniappApplicationPrecheckBlockReason` 新增 `realname_required`、`disability_certification_required`。
2. `ResumeLeadApplicationDomainService.precheckMiniappApplication` 新增两条主链判定：
   - 简历基本信息无姓名时阻断 `realname_required`
   - 残疾人认证状态不是 `approved` 时阻断 `disability_certification_required`
3. `create` 继续走 domain error code seam，新增两条错误码与中文错误映射：
   - `MINIAPP_APPLICATION_REALNAME_REQUIRED` -> `请先完成实名认证后再投递`
   - `MINIAPP_APPLICATION_DISABILITY_CERTIFICATION_REQUIRED` -> `请先完成残疾人认证后再投递`
4. dev repository 补两类最小样本用户：
   - `user-realname-required`
   - `user-disability-required`
5. 合同测试补齐 precheck/create 两条新增阻断与 HTTP error shape。

## 接口行为

1. `POST /api/v1/miniapp/applications/precheck`
   - 继续返回 201 + `success/canApply/blockReasons`
   - 新增可能阻断：`realname_required`、`disability_certification_required`
2. `POST /api/v1/miniapp/applications`
   - 实名缺失返回 400：`MINIAPP_APPLICATION_REALNAME_REQUIRED`
   - 残疾人认证未通过返回 400：`MINIAPP_APPLICATION_DISABILITY_CERTIFICATION_REQUIRED`

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

## 风险

1. 当前“实名”仍以简历 `basicInfo.name` 作为 MVP 判定，不是独立实名服务。
2. 当前“残疾人认证通过”仍以简历/当前简历读链中的 `disabilityAuthStatus=approved` 作为准入口径，后续若接独立认证真源，需要把 precheck 判定切到统一认证读模型。
