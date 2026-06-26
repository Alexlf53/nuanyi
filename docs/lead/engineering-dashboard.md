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
6. `docs/lead/development-issue-playbook.md`
7. `docs/lead/web-admin-ui-quality-gate.md`
8. `docs/lead/web-admin-reference-research.md`
9. `docs/lead/code-comment-guidelines.md`
10. `docs/tasks/enterprise-web/task-handoff.md`
11. `docs/tasks/admin-web/task-handoff.md`
12. `docs/tasks/mp/task-handoff.md`
13. `docs/tasks/api/task-handoff.md`

## 1.1 按任务类型加载上下文

为了避免长上下文压缩后丢失规则，也避免一次性读太多无关材料，老梁和各端会话按任务类型补齐上下文：

| 任务类型 | 必读材料 |
| --- | --- |
| 老梁常驻总控、巡检、派工、集成 | `AGENTS.md`、本文档、`docs/architecture/public-foundation.md`、`docs/checklists/public-foundation-adoption.md`、四端 `task-handoff.md`、`docs/lead/development-issue-playbook.md`、`docs/lead/web-admin-ui-quality-gate.md`、`docs/lead/web-admin-reference-research.md`、`docs/lead/code-comment-guidelines.md` |
| 数据库 / API / Prisma schema / NestJS 模块 | `docs/prd/2026-06-26-业务对象字段字典.md`、`docs/tech/2026-06-25-暖益MVP技术方案.md`、`docs/tech/2026-06-26-暖益MVP任务拆解.md`、`packages/shared-kernel/README.md` |
| 企业端 / 平台端页面 | 对应端 PRD、`docs/prd/2026-06-26-三端页面字段清单.md`、`docs/lead/web-admin-ui-quality-gate.md`、`docs/lead/code-comment-guidelines.md` |
| 小程序 / 视觉任务 | `PRODUCT.md`、`DESIGN.md`、`.agents/skills/impeccable` |

执行原则：

1. 先读总控入口，再读任务专属材料。
2. 涉及共享状态、权限、DTO、字典、日志或流程时，必须回到公共底座和接入 checklist 判断。
3. 企业端、平台端、小程序端、API 侧只读超出职责目录的文档，不直接修改其他端代码。

## 2. 团队称呼约定

为了避免长上下文压缩后丢失协作称呼，后续组长和各端会话默认使用以下称呼：

| 角色/工作流 | 称呼 | 说明 |
| --- | --- | --- |
| 开发组长会话 | 老梁 | 负责总控、巡检、质量把关、跨端冲突协调和 PR 策略。 |
| 企业端会话 | 小蒋 | 负责 `apps/enterprise-web`，当前重点是 Ant Design 后台范式返工。 |
| 平台端会话 | 小毛 | 负责 `apps/admin-web`，当前重点是平台端 AntD 后台壳和后续 ADMIN 切片。 |
| 小程序端会话 | 小邓 | 负责 `apps/mp`，当前重点是 Figma 配色方案 3 的小程序 P0 页面视觉基线。 |
| API 侧会话 | 小习 | 负责 `apps/api`，当前重点是 NestJS/Prisma 基础模块、schema 基线和接口契约边界。 |

新会话恢复上下文时，先读本节，再读对应端 `task-handoff.md`。

## 3. 当前并行会话

| 工作流 | 称呼 | 会话标题 | 线程 ID | 主目录 | 当前状态 | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| 企业端 | 小蒋 | 小蒋｜企业端开发 | `019f01da-b2bd-7592-88a0-b17e49c5acf6` | `apps/enterprise-web` | 已集成到 `codex/web-admin-integration` | 企业端 P0 AntD 多路由后台壳、mock session 边界、权限测试和 handoff 已由老梁集成；截图未纳入提交，保留在小蒋 worktree。 |
| 平台端 | 小毛 | 暖益｜平台端开发 | `019f01da-b4b3-7fd2-8eb4-3190e3f3510e` | `apps/admin-web` | 已集成到 `codex/web-admin-integration` | 平台端 P0 route matrix、受控菜单展开、页面拆分、逐路由 handoff 已由老梁集成；shared-kernel 冲突已统一收口。 |
| 小程序端 | 小邓 | 小邓｜小程序 | `019f0286-6058-78a2-be04-0bd68c196d1f` | `apps/mp` | 已启动 | UI 已确认采用 Figma `配色方案 3 / 通用简约版`，首轮做 `MP-01 小程序 P0 页面视觉基线与字段矩阵`；不得触碰 shared-kernel/API/企业端/平台端。 |
| API 侧 | 小习 | 小习｜API | `019f0286-ada8-7592-aaca-054ecf4f0656` | `apps/api` | 已启动 | 首轮做 `API-01 NestJS/Prisma 基础模块与契约边界`；不得触碰三端 UI，shared-kernel 只读并记录缺口。 |

