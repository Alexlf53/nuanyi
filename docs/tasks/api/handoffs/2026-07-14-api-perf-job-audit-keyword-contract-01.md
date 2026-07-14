# API-PERF-JOB-AUDIT-KEYWORD-CONTRACT-01

## 实现

- admin 职位审核列表 query/controller/application service 增加可选 `keyword`。
- 内存 domain 按职位标题/企业名称筛选；Prisma audit task 查询将 keyword 下推到 `where.OR`，与 orderBy/skip/take/count 同步。
- 未改变 DTO 输出、权限、数据范围或状态口径。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/admin-job-audit-keyword-pagination.contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api typecheck` 通过。
- `pnpm --filter @nuanyi/api build` 通过。
- `git diff --check` 待提交前执行。

## Git

- 分支：`feat/api-perf-job-audit-keyword-contract-20260714`
- 基线已 rebase 最新 main `f153005c`。
- 提交后工作树应为 clean。
