# 性能任务清单

更新日期：2026-07-13

来源：四端静态性能 CR。以下任务不改变现有 DTO、权限和业务语义；优先将分页、过滤和统计下推到 PostgreSQL，完成后补最小性能回归测试。

| 优先级 | 任务 ID | 负责人 | 目标 | 验收 |
| --- | --- | --- | --- | --- |
| P0 | `ADMIN-PERF-INTERVIEW-DETAIL-FANOUT-01` | 小毛 + 小习 | 消除平台面试列表的 `1 + N` 详情请求。 | 首屏列表只发一次列表请求；打开某条详情时才请求该详情，或列表 DTO 已完整包含当前列表展示字段。 |
| P1 | `API-PERF-APPLICATION-INTERVIEW-PAGINATION-01` | 小习 | 投递、企业面试、小程序面试 Prisma 查询改为数据库分页与计数。 | repository 接收查询分页参数；使用 `skip/take` 与 `count`，不再全量 `findMany` 后在领域层 `pageItems`。 |
| P1 | `API-PERF-JOB-QUERY-PAGINATION-01` | 小习 | 小程序公开职位、企业职位、平台职位审核查询改为数据库过滤和分页。 | 状态、企业、公开筛选与分页进入 Prisma `where/orderBy/skip/take`；保留现有列表 DTO 与分页响应。 |
| P1 | `API-PERF-ADMIN-ENTITY-AGGREGATION-01` | 小习 | 平台实体聚合不再固定读取 1000 条投递并在内存反复计数。 | 当前实体列表按查询分页；投递/职位数通过受限查询或聚合一次得到；无固定 `pageSize: 1000`。 |
| P1 | `API-PERF-WORKBENCH-SUMMARY-AGGREGATE-01` | 小习 | 平台、企业工作台统计由数据库汇总提供。 | dashboard 不读取全量投递、面试、职位再多次 `filter`；使用 `count/groupBy` 或等价聚合查询。 |
| P2 | `API-PERF-STATION-MESSAGE-PAGINATION-01` | 小习 + 小邓 | 站内信列表支持分页或 cursor。 | API 限制单次消息数并返回连续读取信息；小程序按页加载，未读数仍为独立计数。 |

## 依赖与顺序

1. 先完成 `ADMIN-PERF-INTERVIEW-DETAIL-FANOUT-01`，可独立缓解平台端请求扇出。
2. `API-PERF-APPLICATION-INTERVIEW-PAGINATION-01` 是企业端和小程序投递/面试列表的共同前置。
3. 职位分页、实体聚合、工作台汇总可并行；均需以最新 Prisma schema 与 shared-kernel DTO 为准。
4. 消息分页不阻塞 P0 主流程，排在 P2。

## 当前非任务

数据库关键索引已覆盖当前主要排序和范围字段。本轮不预设缓存、消息队列、读写分离或索引重建；若实施中 `EXPLAIN ANALYZE` 证明现有索引不足，再单独建性能迁移任务。
