# 平台端开发交接

更新日期：2026-07-14

维护说明：本文件只保留当前有效摘要、交接规则和最近索引。单包正文统一写入 `docs/tasks/admin-web/handoffs/`。

历史归档：

1. `docs/tasks/admin-web/archive-task-handoff-history-before-slim-2026-07-08.md`

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f593c-b1bc-72b3-af4c-5c3b82395c9b` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 主目录 | `apps/admin-web` |
| 当前主线 | 平台账号页已接真实列表、新增与启停最小闭环；平台角色页已接角色生命周期真实 API 写动作 |
| 最近完成 | `ADMIN-A05-ACCOUNT-LIFECYCLE-RUNTIME-01` |
| 当前派工 | 平台账号页后续等待账号角色绑定 API，平台角色页已完成 lifecycle runtime |

## 交接写法

1. 每轮任务新增 `docs/tasks/admin-web/handoffs/YYYY-MM-DD-<task>.md`。
2. 本文件只更新摘要和最多 8 条最近索引，不回写旧任务正文。
3. `current-snapshot.md` 只保留稳定恢复信息，不写临时验证、待合并提交或长流水。
4. 改运行时代码、路由、样式、adapter 或构建配置时，按 handoff 协议判断是否需要重启/页面探活。

## 最近任务索引

1. `ADMIN-A05-ACCOUNT-LIFECYCLE-RUNTIME-01`：账号页新增账号、启停账号、失败态提示已接真实 API；列表读回后刷新，未扩到角色绑定/解绑。
2. `handoffs/2026-07-14-admin-a05-custom-role-lifecycle-runtime-01.md`
3. `handoffs/2026-07-14-admin-a05-account-page-minimal-prep.md`
4. `handoffs/2026-07-14-admin-a05-account-multi-role-readback-01.md`
5. `handoffs/2026-07-14-admin-a05-custom-role-lifecycle-readiness-02.md`
6. `handoffs/2026-07-14-admin-a05-custom-role-readiness-01.md`
7. `handoffs/2026-07-14-admin-perf-job-audit-keyword-contract-preflight-01.md`
8. `handoffs/2026-07-14-admin-a05-account-management-readback-01.md`

## 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/current-task.json`
5. 本文件
