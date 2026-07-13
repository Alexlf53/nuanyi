# API-CR-06 Admin Entity Aggregation Query

## 实现

- 企业与职位实体列表不再读取固定 `pageSize: 1000` lead 明细后逐项计数。
- Resume lead Prisma read repository 增加按 `companyId`、`jobId` 的单次 `groupBy` 聚合，应用 service 使用计数 map 组装现有 DTO。
- 保留现有筛选、分页、详情字段和路由权限；controller 仅改为异步等待真实聚合查询。

## 验证

- `pnpm exec tsx apps/api/test/admin-entity-aggregation-contract.test.ts` 通过。
- `pnpm exec tsx apps/api/test/admin-entity-aggregation-query.contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api typecheck` 通过。
- `pnpm --filter @nuanyi/api build` 通过。
- `git diff --check` 通过。

## Git

- 分支：`feat/api-cr-06-admin-entity-aggregation-query-20260713`
- 提交后工作树应为 clean。
- 本轮不进入 CR-07，不修改三端 DTO 或页面。
