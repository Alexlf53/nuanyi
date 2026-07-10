# 企业端当前上下文快照

更新日期：2026-07-10

用途：小蒋/企业端会话恢复时优先读本文件。这里只保留稳定事实；历史任务看 `handoffs/`。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 当前范围 | `apps/enterprise-web` |
| 当前主线 | `/applications` 投递处理、`/interviews` 面试、`/jobs` 职位管理 |
| 当前派工 | `ENTERPRISE-D08-APPLICATION-STATUS-ACTION-READBACK-01` |
| 文档模式 | 单包正文写入 `docs/tasks/enterprise-web/handoffs/` |

## 2. 硬规则

1. 只在企业端长期 cwd 内切新分支，不写旧企业端 cwd。
2. 页面只调用 adapter/facade/action helper，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/enterprise-web/task-handoff.md` 并新增当轮 handoff。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，按 handoff 协议判断是否需要重启/探活。

## 3. 当前稳定口径

1. `/applications` 列表消费 `EnterpriseApplicationListItemDto.resumeSummary`，详情消费 `EnterpriseApplicationDetailDto.resumeSnapshot`。
2. API D06 已返回投递时简历快照；企业端不得用页面本地假字段拼接真实 API 数据。
3. `/applications` 详情动作区包含“标记已查看 / 标记合适 / 标记不合适 / 邀约面试 / 取消投递”；成功提示只能基于真实 API result 且 `actionExecuted: true`。
4. 企业端只展示企业可见简历匹配状态：`submitted`、`viewed`、`suitable_pending_invite`、`not_suitable`、`cancelled`、`interview_invited`。
5. 平台线索池状态 `待分配/待跟进/跟进中/已完单` 不进入企业端状态机或用户可见说明。
6. 邀约后的待确认、待面试、通过、未通过、异常属于面试展示口径，不混进 `applications.status`。
7. 真实 session/RBAC/data scope/audit-log 字段只能进入 adapter/facade/action helper/view model，不进页面散判断。
8. 不得展示 mock/fallback/seam/待接入/演示/准备态等用户可见工程词。

## 4. 当前生产化缺口

1. 真实 session、完整 RBAC/data scope、生产审计仍未完成。
2. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不代表生产 RBAC 完成。
3. `/applications`、`/interviews` 是 MVP 主流程切片，不代表完整生产闭环。

## 5. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. `docs/tasks/enterprise-web/task-handoff.md`
5. 当前任务相关源码和最新 handoff