## 4. 当前基线

| 项目 | 状态 |
| --- | --- |
| 远端仓库 | `git@github.com:53Alexlf/nuanyi.git` |
| 默认分支 | `main` |
| 初始化 PR | <https://github.com/53Alexlf/nuanyi/pull/1> |
| 初始化分支 | `codex/init-monorepo` |
| 数据库 | PostgreSQL 16，Docker 本地开发环境 |
| 缓存 | Redis 7，Docker 本地开发环境 |
| 企业端 worktree | `/Users/hada6/.codex/worktrees/678b/MVP`，detached HEAD，未提交 |
| 平台端 worktree | `/Users/hada6/.codex/worktrees/6fd7/MVP`，detached HEAD，未提交 |
| 小程序端 worktree | `/Users/hada6/.codex/worktrees/6ae6/MVP`，未提交 |
| API 侧 worktree | `/Users/hada6/.codex/worktrees/413d/MVP`，未提交 |

## 5. 当前开发事实

| 范围 | 当前事实 | 验证状态 |
| --- | --- | --- |
| 企业端 EW-B02 | 已建立企业登录页、企业工作台壳、权限导航、HR/管理员 mock session；已补 `/dashboard`、`/company`、`/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` P0 页面矩阵。 | 已在 `codex/web-admin-integration` 复跑 `enterprise-web lint/typecheck/test-ts/build`、AntD CLI lint 通过。 |
| 平台端 ADMIN-01 | 已补平台端 P0 共享契约：审核、投递、线索、风控、平台角色权限、分页响应等；已恢复兼容导出避免打坏企业端基线。 | 组长已复跑 `shared-kernel typecheck/build`、`enterprise-web typecheck`、`admin-web lint/typecheck/build` 通过。 |
| 平台端 AntD 接入 | 已接入 `antd@6.4.5`、`@ant-design/nextjs-registry`、`@ant-design/icons`，并建立 `AntdProvider`；已补 `/dashboard`、`/audit`、`/leads`、`/risk`、`/settings/roles`、`/settings/logs`、`/settings/configs` P0 页面矩阵。 | 已在 `codex/web-admin-integration` 复跑 `admin-web lint/typecheck/build`、AntD CLI lint 通过。 |
| Web UI code review | 企业端、平台端均已按 `code-review-and-quality` 完成自查；相关 `lint/typecheck/build` 与 AntD CLI lint 均通过。 | 自查发现的阻断项转为整改队列：企业端先修默认管理员 mock session，再整理 jobs 目录、补测试和注释；平台端先补逐路由浏览器验收并澄清 shared-kernel dirty 归属，再统一 route meta/menu 和补注释。 |
| shared-kernel 集成 | 企业端和平台端分别在各自 worktree 修改的共享契约已由老梁统一合并到 `codex/web-admin-integration`。 | 已复跑 `shared-kernel typecheck/build` 通过，保留平台契约并补企业 session、企业权限和企业认证状态兼容入口。 |
| 小程序视觉基线 | 用户已确认 Figma `配色方案 3 / 通用简约版` 为小程序视觉方向；职位首页节点为 `12:2`，并已有职位详情、投递校验、记录、投递详情、消息面板、我的页延展。 | 小邓启动后必须按该方案实现，不得使用方案 1 深色、方案 2 暖色或其他未确认方案。 |
| API 基础模块 | API 侧尚未启动独立会话；首轮只做 NestJS/Prisma 骨架、schema 基线、健康检查和接口契约边界。 | 小习不得被前端临时需求牵着乱加接口，shared-kernel 本轮只读。 |

