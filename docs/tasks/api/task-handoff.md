# API 侧开发交接

更新日期：2026-07-10

维护说明：本文件只保留当前有效摘要、交接规则和最近索引。单包正文统一写入 `docs/tasks/api/handoffs/`。

历史归档：

1. `docs/tasks/api/archive-task-handoff-history-before-slim-2026-07-08.md`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 主目录 | `apps/api` |
| 当前主线 | 投递创建 UOW、企业处理投递状态、线索池、站内消息 |
| 最近完成 | `2026-07-10-api-d06-application-create-uow-mainline-01.md` |
| 当前派工 | `API-E06-PLATFORM-OVERRIDE-STATUS-UOW-01` |

## 交接写法

1. 每轮任务新增 `docs/tasks/api/handoffs/YYYY-MM-DD-<task>.md`。
2. 本文件只更新摘要和最多 8 条最近索引，不回写旧任务正文。
3. `current-snapshot.md` 只保留稳定恢复信息，不写临时验证、待合并提交或长流水。
4. 改 API runtime、DTO、mapper、controller、domain 或配置后，按 handoff 协议判断是否需要重启/health/目标接口检查。

## 最近任务索引

1. `handoffs/2026-07-10-api-e06-platform-override-status-uow-01.md`
1. `handoffs/2026-07-10-api-d09-interview-invite-response-uow-01.md`
1. `handoffs/2026-07-10-api-d08-enterprise-application-status-uow-01.md`
1. `handoffs/2026-07-10-api-d06-application-create-uow-mainline-01.md`
2. `handoffs/2026-07-10-b04-http-contract-closeout-01.md`
3. `handoffs/2026-07-10-b04-miniapp-application-precheck-auth-closeout.md`
4. `handoffs/2026-07-09-api-platform-override-application-status-mainline-01.md`
5. `handoffs/2026-07-09-api-mp-station-messages-mvp-01.md`
6. `handoffs/2026-07-09-api-c03-c04-expectation-address-mainline-01.md`
7. `handoffs/2026-07-09-api-a05-a06-c05-mainline-01.md`
8. `archive-task-handoff-history-before-slim-2026-07-08.md`

## 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. `docs/tasks/api/current-task.json`
5. 本文件
