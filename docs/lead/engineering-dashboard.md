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
| 企业端 | 小蒋 | `019f01da-b2bd-7592-88a0-b17e49c5acf6` | `apps/enterprise-web` | 2026-06-30 已派 `EW-HANDOFF-REFRESH-2026-06-30`：刷新 handoff 并确认企业端可集成切片。 |
| 平台端 | 小毛 | `019f01da-b4b3-7fd2-8eb4-3190e3f3510e` | `apps/admin-web` | 2026-06-30 已派 `ADMIN-HANDOFF-REFRESH-2026-06-30`：刷新 handoff 并确认平台端可集成切片。 |
| API 侧 | 小习 | `019f0286-ada8-7592-aaca-054ecf4f0656` | `apps/api` | 2026-06-30 已派 `API-HANDOFF-REFRESH-2026-06-30`：刷新 handoff 并确认 API 可集成切片。 |
| 小程序端 | 小邓 | `019f0286-6058-78a2-be04-0bd68c196d1f` | `apps/mp` | 暂停催办；小程序源码验证通过但旧 worktree 未收口，等企业入驻闭环收干净后再处理。 |

## 3. 当前闭环状态

当前业务主线：企业入驻审核闭环。

链路：

```text
企业端提交入驻资料 -> 平台端审核企业入驻 -> 企业端查看审核结果
```

当前已知事实：

1. 企业入驻 API 仍是 dev/in-memory 联调形态，重启 API 会清空测试记录；尚未落 Prisma 持久化。
2. 前端不得绕过 adapter 直接请求旧 fixture 或页面内拼 API。
3. 企业入驻唯一性口径：`企业管理员手机号 + 统一社会信用代码 + 企业全称`。
4. 平台列表展示当前态；历史提交、驳回、通过进入日志。
5. 驳回态允许平台再次改判通过；已通过态不允许重复审核，除非企业重新提交生成新的当前态记录。
6. 所有前端业务时间展示统一 `YYYY-MM-DD HH:mm:ss`；API 可返回 ISO。
7. 日志接口和日志抽屉必须支持分页，默认 `page=1&pageSize=10`。
8. 用户已于 2026-06-29 通过页面复测确认：企业端提交成功页点击“确定”后未刷新最新审核状态的问题已修复。
9. 2026-06-29 20:12 老梁完成企业认证页布局集成：企业端认证详情页已向平台端审核详情页对齐，采用居中 `1120px` 内容区、字段块网格、统一证照材料卡片和移动端单列。

## 4. 当前派工

| 负责人 | 任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `EW-HANDOFF-REFRESH-2026-06-30` | 刷新企业端 handoff 到今天；确认旧 worktree 中企业端有效改动是否已被主集成吸收，列出可集成切片，不提交不推送。 |
| 小毛 | `ADMIN-HANDOFF-REFRESH-2026-06-30` | 刷新平台端 handoff 到今天；确认旧 worktree 中平台端有效改动是否已被主集成吸收，列出可集成切片，不提交不推送。 |
| 小习 | `API-HANDOFF-REFRESH-2026-06-30` | 刷新 API handoff 到今天；确认旧 worktree 中 API current guard 改动是否已被主集成吸收，列出可集成切片，不提交不推送。 |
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
| 企业端存在历史未提交改动 | 中 | 本次布局提交只暂存布局相关 hunks；`next.config.ts`、API adapter、字段常量等旧改动继续留在工作区，后续单独收口。 |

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