## 6. 组长巡检节奏

每次巡检企业端和平台端会话时，按以下顺序检查：

1. 读取对应线程最近状态。
2. 查看对应工作树的 `git status --short --branch`。
3. 查看该端 `task-handoff.md` 的最新记录。
4. 检查是否触碰了非职责目录。
5. 检查是否新增公共状态、权限、DTO、日志或流程规则。
6. 如触发公共底座规则，确认是否更新 `packages/shared-kernel`、公共底座文档或任务交接说明。
7. 运行必要验证，至少包括该端相关的 `lint`、`typecheck`、`build`。
8. 更新本文档的状态表和风险表。

遇到重复问题时，先查 `docs/lead/development-issue-playbook.md`，复用其中的解决方案提示词，再给对应端会话下发整改指令。

## 7. 风险与阻塞

| 风险 | 当前判断 | 处理方式 |
| --- | --- | --- |
| 小程序 UI 未定 | 已解除 | 用户已确认 Figma 配色方案 3。小邓可以启动 P0 页面视觉基线，但必须做截图验收。 |
| Figma 代码照搬风险 | 高风险 | Figma MCP 返回 React + Tailwind 仅作参考；小程序必须转成 uni-app + Vue 3 + TypeScript，不引入 Tailwind。 |
| API schema 一次性过大 | 高风险 | 小习先做核心字段基线和模块边界，待确认字段只记录，不做强规则。 |
| 企业端和平台端同时修改 shared-kernel | 已收口 | 已由老梁在 `10e383a feat: consolidate shared kernel contracts` 统一集成；后续仍不允许端会话自行覆盖 shared-kernel。 |
| 两个端同时要求 API 变更 | 中风险 | API 变更优先抽成后端任务，不让任一前端会话私自扩展业务规则。 |
| 初始化 PR 未合并 | 中风险 | 两个端会话基于 `codex/init-monorepo` 起步；合并后需 rebase 或重建工作树。 |
| Ant Design v6 兼容细节 | 中风险 | 两端均使用 `antd@6.4.5`。`Space` 使用 `orientation`，不要用 v5 的 `direction`；使用 AntD 复合组件时注意 App Router client/server 边界。 |
| 企业端 AntD 视觉不达标 | 已阶段性收口 | 已集成企业端 P0 多路由 AntD 后台骨架，后续真实业务前仍需人工视觉抽验。 |
| 核心业务页被空占位冒充交付 | 已阶段性收口 | 企业端和平台端均已补 P0 路由矩阵；后续新页面仍必须按具体路由验收，不能用 dashboard 或通用占位模板替代。 |
| 单页后台壳冒充多路由产品 | 已阶段性收口 | 企业端、平台端多路由骨架已集成；后续 PR 仍需浏览器抽验 1440/1920。 |
| 首屏底部大面积空白 | 高风险 | 平台端截图已发生。后续验收不只看顶部卡片，还要看 1440/900 与 1920/1080 首屏下半部分是否有有效业务模块。 |
| 不同菜单页面长度不一致 | 高风险 | 企业端截图已发生。两端 P0 路由必须统一页面最小高度和底部补足模块，切换菜单时主体高度策略要一致。 |
| Shell 与页面按钮重复 | 高风险 | 企业端截图已发生。Shell 顶栏只放全局动作，页面级主按钮只放页面页头；同名主按钮只能出现一次。 |
| 平台端页面大文件堆积 | 中高风险 | 小毛将多个 P0 页面、mock 数据和表格列堆进 `platform-pages.tsx`。已要求按路由拆分页面目录，仅保留共享 UI 小组件和统一导出。 |
| 菜单展开状态不受控 | 中风险 | 平台端 `Menu defaultOpenKeys` 不能可靠跟随当前路由。已要求改为受控 `openKeys` 并补 P0 路由矩阵测试。 |
| 占位模板残留 | 中风险 | 企业端未引用的 `EnterprisePlaceholderPage` 容易被后续误用为业务页交付模板。已要求删除或改名并明确禁止用于 P0 业务路由。 |
| 默认管理员 mock session | 高风险 | 小蒋 CR 发现无 cookie 时 `ProtectedEnterprisePage` 默认使用管理员 mock session。即使当前是前端 mock，也会污染后续鉴权集成；企业端下一步必须先修。 |
| route meta 与 menu 双来源 | 中风险 | 小毛 CR 发现平台端 `adminRouteMeta` 和 `menuItems` 仍是两套手写来源，测试只覆盖 route meta。下一步应让菜单从统一 route matrix 派生，并扩展测试覆盖 menu key/href。 |
| 中文短注释缺口 | 中风险 | 两端 CR 均发现关键业务逻辑缺中文短注释，尤其 mock session、权限边界、状态/风险展示、公共底座边界和防空白布局策略。 |
| 子会话代码和 handoff 不一致 | 高风险 | 小蒋 `/jobs` 代码已补，但 EW-B02 handoff 未记录该专项整改。已要求小蒋只做交接收尾；组长集成前必须复查 handoff 与实际 worktree 一致。 |
| 企业端与平台端发布节奏 | 已明确 | 两端代码可进同一 monorepo 主线，但部署和发版应按 `apps/enterprise-web`、`apps/admin-web` 独立进行。共享契约不兼容变更才需要联合协调。 |

