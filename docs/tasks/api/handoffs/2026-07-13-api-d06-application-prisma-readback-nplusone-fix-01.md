# API-D06-APPLICATION-PRISMA-READBACK-01 CR 修复

## 任务

修复小程序投递列表为每条投递重复执行一次全量 candidate interview Prisma read 的 N+1 查询。

## 改动

1. 列表读取当前页投递前，仅调用一次 `listCandidateInterviewsRead`，按 `applicationId` 建立最新面试映射后回填列表项。
2. 详情同样复用一次 candidate interview read 后回填，不改 DTO、路由或前端接口。
3. Prisma read contract 用两条投递断言 candidate interview read 调用次数为 1。

## 验证

1. 新增断言先按预期失败：两条投递触发 2 次 candidate interview read。
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api typecheck`、`pnpm --filter @nuanyi/api build` 通过。
4. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx ../../apps/mp/scripts/verify-miniapp-application-runtime-e2e.ts` 通过。
5. `git diff --check` 通过。

## 风险与边界

1. 列表仍按既有分页口径读取投递、一次读取当前用户全部候选面试；本轮只消除按投递重复读取，不改变 interview API 的分页或排序契约。
2. 临时 Nest E2E 在随机端口启动并关闭，无共享 API 服务需要重启。

## Git

分支：`feat/api-d06-application-prisma-readback`
工作树：本提交后 clean

STATUS: needs-review
FILES: miniapp application service、Prisma read contract、API task/handoff
TEST: Prisma contract、typecheck、build、PostgreSQL runtime E2E、diff check 均通过
NEXT: 交组长复审
RISK: 一次 candidate interview read 当前仍取全量，后续 interview 数据量增长时再独立收敛查询范围
