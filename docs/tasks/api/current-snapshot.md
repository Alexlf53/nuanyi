# API 当前上下文快照

更新日期：2026-07-08

用途：小习/API 会话恢复时优先读本文件。完整任务正文去 `handoffs/`，本文件只保留稳定恢复信息。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 当前范围 | `apps/api` API 长期工位 |
| 当前关注模块 | `miniapp public jobs`、`miniapp applications`、`admin audit queries`、foundation auth/session/RBAC seam |
| 当前文档模式 | 单包正文写入 `docs/tasks/api/handoffs/`；`task-handoff.md` 只保留摘要与索引 |

## 2. 硬规则

1. 只在 API 长期 cwd 内切新分支，不复用别的会话分支或 worktree。
2. 涉及共享状态、DTO、权限、日志、流程、字段字典，先走公共底座。
3. 完成前必须更新 `docs/tasks/api/task-handoff.md`，并新增当轮 `handoffs/*.md`。
4. 改 API 运行时代码、DTO、mapper、controller、domain、环境变量或配置后，集成或验收前按协议重启并做 health/目标接口检查。
5. 不在这里记录某一包的临时运行验证结果。

## 3. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. `docs/tasks/api/task-handoff.md`
