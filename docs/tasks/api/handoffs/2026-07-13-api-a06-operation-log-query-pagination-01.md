# API-A06 操作日志查询分页

任务：`API-A06-OPERATION-LOG-QUERY-PAGINATION-01`。

改动：平台操作日志接口接收 `keyword/module/result/page/pageSize`，Prisma writer 使用同一 `where` 执行 `findMany(orderBy/skip/take)` 与 `count`；服务端直接消费降序页面，未重复 reverse。内存 writer 与 production adapter 同样按 keyword/module/result 筛选，并以 `operatedAt DESC`、同时间后写优先的稳定顺序分页，与 Prisma `operatedAt DESC, id DESC` 对齐。`page/pageSize` 仅接受有限正整数，非法值分别回退为 `1/20`，pageSize 上限为 `100`，避免 NaN 进入 Prisma skip/take。响应保留只读与 `OperationLogRead` 口径，并返回 pagination。

验证：`pnpm --filter @nuanyi/api exec tsx test/operation-log-query-contract.test.ts` 通过，覆盖 HTTP 筛选、非法 page/pageSize、内存 writer 与 production adapter 的乱序时间、同时间及第二页排序；`DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/audit-log-prisma-writer-contract.test.ts` 通过，覆盖 Prisma writer double 的 where/orderBy/skip/take/count、跨 writer 实例读回、第二页、空页及重启后 HTTP 读回；typecheck、build、diff check 通过。

服务：contract 自行启动并关闭临时 API 实例；未保留本地服务，无需额外重启。

STATUS: needs-review
FILES: audit-log writer/Prisma writer、admin operation-log service、两类 contract、API handoff
TEST: operation-log contracts、typecheck、build、diff check 通过
NEXT: 提交后进入 CR
RISK: 无
