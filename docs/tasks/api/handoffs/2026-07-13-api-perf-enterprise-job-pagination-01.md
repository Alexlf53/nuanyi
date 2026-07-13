# 企业职位 Prisma 分页

企业职位 Prisma 读链改为 company/status `where`、`orderBy`、`skip/take` 与 `count`；controller、DTO、权限和数据范围未变。

验证：`job-posting-flow.test.ts`、typecheck、build、diff check 通过。

STATUS: needs-review
FILES: job Prisma repository/domain、enterprise job service、API handoff
TEST: job posting flow、typecheck、build、diff check 通过
NEXT: 平台职位审核分页另包处理
RISK: 当前仅覆盖企业职位查询
