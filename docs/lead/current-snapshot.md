# 老梁当前上下文快照

更新日期：2026-07-14

用途：组长会话恢复时优先读本文件。这里只保留当前有效事实、线程 ID、当前主线和主要风险。更早的巡检流水与旧提交记录统一看 `docs/lead/engineering-dashboard.md` 的归档说明或 git log。

## 1. 当前主仓

| 项目 | 状态 |
| --- | --- |
| 主仓 | `/Users/hada6/Desktop/工作/暖益/MVP` |
| 目标分支 | `main` |
| 组长默认职责 | 巡检、CR、合并、派工、必要服务刷新 |
| 当前要求 | 不在主仓直接做功能开发；docs-only 变更也走独立 worktree |

## 2. 四端长期会话

| 端 | 负责人 | 线程 ID | 当前派工口径 |
| --- | --- | --- | --- |
| API | 小习 | `019f593c-70a8-7e60-be34-1cee36d4d37c` | `API-A05-RBAC-MULTI-ROLE-CONTRACT-01` |
| 企业端 | 小蒋 | `019f5a07-39a4-7a73-8786-3dacd5d6e51b` | `ENTERPRISE-A05-ACCOUNT-MULTI-ROLE-READBACK-01` 第一段确认 |
| 小程序 | 小邓 | `019f593c-d429-7501-832e-bb297947f2d4` | 当前未调整，按本端 `current-task.json` 为准 |
| 平台端 | 小毛 | `019f593c-b1bc-72b3-af4c-5c3b82395c9b` | `ADMIN-A05-ACCOUNT-MULTI-ROLE-READBACK-01` 第一段确认 |

## 3. 当前主线

1. RBAC 多角色底座是当前主线。
2. API 先收口 contract，再到 schema、账号 CRUD、角色绑定、角色生命周期、运行时解析和数据范围。
3. 平台端、企业端在 API 契约正式合入前，只允许做 stop line/readiness/第一段确认，不伪造成功路径。
4. 职位分页三项中，企业职位分页已收口；小程序公开职位分页和平台职位审核 keyword 契约仍在专项清单里继续跟。

## 4. 主要风险

1. 文档与真实派工容易漂移，组长派工后必须同步对应端 `current-task.json`。
2. 前端容易在 API 未正式合入时抢跑运行时页面，必须继续坚持两段派工。
3. RBAC 多角色当前还没进入真实 PostgreSQL E2E，不能对外表述为完整生产方案。

## 5. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 本轮涉及端的 `docs/tasks/<端>/current-snapshot.md` 与 `task-handoff.md`
5. 需要追历史时再看 `git log` 或 `docs/lead/engineering-dashboard.md` 的归档说明
