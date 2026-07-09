# 小程序端开发交接

更新日期：2026-07-09

维护说明：本文件只保留当前有效摘要、交接规则和最近任务索引。单包长正文统一写入 `docs/tasks/mp/handoffs/`，避免多人持续改同一大文件。

历史归档：

1. `docs/tasks/mp/archive-task-handoff-history-before-slim-2026-07-08.md`

上下文恢复顺序：

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/mp/current-snapshot.md`
4. 本文件
5. 需要追溯时再读历史归档或 `handoffs/`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小邓 |
| 线程 ID | `019f1ce4-f224-7732-8032-6c25adce874c` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/44ee/MVP` |
| 主目录 | `apps/mp` |
| 当前主线 | 我的投递最新状态与时间提示收口 |
| 当前任务 | 围绕“记录一眼看懂最新状态”做模块级收口 |
| 任务状态 | 已完成；本轮只收紧投递记录列表、详情时间和弱提示文案，不改 API 或状态机 |

## 交接写法

1. 每轮任务新增一个 `docs/tasks/mp/handoffs/YYYY-MM-DD-<task>.md`。
2. `current-snapshot.md` 只保留稳定恢复信息，不写“本轮待合并提交/临时验收状态”。
3. 本文件只更新摘要和最近索引，不回写旧任务长正文。
4. 旧长正文统一留在历史归档或独立 handoff 文件，默认不再回改。

## 最近任务索引

1. `2026-07-09-mp-application-record-copy-closeout.md`
2. `2026-07-08-mp-mine-readiness-feedback-closeout.md`
3. `archive-task-handoff-history-before-slim-2026-07-08.md`

## 本轮固定提醒

1. 完成前必须更新 `docs/tasks/mp/current-snapshot.md`。
2. 完成前必须新增当轮 `docs/tasks/mp/handoffs/<date>-<task>.md`。
3. 不要再把整包正文直接追加进本文件。
4. 改运行时代码、路由、样式、adapter 或构建配置时，再按协议判断是否需要重启服务。
