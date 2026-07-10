# 平台端开发交接

更新日期：2026-07-09

维护说明：本文件只保留当前有效摘要、交接规则和最近任务索引。单包长正文统一写入 `docs/tasks/admin-web/handoffs/`，避免多人持续改同一大文件。

历史归档：

1. `docs/tasks/admin-web/archive-task-handoff-history-before-slim-2026-07-08.md`

上下文恢复顺序：

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. 本文件
5. 需要追溯时再读历史归档或 `handoffs/`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f1ce4-b308-79d0-93c1-93fc57844c6b` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 主目录 | `apps/admin-web` |
| 文档模式 | 单包正文写入 `docs/tasks/admin-web/handoffs/`，本文件只保留摘要与索引 |
| 最近完成包 | `2026-07-10-admin-e03-lead-created-readback-01.md` |

## 交接写法

1. 每轮任务新增一个 `docs/tasks/admin-web/handoffs/YYYY-MM-DD-<task>.md`。
2. `task-handoff.md` 只保留摘要和最近索引，不回写每包长正文。
3. `current-snapshot.md` 只保留稳定恢复信息，不写高频变化项。
4. 旧长正文统一留在历史归档或独立 handoff 文件，默认不再回改。

## 最近任务索引

1. `2026-07-10-admin-e03-lead-created-readback-01.md`
2. `2026-07-10-admin-real-api-smoke-closeout-01.md`
3. `2026-07-10-admin-leads-e03-e06-closeout-01.md`
4. `2026-07-09-admin-login-reset-modal-01.md`
5. `2026-07-09-admin-override-application-status-mainline-01.md`
6. `2026-07-09-admin-material-safe-access-closeout-01.md`
7. `2026-07-09-admin-auth-rbac-adapter-prefit-01.md`
8. `2026-07-09-admin-rbac-mainflow-closeout-01.md`
9. `2026-07-09-admin-lead-interview-set-status-01.md`
10. `2026-07-09-admin-lead-interview-actions-closeout-01.md`
11. `2026-07-09-admin-lead-interview-records-mainflow-01.md`
12. `2026-07-09-admin-candidates-api-ready-empty-state-01.md`
13. `2026-07-09-admin-candidates-filter-detail-01.md`
14. `2026-07-09-admin-candidates-page-shell-01.md`
15. `2026-07-09-admin-interviews-real-admin-api-01.md`
16. `2026-07-09-admin-interviews-admin-api-adapter-prefit-01.md`
17. `2026-07-09-admin-interviews-real-api-stopline-01.md`
18. `2026-07-09-admin-interviews-detail-followup-mainflow-01.md`
19. `2026-07-09-admin-interviews-5-tab-closeout-01.md`
20. `2026-07-09-admin-official-leads-real-api-01.md`
21. `2026-07-09-admin-interviews-mainflow-01.md`
22. `2026-07-09-admin-official-leads-mainflow-01.md`
23. `2026-07-09-admin-disability-audit-mainflow-01.md`
24. `2026-07-09-admin-company-onboarding-mainflow-01.md`
25. `2026-07-09-admin-company-onboarding-scan-pass-02.md`
26. `2026-07-09-admin-company-onboarding-scan-pass-01.md`
27. `2026-07-09-admin-risk-scan-pass-01.md`
28. `2026-07-09-admin-configs-scan-pass-01.md`
29. `2026-07-09-admin-interviews-scan-pass-01.md`
30. `2026-07-08-admin-logs-query-scan-pass-01.md`
31. `archive-task-handoff-history-before-slim-2026-07-08.md`

## 本轮固定提醒

1. 完成前必须更新 `docs/tasks/admin-web/current-snapshot.md`。
2. 完成前必须新增当轮 `docs/tasks/admin-web/handoffs/<date>-<task>.md`。
3. 不要再把整包正文直接追加进本文件。
4. 改运行时代码、路由、样式、adapter 或构建配置时，再按协议判断是否需要重启服务。

## 最近说明

1. 本文件仅保留索引，后续每包正文请写入 `handoffs/`。
2. 新任务开始前，先补对应 handoff 文件，再最小更新索引。
