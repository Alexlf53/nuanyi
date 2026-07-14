# API-PERF-JOB-QUERY-PAGINATION-01 Enterprise Slice

## 实现

- 验证并固化企业职位查询现有 Prisma 分页链路：company/status where、稳定 orderBy、skip/take 和 count。
- 保留内存 fallback、现有 DTO、权限、data scope 与状态语义；本轮未修改小程序或平台职位查询。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/enterprise-job-pagination-contract.test.ts` 待执行。
- `pnpm --filter @nuanyi/api typecheck` 待执行。
- `pnpm --filter @nuanyi/api build` 待执行。
- `git diff --check` 待执行。

## Git

- 分支：`feat/api-perf-job-query-pagination-enterprise-20260714`
- 基线：main `6a68b5ae`。
- 提交后工作树应为 clean。
