# API-PERF 企业面试方式分页

任务：`API-PERF-ENTERPRISE-INTERVIEW-METHOD-PAGINATION-01`。

改动：`method?: string` 已进入 shared-kernel `InterviewReadQueryDto`，企业端与 API 共用 `EnterpriseInterviewQueryDto`。企业面试列表将 method 归一化后写入 Prisma `where.interviewMethod`。企业 Prisma read repository 以同一 where 执行 `findMany(orderBy/skip/take)` 与 `count`，领域读链直接返回数据库页面及对应 total，避免当前页内存过滤造成 total 偏差。内存回退路径保持 method 后再分页。

验证：`pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts` 通过，覆盖 controller method 透传、pagination total、Prisma where/skip/take/count、第二页及空页；`pnpm --filter @nuanyi/shared-kernel build`、`pnpm --filter @nuanyi/api typecheck`、`pnpm --filter @nuanyi/api build`、`git diff --check` 通过。`pnpm --filter @nuanyi/shared-kernel typecheck` 仍因基线已有 `type-tests/resume-lead-contracts.typecheck.ts:267` 的 `mark_viewed` union 不匹配失败；本轮 method type test 已通过该字段检查。

服务：本轮 contract 为进程内 API/domain contract，无需保留或重启本地服务。

STATUS: needs-review
FILES: shared-kernel interview query contract、enterprise interview read filter/Prisma repository、Prisma contract、API handoff
TEST: target contract、shared build、API typecheck/build、diff check 通过；shared typecheck 有基线失败
NEXT: 提交后进入 CR
RISK: shared-kernel typecheck 受既有 mark_viewed union type-test 阻断，与本轮 method 字段无关
