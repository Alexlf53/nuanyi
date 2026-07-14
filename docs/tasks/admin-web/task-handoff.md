# 平台端开发交接

更新日期：2026-07-13

维护说明：本文件只保留当前有效摘要、交接规则和最近索引。单包正文统一写入 `docs/tasks/admin-web/handoffs/`。

历史归档：

1. `docs/tasks/admin-web/archive-task-handoff-history-before-slim-2026-07-08.md`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f593c-b1bc-72b3-af4c-5c3b82395c9b` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 主目录 | `apps/admin-web` |
| 当前主线 | 平台 session/token trust boundary与线索 source guard 收敛 |
| 最近完成 | `2026-07-13-admin-cr-06-source-guard-rationalization.md` |
| 当前派工 | `ADMIN-PERF-JOB-AUDIT-KEYWORD-CONTRACT-PREFLIGHT-01` |

## 交接写法

1. 每轮任务新增 `docs/tasks/admin-web/handoffs/YYYY-MM-DD-<task>.md`。
2. 本文件只更新摘要和最多 8 条最近索引，不回写旧任务正文。
3. `current-snapshot.md` 只保留稳定恢复信息，不写临时验证、待合并提交或长流水。
4. 改运行时代码、路由、样式、adapter 或构建配置时，按 handoff 协议判断是否需要重启/页面探活。

## 最近任务索引

1. `handoffs/2026-07-14-admin-perf-job-audit-keyword-contract-preflight-01.md`
2. `handoffs/2026-07-14-admin-a05-account-management-readback-01.md`
3. `handoffs/2026-07-13-admin-perf-job-audit-pagination-readback-01.md`
4. `handoffs/2026-07-14-admin-cr-05-config-runtime-truth.md`
5. `handoffs/2026-07-13-admin-rbac-base-integration-01.md`
6. `handoffs/2026-07-13-admin-cr-04-material-proxy-authorization.md`
7. `handoffs/2026-07-13-admin-cr-03-action-permission-fail-closed.md`
8. `handoffs/2026-07-13-admin-cr-06-source-guard-rationalization.md`

## 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/current-task.json`
5. 本文件
