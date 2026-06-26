# 暖益工程组长控制台

更新日期：2026-06-26

## 1. 用途

本文档是暖益开发组长会话的固定总控入口，用来在长上下文、多会话、多分支并行时保持项目状态连续。

任何新的组长会话开始时，先读：

1. `AGENTS.md`
2. `README.md`
3. `docs/architecture/public-foundation.md`
4. `docs/checklists/public-foundation-adoption.md`
5. `docs/lead/engineering-dashboard.md`
6. `docs/tasks/enterprise-web/task-handoff.md`
7. `docs/tasks/admin-web/task-handoff.md`

## 2. 当前并行会话

| 工作流 | 会话标题 | 线程 ID | 主目录 | 当前状态 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 企业端 | 暖益｜企业端开发 | `019f01da-b2bd-7592-88a0-b17e49c5acf6` | `apps/enterprise-web` | 已创建 | 小程序 UI 未定，不触碰 `apps/mp`。 |
| 平台端 | 暖益｜平台端开发 | `019f01da-b4b3-7fd2-8eb4-3190e3f3510e` | `apps/admin-web` | 已创建 | 不触碰企业端目录。 |

## 3. 当前基线

| 项目 | 状态 |
| --- | --- |
| 远端仓库 | `git@github.com:53Alexlf/nuanyi.git` |
| 默认分支 | `main` |
| 初始化 PR | <https://github.com/53Alexlf/nuanyi/pull/1> |
| 初始化分支 | `codex/init-monorepo` |
| 数据库 | PostgreSQL 16，Docker 本地开发环境 |
| 缓存 | Redis 7，Docker 本地开发环境 |

## 4. 组长巡检节奏

每次巡检企业端和平台端会话时，按以下顺序检查：

1. 读取对应线程最近状态。
2. 查看对应工作树的 `git status --short --branch`。
3. 查看该端 `task-handoff.md` 的最新记录。
4. 检查是否触碰了非职责目录。
5. 检查是否新增公共状态、权限、DTO、日志或流程规则。
6. 如触发公共底座规则，确认是否更新 `packages/shared-kernel`、公共底座文档或任务交接说明。
7. 运行必要验证，至少包括该端相关的 `lint`、`typecheck`、`build`。
8. 更新本文档的状态表和风险表。

## 5. 风险与阻塞

| 风险 | 当前判断 | 处理方式 |
| --- | --- | --- |
| 小程序 UI 未定 | 已确认 | 暂不启动小程序端开发，只维护工程骨架。 |
| 企业端和平台端同时修改 shared-kernel | 中风险 | 修改共享契约前先在组长会话中登记，避免同名状态或 DTO 冲突。 |
| 两个端同时要求 API 变更 | 中风险 | API 变更优先抽成后端任务，不让任一前端会话私自扩展业务规则。 |
| 初始化 PR 未合并 | 中风险 | 两个端会话基于 `codex/init-monorepo` 起步；合并后需 rebase 或重建工作树。 |

## 6. 决策记录

| 日期 | 决策 | 原因 |
| --- | --- | --- |
| 2026-06-26 | 先启动企业端和平台端开发会话，暂缓小程序端 | 小程序 UI 尚未定稿。 |
| 2026-06-26 | 企业端和平台端分别独立会话推进 | 两端任务可并行，且目录边界清晰。 |
| 2026-06-26 | 组长会话维护 dashboard，端会话维护 handoff | 降低长上下文丢失风险。 |

## 7. 下一步

1. 企业端会话产出企业端任务拆解和首个开发切片。
2. 平台端会话产出平台端任务拆解和首个开发切片。
3. 组长会话审查两个切片是否触发公共底座。
4. 确认初始化 PR 合并策略。

