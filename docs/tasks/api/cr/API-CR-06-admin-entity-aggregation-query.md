# API-CR-06 Admin Entity Aggregation Query

## 目标

平台实体列表的职位数、投递数等聚合不再固定读取 1000 条明细并在内存反复计数，改为受限查询或数据库聚合，同时保持现有分页 DTO。

## 只改范围

- `apps/api/src/modules/apps/admin/entities`
- `apps/api/src/modules/domain`
- `apps/api/test`
- `docs/tasks/api`

## 验收

1. 实体列表继续按 page/pageSize 查询，聚合统计不出现固定 `pageSize: 1000` 或全量明细读取。
2. 聚合结果与现有 DTO 字段兼容，筛选、分页、详情读取行为不变。
3. 有权限的管理员可读，未授权请求保持结构化 401/403；不改三端 DTO 或页面。
4. 增加目标性能/查询 contract，完成 typecheck、build、diff check、handoff、commit、clean。

## 约束

先确认 worktree 和目标文件，再只实现 3-5 个文件；不要提前进入 CR-07 或修改其他端。
