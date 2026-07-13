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
| 当前状态 | E07 工作台/待办聚合、A06 操作日志查询、四端状态收口已合入本地 `main`；实时状态以 `git status --short --branch` 为准 |
| 最近合入 | API/平台/企业/小程序工作台/我的待办聚合；平台、企业 dashboard 已接真实 summary adapter |
| 最近验证 | API/admin-web/enterprise-web/mp typecheck + build；API workbench contract；`git diff --check` 全通过 |
| 已知 warning | 小程序 Sass legacy JS API warning，既有非阻断 |

最近主仓提交：

1. `931da851 feat: connect enterprise dashboard workbench summary`
2. `175f82d6 fix: map dashboard workbench summary dto`
3. `8e2c5a12 feat: connect admin dashboard workbench summary`
4. `96aa0221 feat: add miniapp me overview todo summary`
5. `1596ea68 feat: add workbench todo summaries`

## 3. 四端长期会话

| 端 | 负责人 | 线程 ID | 长期 cwd | 当前派工 |
| --- | --- | --- | --- | --- |
| API | 小习 | `019f593c-70a8-7e60-be34-1cee36d4d37c` | 以会话当前 worktree 为准 | `API-A07-STATION-MESSAGE-PRISMA-PERSISTENCE-01` |
| 企业端 | 小蒋 | `019f5a07-39a4-7a73-8786-3dacd5d6e51b` | 以会话当前 worktree 为准 | `ENTERPRISE-F04-COMPANY-FILE-READBACK-01` |
| 小程序 | 小邓 | `019f593c-d429-7501-832e-bb297947f2d4` | 以会话当前 worktree 为准 | `MP-F04-STATION-MESSAGE-DURABLE-READBACK-01` |
| 平台端 | 小毛 | `019f593c-b1bc-72b3-af4c-5c3b82395c9b` | 以会话当前 worktree 为准 | `ADMIN-E11-OPERATION-LOG-RUNTIME-SMOKE-01` |

## 4. 当前功能主线

当前主线切到 A07/F04，并并行完成 E11/F04：

1. A06 操作日志查询已合入本地 `main`，平台端进入真实 runtime smoke。
2. API 开始 A07 站内消息 Prisma 持久化，小程序随后接持久化读回。
3. 企业端收口 A04 文件底座下的企业 Logo / 营业执照读回和删除语义。
4. 下一轮不做 guard/typecheck/docs-only 小包；必须服务可演示主流程或生产化缺口。

## 5. 当前生产化缺口

1. 站内消息仍是 in-memory/dev repository，未做 Prisma 持久化。
2. 真实 OSS safe URL、真实 upload token/material session 仍未完成。
3. 真实外部 session、完整 RBAC permission source、完整 data scope、foundation audit-log production writer 仍未完成。
4. 不得把当前 MVP 演示闭环表述为生产闭环完成。

## 5.1 性能待办

性能 CR 任务见 `docs/lead/performance-backlog.md`：平台面试详情 `1 + N` 请求为 P0；Prisma 列表分页、职位查询、实体聚合、工作台汇总为 P1；站内信分页为 P2。

## 6. 组长恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 当前任务涉及的端：`docs/tasks/<端>/current-snapshot.md` + `docs/tasks/<端>/task-handoff.md`
5. 需要追历史时再读 `docs/lead/engineering-dashboard.md` 或具体 `handoffs/*.md`
