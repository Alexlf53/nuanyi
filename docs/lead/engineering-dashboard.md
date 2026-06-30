# 暖益工程组长控制台

更新日期：2026-06-30

本文档只保留组长会话恢复上下文所需的当前有效信息。历史巡检流水不再放入默认上下文；需要追溯时看 git 历史或旧任务目录。

## 1. 最小阅读包

组长会话先读：

1. `AGENTS.md`
2. `docs/lead/engineering-dashboard.md`
3. `docs/lead/handoff-protocol.md`
4. 当前闭环文档：`docs/lead/company-onboarding-review-flow.md`
5. 四端 handoff 顶部摘要：`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/admin-web/task-handoff.md`、`docs/tasks/api/task-handoff.md`、`docs/tasks/mp/task-handoff.md`

按任务补读：

| 场景 | 补读 |
| --- | --- |
| 共享状态、权限、DTO、日志、流程 | `docs/architecture/public-foundation.md`、`docs/checklists/public-foundation-adoption.md`、`docs/prd/2026-06-26-业务对象字段字典.md` |
| 企业端 / 平台端页面 | 对应 PRD、`docs/prd/2026-06-26-三端页面字段清单.md`、`docs/lead/web-admin-ui-quality-gate.md` |
| API / Prisma / NestJS | 技术方案、任务拆解、`packages/shared-kernel/README.md` |
| 反复出现的问题 | `docs/lead/development-issue-playbook.md` |

## 2. 团队与线程

| 工作流 | 称呼 | 线程 ID | 主目录 | 当前重点 |
| --- | --- | --- | --- | --- |
| 组长 | 老梁 | 当前线程 | 全仓 | 总控、巡检、派工、集成。 |
| 企业端 | 小蒋 | `019f01da-b2bd-7592-88a0-b17e49c5acf6` | `apps/enterprise-web` | 2026-06-30 已派 `JOB-EW-ADAPTER-01`：职位管理 API adapter 与页面接入准备，小步提交。 |
| 平台端 | 小毛 | `019f01da-b4b3-7fd2-8eb4-3190e3f3510e` | `apps/admin-web` | 2026-06-30 已派 `JOB-ADMIN-AUDIT-01`：职位发布审核 adapter 与页面接入准备，小步提交。 |
| API 侧 | 小习 | `019f0286-ada8-7592-aaca-054ecf4f0656` | `apps/api` | 2026-06-30 已派 `JOB-API-FOUNDATION-01`：职位发布/审核共享契约与最小 API，先行小步提交。 |
| 小程序端 | 小邓 | `019f0286-6058-78a2-be04-0bd68c196d1f` | `apps/mp` | 暂停催办；小程序源码验证通过但旧 worktree 未收口，等企业入驻闭环收干净后再处理。 |

## 3. 当前闭环状态

当前业务主线：职位发布与职位审核闭环。

链路：

```text
企业端新增/编辑职位并提交审核 -> 平台端审核职位发布 -> 企业端上架审核通过职位 -> 小程序后续展示可投递职位
```

当前已知事实：

1. 原任务拆解已覆盖 `D01 职位管理与职位版本模型`、`D02 职位审核`，但粒度过粗，需要拆成 API/企业端/平台端小切片。
2. 职位流程命中公共底座：职位状态、审核类型、DTO、状态历史、操作日志、权限码、字典枚举必须先统一口径。
3. P0 职位状态机：草稿 -> 待平台审核 -> 审核通过/审核驳回；审核通过后可上架/下架；已上架编辑后 P0 默认进入待审核并从小程序下架，审核通过后重新上架。
4. 前端不得恢复页面本地职位 mock 作为真实流程；只能通过 adapter 接 API，mock 只能作为显式 dev fallback 并写入 handoff。
5. 所有前端业务时间展示统一 `YYYY-MM-DD HH:mm:ss`；API 可返回 ISO。
6. 日志/历史态从本轮开始纳入接口和 UI，不做后补按钮。
7. 小程序本轮暂不开发，只在后续验证“审核通过且已上架职位进入职位流”。

## 4. 当前派工

| 负责人 | 任务 | 验收点 |
| --- | --- | --- |
| 小习 | `JOB-API-FOUNDATION-01` | 先定义职位发布/审核共享契约、状态机、错误码、日志和最小 in-memory API；提交一个 API 小步 commit。 |
| 小蒋 | `JOB-EW-ADAPTER-01` | 基于 API 契约做企业端职位管理 adapter 与页面接入准备；不绕过 adapter，不做本地真实流程 mock；提交一个企业端小步 commit。 |
| 小毛 | `JOB-ADMIN-AUDIT-01` | 基于 API 契约做平台端职位发布审核 adapter 与页面接入准备；通过/驳回/日志走 API；提交一个平台端小步 commit。 |
| 小邓 | 暂停 | 小程序先不处理；不参与企业入驻审核闭环。 |

## 5. 硬门禁

### 5.1 公共底座

涉及以下任一项，必须先走公共底座判断：

1. 共享状态、枚举、权限码、按钮权限、菜单权限、数据范围。
2. DTO、查询参数、接口响应结构。
3. 审核、投递、面试、线索、风控、平台代录、消息、待办流程。
4. 操作日志、状态历史、文件材料、系统配置、字典枚举。

默认落点：

| 类型 | 落点 |
| --- | --- |
| 稳定状态、枚举、权限码、DTO 契约 | `packages/shared-kernel` |
| 后台基础设施 | `services/api/src/modules/foundation` 或当前 API 对应 foundation 模块 |
| 招聘领域规则 | API domain 模块 |
| 三端接口编排 | API apps/BFF 模块 |

