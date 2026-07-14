# API-CR-07 Workbench Summary Aggregation

## 实现

- 平台工作台改用 lead/interview 状态聚合，职位审核和企业入驻统计使用受限 count/page 查询。
- 企业工作台改用企业范围 application/interview 状态聚合、当天面试 count、平台接管 count，并按企业状态分页统计职位。
- Prisma read repository 使用 `groupBy`/`count`；内存 domain fallback 保持原状态口径和范围校验。
- 未改 DTO、权限、数据范围或其他端页面。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/workbench-summary-aggregation.contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api typecheck` 通过。
- `pnpm --filter @nuanyi/api build` 通过。
- `git diff --check` 待提交前执行。
- 既有 `workbench-todo-summary-contract.test.ts` 在基线既有 miniapp summary 字段缺失处失败，未修改小程序范围。

## Git

- 分支：`feat/api-cr-07-workbench-summary-aggregation-20260714`
- 提交后工作树应为 clean。
- 本轮不进入 API-CR-08。
