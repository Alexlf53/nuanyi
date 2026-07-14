# API-PERF-JOB-QUERY-PAGINATION-MINIAPP-01

## 实现

- 对齐主线已存在的小程序公开职位 Prisma 分页链路，不扩到企业职位、平台审核或其他分页域。
- 补齐 miniapp 公开职位分页 contract，固定 `where / orderBy / skip / take / count` 查询口径。
- 保持现有 DTO、公开状态可见性、keyword/city/experience/education 筛选和内存 fallback 语义不变。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-public-job-pagination-contract.test.ts`：通过
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`：通过
- `pnpm --filter @nuanyi/api typecheck`：通过
- `pnpm --filter @nuanyi/api build`：通过
- `git diff --check`：通过

## Git

- 分支：`feat/api-perf-job-query-pagination-miniapp-01-20260714`
- 基线：main `b02c578a`
- 提交：`b6e13c81 test: close miniapp public job pagination contract`
- 当前工作树：clean
