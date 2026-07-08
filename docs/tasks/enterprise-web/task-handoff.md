# 企业端开发交接

更新日期：2026-07-08

维护说明：本文件只保留当前有效摘要、交接规则和最近任务索引。历史长流水已归档，避免多人反复改同一段导致 merge 冲突。

历史归档：

1. `docs/tasks/enterprise-web/archive/task-handoff-history-before-slim-2026-07-08.md`

上下文恢复顺序：

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. 本文件
5. 需要追溯时再读 `docs/tasks/enterprise-web/archive/task-handoff-history-before-slim-2026-07-08.md`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 主目录 | `apps/enterprise-web` |
| 当前主线 | company feedback closeout |
| 当前任务 | `/company` 提交/待审核/失败弱提示文案一致性收口 |
| 任务状态 | 已完成；围绕同一条企业认证资料链路做 3 处相关小改动 |
| 上一任务 | `/interviews` 动作后反馈文案一致性收口已完成并归档 |

## 交接写法

1. 新任务完成后，不再把完整正文直接堆进本文件。
2. 每轮只做两件事：
   - 只在 `docs/tasks/enterprise-web/current-snapshot.md` 保留稳定恢复事实，不写“本轮待集成提交 / 当前任务细节 / 临时验收状态”这类高频变化项。
   - 新增一个独立任务文件到 `docs/tasks/enterprise-web/handoffs/`。
3. 本文件只在顶部插入最新一条索引，不回写历史正文。
4. 如果只是文档/验证小修，也照样新增独立任务文件，不再改旧任务正文。

## 最近任务索引

1. `2026-07-08-enterprise-company-feedback-closeout.md`
2. `2026-07-08-enterprise-interviews-feedback-closeout.md`
3. `2026-07-08-enterprise-applications-feedback-closeout.md`
4. `2026-07-08-jobs-publish-feedback-ux-closeout.md`
5. `2026-07-08-verify-cwd-runner-slim-01.md`
6. `2026-07-08-jobs-publish-guard-ponytail-slim-06.md`
7. `2026-07-08-jobs-publish-guard-ponytail-slim-05.md`
8. `2026-07-08-jobs-publish-demo-flow-closeout-02.md`

## 本轮固定提醒

1. 完成前必须更新 `docs/tasks/enterprise-web/current-snapshot.md`。
2. 完成前必须新增当轮 `docs/tasks/enterprise-web/handoffs/<date>-<task>.md`。
3. 不要再编辑历史归档文件，除非组长明确要求补历史。
4. 改运行时代码、路由、样式、adapter、构建配置或代理配置时，再按协议判断是否需要重启服务；不要把现存 200 探活包装成“已重启”。
