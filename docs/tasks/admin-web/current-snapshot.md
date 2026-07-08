# 平台端当前上下文快照

更新日期：2026-07-08

用途：小毛/平台端会话恢复时优先读本文件。完整任务正文去 `handoffs/`，本文件只保留稳定恢复信息。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f3a66-8b0c-7082-9174-5d6bf90911d1` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 当前范围 | `apps/admin-web` 平台端长期工位 |
| 当前关注模块 | `/audit/*`、`/leads`、`/settings/logs`、`/settings/configs`、`/interviews` |
| 当前文档模式 | 单包正文写入 `docs/tasks/admin-web/handoffs/`；`task-handoff.md` 只保留摘要与索引 |
| 页面口径 | `/settings/logs`、`/settings/configs`、`/risk` 仍以展示壳或轻量收口为主，不代表生产能力 |

## 2. 硬规则

1. 只在平台端长期 cwd 内切新分支，不复用别的会话分支或 worktree。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/admin-web/task-handoff.md`，并新增当轮 `handoffs/*.md`。
5. 是否重启 3003、是否现场验收，按 handoff 协议逐包判断，不在这里记录临时状态。

## 3. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/task-handoff.md`
5. `docs/lead/web-admin-ui-quality-gate.md`
