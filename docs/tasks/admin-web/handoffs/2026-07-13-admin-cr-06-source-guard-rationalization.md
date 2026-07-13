# ADMIN-CR-06 Source Guard Rationalization

## 任务

收敛线索模块单个过大的 source guard，保留 API query、写后读回、错误/403 消费与跨端状态隔离边界。

## 改动

- 原 1008 行 `lead-pool.typecheck.ts` 缩减为聚合入口。
- 新增 `lead-pool-api-boundaries.typecheck.ts`：验证 API query、动作路径、写后详情读回、共享请求边界与安全错误/403 消费。
- 新增 `lead-pool-status-boundaries.typecheck.ts`：验证平台线索四状态冻结、投递/面试状态层隔离、SLA 展示边界与私密字段不泄漏。
- 自审后补回页面四类写操作 facade 调用断言，并让下游 MVP truth gate 读取新的状态 guard；完成态保留既有平台代录与查看动作。
- 删除重复的页面结构、用户文案和样式文本断言；未修改页面、adapter、API 或状态机。

## 验证

- `pnpm --filter @nuanyi/api exec tsx ../admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`：通过。
- `../api/node_modules/.bin/tsx src/features/platform-pages/shared/admin-mvp-flow-truth-gate.typecheck.ts`（在 `apps/admin-web` cwd）：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 非阻断：guard 使用工作区现有 `tsx` 执行，因为原线索模块的无扩展名 TypeScript imports 不适配 Node strip-types 解析；不影响平台运行时代码。
- 未运行需要本地 API/数据的 `lead-action-e2e`，本轮未改变 API 或写操作实现；保留该脚本作为真实运行时验收。

## Git

- 分支：`refactor/admin-cr-lead-source-guard-20260713`。
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-cr-lead-source-guard-20260713`。
- rebase 基线：`main@042fac0b`。
- guard 拆分提交：`a7bc9f6d refactor: split admin lead pool source guard`。
- 自审覆盖修复提交：`8723b048 fix: preserve admin lead guard coverage`。
- 文档提交：本次 handoff 修正提交，提交后工作树 clean。
