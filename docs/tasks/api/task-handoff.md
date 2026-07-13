# API 侧开发交接

更新日期：2026-07-13

维护说明：本文件只保留当前有效摘要、交接规则和最近索引。单包正文统一写入 `docs/tasks/api/handoffs/`。

历史归档：

1. `docs/tasks/api/archive-task-handoff-history-before-slim-2026-07-08.md`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f593c-70a8-7e60-be34-1cee36d4d37c` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 主目录 | `apps/api` |
| 当前主线 | API CR 整改：认证、授权、持久化和性能边界 |
| 最近完成 | `2026-07-13-api-perf-enterprise-interview-method-pagination-01.md` |
| 当前派工 | `API-CR-01-AUTH-SOURCE-UNIFICATION`；只读取 `cr/API-CR-01-auth-source-unification.md` |

## 交接写法

1. 每轮任务新增 `docs/tasks/api/handoffs/YYYY-MM-DD-<task>.md`。
2. 本文件只更新摘要和最多 8 条最近索引，不回写旧任务正文。
3. `current-snapshot.md` 只保留稳定恢复信息，不写临时验证、待合并提交或长流水。
4. 改 API runtime、DTO、mapper、controller、domain 或配置后，按 handoff 协议判断是否需要重启/health/目标接口检查。
5. API CR 队列只按 `api-cr-task-list.md` 的当前项推进；未完成、未 CR/合并的任务不得提前读取后续任务正文。

## 最近任务索引

1. `handoffs/2026-07-13-api-perf-enterprise-interview-method-pagination-01.md`
2. `handoffs/2026-07-13-api-a06-operation-log-query-pagination-01.md`
3. `handoffs/2026-07-13-api-perf-admin-job-audit-pagination-01.md`
4. `handoffs/2026-07-13-api-b02-enterprise-auth-rolecode-seed-role-fix-01.md`
5. `handoffs/2026-07-13-api-b02-enterprise-auth-rolecode-01.md`
6. `handoffs/2026-07-13-api-d06-application-prisma-readback-latest-interview-fix-01.md`
7. `handoffs/2026-07-13-api-d06-application-prisma-readback-nplusone-fix-01.md`
8. `handoffs/2026-07-13-api-d06-application-prisma-readback-01.md`

## 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. `docs/tasks/api/current-task.json`
5. 本文件