### 5.2 Handoff

任何端声明完成前，必须先更新自己的 handoff。老梁不替端会话补写端内 handoff。

完成判断必须同时满足：

1. 代码改动和 handoff 一致。
2. handoff 写清验证命令、风险、未完成事项。
3. handoff 写清是否触碰 shared-kernel/API/其他端。
4. 必要验证通过；无法验证必须写原因。

### 5.3 测试地址

用户索要测试地址前，对应端必须：

1. 检查目标端口有服务监听。
2. 服务未启动则先启动。
3. 修改过路由、环境变量、API 代理、`next.config.ts` 后必须重启服务。
4. 检查页面 HTTP 状态不是 404/500。
5. 若依赖 API，确认 API 已启动或明确说明预期失败。

未完成上述检查，不允许只回复 URL。

## 6. 当前风险

| 风险 | 等级 | 处理方式 |
| --- | --- | --- |
| API 仍是内存仓储 | 高 | 当前可联调，但不能当生产语义；职位流程前必须先定 Prisma/持久化方案。 |
| session/RBAC 仍是临时 header | 高 | 企业管理员手机号、平台审核人、权限边界后续必须接真实 session store 和 RBAC。 |
| 日志能力刚接入，易变成按钮占位 | 高 | 日志入口必须接真实 API、分页、空态、错误态；否则不算完成。 |
| 状态机口径刚调整 | 高 | 驳回可改判通过、已通过不可重复审核，需要 API/平台/企业端一致。 |
| 时间格式分散 | 中 | 前端统一格式化，不直接展示 ISO。 |
| 文档上下文过长 | 中 | 不再新增碎片 MD；历史内容逐步压缩或归档。 |
| 子 worktree 基线不一致 | 中 | 集成只能按文件/切片移植，禁止整目录覆盖。 |
| 职位流程尚未落 Prisma | 高 | 今天先做最小 in-memory 纵向联调，handoff 必须记录 Prisma 事务、状态历史、日志和权限替换点。 |
| 企业端/平台端旧 worktree 基线不一致 | 高 | 新职位任务必须从干净主集成状态开始；旧 worktree 只读参考，禁止整分支/整目录合并。 |

## 6.1 Worktree 台账

2026-06-30 老梁巡检结论：

| 角色 | 路径 | 分支 | 当前处理 |
| --- | --- | --- | --- |
| 组长主集成 | `/Users/hada6/Desktop/工作/暖益/MVP` | `codex/web-admin-integration` | 已清理为干净工作区，最新提交 `04a4699`。 |
| API 小习 | `/Users/hada6/.codex/worktrees/413d/MVP` | `codex/api-company-onboarding-current-guard` | 保留，不整分支合并；后续只按 API 有效切片迁移。 |
| 企业端小蒋 | `/Users/hada6/.codex/worktrees/678b/MVP` | `codex/enterprise-company-onboarding-current-verify` | 保留，不整分支合并；后续只按企业端有效切片迁移。 |
| 平台端小毛 | `/Users/hada6/.codex/worktrees/6fd7/MVP` | `codex/admin-company-onboarding-current-verify` | 保留，不整分支合并；后续只按平台端有效切片迁移。 |
| 小程序小邓 | `/Users/hada6/.codex/worktrees/6ae6/MVP` | `codex/mp-p0-visual-baseline` | 2026-06-30 老梁复核：`pnpm lint`、`typecheck`、`build`、`build:mp-weixin` 通过；但仍有 26 条 dirty/untracked 入口，handoff 顶部状态与实际分支冲突，不能直接合并/提交。要求继续按小程序有效切片收口。 |
| 旧初始化 | `.worktrees/codex/init-monorepo` | `codex/init-monorepo` | 归档候选；未经用户确认不删除。 |

处理原则：

1. API/企业端/平台端子 worktree 的分支基线都旧于主集成分支，直接 merge 会产生跨端删除风险。
2. 子 worktree 只作为取证和切片来源，不允许整目录覆盖主 worktree。
3. 如需继续派工，优先从主集成分支新建干净任务分支；旧 worktree 等用户确认后再逐个归档。
4. 小程序 worktree 的 `apps/mp/node_modules`、`apps/mp/dist` 是 ignored 本地依赖/构建产物，不提交；如需清理必须遵守禁止批量删除规则，先由用户手动确认。

## 7. 下次职位流程准入

进入职位发布/审核/展示闭环前，必须先按 `docs/lead/development-issue-playbook.md` 的“企业入驻 API 联调复盘”和“下次职位流程开工准入”执行。

最低要求：

1. API 先行：状态机、唯一键、DTO、错误码、日志、分页、权限/session 先定。
2. 前端只接 adapter，不恢复页面 mock 或直接 fetch。
3. 日志和历史态从一开始纳入接口和 UI，不做后补按钮。
4. 测试数据清理方式提前说明。

## 8. 文档精简策略

1. `engineering-dashboard.md` 只保留当前有效状态，不再记录长巡检流水。
2. 四端 `task-handoff.md` 已完成第一轮瘦身：顶部保留当前摘要、任务、风险和完成门禁。
3. `docs/tasks/EW-B02`、`docs/tasks/ADMIN-PREP`、`docs/tasks/enterprise-web-prep` 是归档候选，需用户确认后逐个移动。
4. 不批量删除文件或目录；归档只能一次处理明确路径。
