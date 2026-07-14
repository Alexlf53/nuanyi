# API-CR-07 工作台汇总聚合

## 目标

将平台和企业工作台的统计从“读取全量列表后在应用层 `filter`/`length` 计数”改为受限查询或数据库聚合，保留现有工作台 DTO、权限、数据范围和接口路径。

## 范围

- `apps/api/src/modules/apps/admin/workbench`
- `apps/api/src/modules/apps/enterprise/workbench`
- 工作台统计所依赖的 domain/repository 查询接口
- API 工作台 contract 与本任务 handoff

不修改平台端、企业端、小程序页面，不进入站内信分页、真实 OSS 或生产认证。

## 验收标准

1. 平台工作台的线索、面试、审核统计不再通过读取全量明细后在应用层反复 `filter`/`length` 完成。
2. 企业工作台的投递、面试、职位统计按企业范围使用 `count`、`groupBy` 或等价的受限查询；不能跨公司读取数据。
3. 统计结果与当前 DTO 字段和状态口径一致，空数据、未授权和结构化 401/403 行为不变。
4. Prisma 路径和内存开发 fallback 的结果一致；不得引入固定 `pageSize: 1000` 或隐藏的全量读取。
5. 补充目标 contract，覆盖平台/企业范围、主要状态计数和空数据场景。

## 最小验证

- `pnpm --filter @nuanyi/api exec tsx test/workbench-todo-summary-contract.test.ts`
- 任务新增的工作台聚合 contract
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

## 收尾

完成前必须更新 `docs/tasks/api/task-handoff.md` 和新增本轮 `handoffs/*.md`，提交后保持 worktree clean；组长 CR/合并后才进入 API-CR-08。
