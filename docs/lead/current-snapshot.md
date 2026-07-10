# 老梁当前上下文快照

更新日期：2026-07-10

用途：组长会话恢复时优先读本文件。这里只保留当前有效事实、派工状态和下一步。历史流水看 `git log`、四端 `handoffs/` 或 `docs/lead/engineering-dashboard.md`。

## 1. 硬规则

1. 组长只做巡检、CR、合并、派工和必要服务刷新；不在主仓直接做新功能。
2. 禁止批量删除文件或目录，禁止 `rm -rf` / `git clean -fd` 等批量清理。
3. 新功能从最新 `main` 切独立分支；端会话完成前必须更新本端 handoff、commit、worktree clean。
4. 涉及共享状态、DTO、权限、日志、流程、字段字典，先检查公共底座：`docs/architecture/public-foundation.md`。
5. 合并节奏：优先合可演示功能切片；docs-only、guard-only、typecheck-only 不单独频繁合，除非直接支撑本轮 runtime。
6. 不做防御性过度编程。边界校验在 API、表单、路由参数、存储、SDK、auth、文件、网络等边界；内部信任类型。
7. 用户验收只看主集成服务；子 worktree 只交 commit、handoff、验证结果。

## 2. 当前主仓

| 项目 | 状态 |
| --- | --- |
| 主仓 | `/Users/hada6/Desktop/工作/暖益/MVP` |
| 分支 | `main` |
| 当前状态 | 上次合入后 clean；实时状态以 `git status --short --branch` 为准 |
| 最近合入 | D06 投递创建 UOW、平台线索 linkage、企业简历快照读回、小程序投递记录读回 |
| 最近验证 | API 目标合同/typecheck/build；admin-web typecheck/build；enterprise-web typecheck/build；mp typecheck/build；`git diff --check` 全通过 |
| 已知 warning | 小程序 Sass legacy JS API warning，既有非阻断 |

最近主仓提交：

1. `9cdd320b feat: read back mp application records after create`
2. `36130c66 feat: align enterprise application resume snapshot readback`
3. `df9e940d feat: preserve application lead readback linkage`
4. `9549e820 feat: close application create uow`

## 3. 四端长期会话

| 端 | 负责人 | 线程 ID | 长期 cwd | 当前派工 |
| --- | --- | --- | --- | --- |
| API | 小习 | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` | `/Users/hada6/.codex/worktrees/8cb4/MVP` | `API-D08-ENTERPRISE-APPLICATION-STATUS-UOW-01` |
| 企业端 | 小蒋 | `019f1cf0-64f2-7372-bbf9-1fa55134a429` | `/Users/hada6/.codex/worktrees/dcf0/MVP` | `ENTERPRISE-D08-APPLICATION-STATUS-ACTION-READBACK-01` |
| 小程序 | 小邓 | `019f1ce4-f224-7732-8032-6c25adce874c` | `/Users/hada6/.codex/worktrees/44ee/MVP` | `MP-E01-E02-APPLICATION-STATUS-MESSAGE-READBACK-01` |
| 平台端 | 小毛 | `019f1ce4-b308-79d0-93c1-93fc57844c6b` | `/Users/hada6/.codex/worktrees/d9da/MVP` | `ADMIN-E04-E05-LEAD-FOLLOWUP-SLA-CLOSEOUT-01` |

## 4. 当前功能主线

当前主线是投递后处理链路：

1. D06 已合：小程序投递成功后生成 application、resume snapshot、status history、application lead、站内消息，并支持三端读回。
2. 下一步 D08：企业处理投递状态，API 写状态历史、线索同步、站内消息；企业端动作成功后刷新；小程序读回最新状态和消息；平台继续推进跟进记录与 SLA。
3. E04/E05：平台线索池跟进记录、持续时间、SLA 标红、完单原因必填。

## 5. 当前生产化缺口

1. 站内消息仍是 in-memory/dev repository，未做 Prisma 持久化。
2. 真实 OSS safe URL、真实 upload token/material session 仍未完成。
3. 真实外部 session、完整 RBAC permission source、完整 data scope、foundation audit-log production writer 仍未完成。
4. 不得把当前 MVP 演示闭环表述为生产闭环完成。

## 6. 组长恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 当前任务涉及的端：`docs/tasks/<端>/current-snapshot.md` + `docs/tasks/<端>/task-handoff.md`
5. 需要追历史时再读 `docs/lead/engineering-dashboard.md` 或具体 `handoffs/*.md`
