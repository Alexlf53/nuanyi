# API 面试主链路 contract closeout

日期：2026-07-09

任务：面试模块主链路统一契约与接口闭环

本轮改动：

1. 复用现有 `applications/interviews/resume-lead` 和 shared-kernel 状态定义，不新造平行状态机。
2. 在既有 `admin-interview-contract` 上补主链缺口：
   - 企业取消面试后写入 `cancelled`
   - 平台列表/详情能按 `cancelled` 读到该记录
   - 平台不能对 `cancelled` 继续记录 `passed`
3. 当前主链已覆盖：
   - 企业从已投递/可推进申请发起面试
   - 小程序接受 -> `pending_interview`
   - 小程序拒绝 -> `rejected`
   - 企业记录通过/未通过
   - 企业取消 -> `cancelled`
   - 平台列表/详情/跟进/记录结果

验证：

1. `pnpm --filter @nuanyi/api exec tsx test/admin-interview-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

运行/服务：

1. 本轮只补 contract，不改 runtime；无需因本轮单独重启 API 3001。
