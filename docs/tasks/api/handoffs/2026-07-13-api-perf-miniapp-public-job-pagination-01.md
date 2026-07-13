# API-PERF-JOB-QUERY-PAGINATION-01 小程序公开职位切片

公开职位 Prisma 查询改为数据库 `where/orderBy/skip/take/count`，小程序 Prisma 运行时直接消费分页结果；DTO、controller、权限与 data scope 未变。

验证：`job-posting-flow.test.ts`、API typecheck、build、`git diff --check` 通过。

STATUS: needs-review
FILES: job Prisma repository/domain、miniapp job service、job contract、API handoff
TEST: job posting flow、typecheck、build、diff check 通过
NEXT: 企业职位与平台审核职位分页另包处理
RISK: 当前小切片仅覆盖小程序公开职位