## 8. 决策记录

| 日期 | 决策 | 原因 |
| --- | --- | --- |
| 2026-06-26 | 先启动企业端和平台端开发会话，暂缓小程序端 | 小程序 UI 尚未定稿。 |
| 2026-06-26 | 企业端和平台端分别独立会话推进 | 两端任务可并行，且目录边界清晰。 |
| 2026-06-26 | 组长会话维护 dashboard，端会话维护 handoff | 降低长上下文丢失风险。 |
| 2026-06-26 | 企业端和平台端后续分开 PR、分开部署 | monorepo 代码合并不等于一起发版，避免两端需求相互绑死。 |
| 2026-06-26 | 企业端和平台端 Web 必须使用 Ant Design | `agent.md` 和技术方案已明确 Next.js + React + TypeScript + Ant Design。 |
| 2026-06-26 | shared-kernel 由组长统一集成 | 两端均触碰共享契约，必须集中合并、消冲突、保兼容。 |
| 2026-06-26 | 固化团队称呼：老梁、小蒋、小毛、小邓、小习 | 用项目文档承接长上下文记忆，避免各会话忘记协作称呼和职责边界。 |
| 2026-06-26 | 企业端和平台端 Web UI 增加 P0 路由矩阵门禁 | 已连续出现单页后台壳、占位页、页面高度不一致和按钮重复；后续不能只用 dashboard 或静态验证代表 UI 完成。 |
| 2026-06-26 | Web 后台代码组织参考 Ant Design Pro、react-antd-admin、IDURAR、refine CRM | 成熟后台项目普遍拆分 route meta、layout、pages、mock、columns、API/CRUD 模块；平台端大文件模式不再允许继续扩。 |
| 2026-06-26 | 关键业务逻辑必须有中文短注释 | 注释解释业务规则、权限边界、状态流转、跨端影响、临时 mock 和审计约束，不翻译显而易见代码。 |
| 2026-06-26 | 小程序视觉采用 Figma 配色方案 3 | 用户已明确 UI 视觉确定为 `配色方案 3 / 通用简约版`，小邓按此启动 P0 页面视觉基线。 |
| 2026-06-26 | 启动 API 侧小习，但首轮只做基础模块和契约边界 | 避免前端无真实 API 时继续扩大 mock，同时防止 API 被临时页面需求带偏。 |

## 9. 下一步

1. 推送 `codex/web-admin-integration` 并开 PR，或按需要继续拆成 shared-kernel / enterprise-web / admin-web 多 PR。
2. 做一次人工浏览器抽验：企业端至少 `/dashboard`、`/jobs`、`/settings/accounts`；平台端至少 `/dashboard`、`/audit`、`/settings/configs`。
3. 巡检小邓、小习首轮启动结果，确认他们只在职责目录内工作，并把实际验证结果回填各自 handoff。
4. 后续真实登录/API 前，先设计 session、权限、菜单和审计接口边界，禁止前端继续扩散状态机。
