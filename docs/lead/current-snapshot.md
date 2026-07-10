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
| 当前状态 | E06 四端已合入本地 `main`；实时状态以 `git status --short --branch` 为准 |
| 最近合入 | API/平台/企业/小程序平台客服代录状态写入与读回；平台端 CR 修复 `overrideStatus` 误渲染“标记完单” |
| 最近验证 | API/admin-web/enterprise-web/mp typecheck + build；API 目标合同；`git diff --check` 全通过 |
| 已知 warning | 小程序 Sass legacy JS API warning，既有非阻断 |

最近主仓提交：

1. `9804ecaf fix: split lead override status action rendering`
2. `b7d01c00 feat: tighten admin platform override status ui`
3. `77373a0a feat: show enterprise interview status source readback`
4. `f817be4b feat: read back platform application overrides in miniapp`
5. `31e942c3 feat: record platform override status followups`

## 3. 四端长期会话

| 端 | 负责人 | 线程 ID | 长期 cwd | 当前派工 |
| --- | --- | --- | --- | --- |
| API | 小习 | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` | `/Users/hada6/.codex/worktrees/8cb4/MVP` | `API-E07-WORKBENCH-TODO-SUMMARY-UOW-01` |
| 企业端 | 小蒋 | `019f1cf0-64f2-7372-bbf9-1fa55134a429` | `/Users/hada6/.codex/worktrees/dcf0/MVP` | `ENTERPRISE-E07-WORKBENCH-TODO-SUMMARY-UI-01` |
| 小程序 | 小邓 | `019f1ce4-f224-7732-8032-6c25adce874c` | `/Users/hada6/.codex/worktrees/44ee/MVP` | `MP-E07-ME-OVERVIEW-TODO-SUMMARY-01` |
| 平台端 | 小毛 | `019f1ce4-b308-79d0-93c1-93fc57844c6b` | `/Users/hada6/.codex/worktrees/d9da/MVP` | `ADMIN-E07-WORKBENCH-TODO-SUMMARY-UI-01` |

## 4. 当前功能主线

当前主线切到 E07 工作台/待办聚合：

1. E06 平台客服代录状态写入与三端读回已合入本地 `main`。
2. 下一步不做 guard/typecheck 小包，进入企业端、平台端、小程序首页/工作台聚合。
3. API 先提供或补齐 summary/overview 契约；前端只消费 adapter，不本地硬拼业务统计。
4. E07 只聚合现有主链数据，不新增复杂状态机、生产 data scope、收费/VIP 或复杂图表。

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
