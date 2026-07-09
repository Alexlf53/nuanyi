# API 投递-面试主链路验收 smoke 首轮

日期：2026-07-09

任务：API 投递-面试主链路验收 smoke 首轮

本轮改动：

1. 复用既有 `apps/api/test/resume-lead-miniapp-application-contract.test.ts`，补一段最短主链路 smoke，不新建第二套脚本。
2. 新增串链验证：
   - 小程序投递成功
   - 企业 application list 能看到该投递
   - 平台 application lead list 能看到该线索
   - 企业将投递推进到 suitable 并发起面试
   - 小程序 accept 后企业 interview detail 读到 `pending_interview`
   - 企业 `mark-passed` 后小程序 interview detail 和 application detail 一致读到 `passed`
3. 本轮未改 runtime，只补主链路运行态合同。

验证：

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

运行/服务：

1. 本轮仅改测试与 handoff，不需要重启 API 3001。

风险与后续：

1. 当前 smoke 锁的是 MVP 主流程 happy path + 主状态一致性；拒绝、未通过、异常态细节仍继续由既有 interview contract 覆盖。
2. 人才搜索 / candidates 已按新指令停止，不纳入本轮。
