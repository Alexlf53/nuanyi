# 平台职位审核 Prisma 分页

审核任务 Prisma 查询改为 status `where`、`orderBy`、`skip/take/count`，保留 DTO、controller、权限和审核状态机；contract 覆盖第二页和空页。

STATUS: needs-review
FILES: job Prisma repository/domain、admin job service
TEST: job posting flow Prisma pagination contract、typecheck、build、diff check 通过
NEXT: 可交组长 CR
RISK: 无
