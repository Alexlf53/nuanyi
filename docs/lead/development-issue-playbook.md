# 开发问题处理手册

更新日期：2026-06-30

用途：记录跨会话开发中反复出现的问题、快速判断和派工模板。本文只沉淀可复用规则，不写巡检流水；当前状态看 `docs/lead/engineering-dashboard.md`。

## 1. 常见问题索引

| 问题 | 快速判断 | 处理原则 | 验收点 |
| --- | --- | --- | --- |
| Ant Design 用了但不像后台 | 只有卡片/按钮，缺页头、面包屑、筛选、表格、操作区。 | 参考官方后台范式重组，不扩业务，不改共享契约。 | `lint/typecheck/build` 通过，截图像标准后台，console 无 warning/error。 |
| 未查 AntD 官方 Demo/API | 凭记忆拼组件，CLI usage/lint 未跑。 | 先查 Demo/API/Token/Semantic，再跑 AntD CLI。 | `npx -y @ant-design/cli lint ./apps/<app>/src --format json` 无问题。 |
| 侧边导航不像官方 Menu | 浅色手写侧栏、选中态/缩进不像 AntD。 | 用 `Sider theme="dark"` + `Menu theme="dark" mode="inline"`。 | 侧栏接近官方 dark inline Menu。 |
| 后台页面大面积空白 | `max-width` 窄容器、首屏下半截空。 | 后台不是营销页，内容区 `width: 100%`，补任务相关模块。 | 1440/1920 首屏无无意义空白。 |
| 业务页拿占位模板冒充交付 | 只有标题卡、暂无数据、小卡片。 | 核心路由必须有筛选、统计、表格/列表、操作列。 | 验收打开具体业务路由，不用 dashboard 代替。 |
| 单页后台壳冒充多路由 | 菜单很多，但实际只有首页或空占位。 | 建 P0 route matrix，每个核心路由有可验收骨架。 | 菜单项能打开对应路由，页面信息密度足够。 |
| 页面高度和按钮职责混乱 | 切菜单高度跳动，Shell 和页面按钮重复。 | Shell 放全局动作，页面页头放页面动作；统一最小高度。 | 无重复主按钮，切菜单主体高度稳定。 |
| 集成漏合配套样式/资源 | 页面结构在，但视觉退回旧版；子 worktree 有 CSS/asset，主集成没有。 | 合并 UI 任务时必须按组件、样式、adapter、静态资源、handoff 成套比对，不能只 cherry-pick TSX/业务文件。 | 主集成与子 worktree 关键样式类一致；页面刷新后视觉不回退。 |
| 登录页像默认 demo | 只有居中小表单，缺品牌区。 | 桌面左右分栏，表单靠右，左侧放端名称/价值/轻插画。 | 桌面和窄屏都不溢出，登录逻辑不回退。 |
| AntD v6 deprecated | 出现 `Space direction`、`Alert message` 等警告。 | `direction` 改 `orientation`，`Alert message` 改 `title`。 | AntD CLI lint 和浏览器控制台无相关警告。 |
| App Router 运行时报 undefined | `Layout.Sider`、`Card.Meta` 构建过但浏览器崩。 | AntD 复合组件放 client component，server page 只组合数据。 | 浏览器无 overlay/hydration 错误。 |
| 前端硬编码共享状态/权限 | 页面内写审核/投递/权限状态机和文案。 | 触发公共底座，先查 `packages/shared-kernel` 和 adoption checklist。 | 无端内状态机硬编码，类型测试通过。 |
| 跨端字段控件/格式不一致 | 同字段一端 `Select`，另一端 `Input`。 | 按字段字典统一字段名、类型、控件、取值来源和校验。 | 企业端/平台端同字段控件和枚举一致。 |
| 跨端字段语义断层 | API 改了 DTO，但某端仍提交旧字段；或用 `0/0`、`0-100000`、空字符串表达业务状态。 | 先补 shared-kernel/API 契约，再派各端 adapter 接入；API 必须兼容旧 payload 或返回结构化 4xx，不能 500。 | 新旧 payload 测试通过；各端 handoff 写清字段、兼容、展示和错误处理。 |
| 多端同时改 shared-kernel | 多个 worktree 都有 shared-kernel diff。 | 暂停端内扩散，由组长开独立集成切片。 | shared-kernel、相关端 typecheck/build 通过。 |
| 子会话缺主控上下文 | worktree 没有 dashboard 或 handoff。 | handoff 记录缺口，不臆测；必要时由组长同步关键约束。 | handoff 与主仓库状态一致。 |
| 完成前没更新 handoff | 代码和验证完成，但未写交接。 | 未更新 handoff 不算完成。 | 最终回复包含标准 `Handoff 已更新` 摘要。 |
| 只跑静态验证 | build 过了，但未打开页面。 | UI 任务必须浏览器验收目标路由、关键路径和 console。 | handoff 写明路由、账号、viewport、结论。 |
| detached HEAD 未说明 | 子 worktree 显示 `HEAD (no branch)`。 | handoff 明确记录，不自行误报为已提交。 | `git status --short --branch` 摘要清楚。 |
| 发版边界混淆 | 以为 monorepo 合并等于两端一起发。 | 企业端、平台端可独立部署；共享契约不兼容才联合协调。 | PR/部署说明区分应用范围。 |
| 测试地址不可用 | 用户拿到 URL 但服务没起或 API 不通。 | 给地址前检查端口、HTTP 状态、API 依赖和代理。 | 未确认可用前不只回复 URL。 |

## 2. 跨端闭环准入

适用于企业入驻、职位发布审核、小程序展示等流程。新闭环开工前先满足：

1. API 先行：状态机、唯一键、DTO、错误码、分页、日志、权限/session 先定。
2. 字段先行：字段名、类型、控件、取值来源、长度、必填和错误文案先进字段字典。
3. 语义先行：跨端字段不能用特殊数值、空值或特殊字符串表达业务状态；必须用显式字段或枚举。
4. 当前态和历史态分离：列表展示当前态，历史提交、通过、驳回、上架、下架进入日志。
5. 操作者可信：企业账号、平台审核人、权限和数据范围来自 session/RBAC，不能由 body 覆盖。
6. 前端只走 adapter：不直接 fetch 页面接口，不恢复旧 mock，不在页面内补状态机。
7. 操作后重新拉取：提交、通过、驳回、切 tab、筛选变化后重新拉列表/详情。
8. 日志不做占位：只要 UI 有日志入口，就必须有真实接口、分页、空态和错误态。
9. 时间统一：API 可返回 ISO，用户界面统一 `YYYY-MM-DD HH:mm:ss`。
10. 验收数据可清理：说明清空/重置方式；若为内存仓储，说明重启 API 即清空。
11. handoff 区分真实能力、占位能力、等待 API 和不可验收项。

## 3. 派工模板

### 组长整改指令

```text
当前问题不是功能缺失，而是【问题】。请只在【端/目录】范围内整改，不新增业务功能，不触碰无关端，不绕过公共底座。

要求：
1. 先读 `AGENTS.md`、`docs/lead/handoff-protocol.md` 和本端 `task-handoff.md`。
2. 改动范围限制为：【文件/目录】。
3. 涉及状态、权限、DTO、日志或流程，先走公共底座。
4. 完成后运行：【验证命令】。
5. 前端 UI 必须浏览器验收目标路由和 console。
6. 更新本端 handoff，写清改动、验证、风险、未完成。
```

### API 先行任务

```text
先不要让前端接旧 mock。请先完成本流程 API 契约：
1. shared-kernel DTO / 状态 / 错误码。
2. 当前态列表接口，带分页、排序、筛选。
3. 详情接口。
4. 操作接口，写清 session、权限、操作者来源。
5. 日志接口，带分页。
6. 字段校验和结构化错误。
7. 覆盖测试：提交、通过、驳回、重新提交、重复操作、日志分页。
8. 字段语义变更必须覆盖新旧 payload：旧 payload 要么兼容，要么返回结构化 4xx，禁止 500。
完成前更新 API handoff，明确真实能力和内存/dev fixture 边界。
```

### 前端接入任务

```text
只能通过 adapter 接 API，不允许页面直接 fetch，也不允许恢复本地业务 mock。
接入前确认：
1. API 服务已启动，目标接口返回 200。
2. adapter 统一处理响应、错误体、分页和时间格式。
3. 页面状态只消费 shared-kernel/API 状态，不新增本地状态机。
4. 操作成功后重新拉取列表/详情。
5. 日志入口必须接真实日志接口；没有接口就不要标成已完成能力。
6. 跨端字段语义以 shared-kernel/API 为准，禁止用特殊数值或特殊字符串在前端自行推断业务状态。
完成前更新本端 handoff，并给出已检查可用的测试地址。
```

## 4. 文档瘦身规则

1. `engineering-dashboard.md` 只放当前状态、当前风险和当前派工。
2. 四端 `task-handoff.md` 只放当前任务摘要、验证、风险和完成门禁。
3. 本文件只放复用问题和模板，不写长周报。
4. PRD、技术方案、DESIGN、字段字典、公共底座设计不随意压缩。
5. 旧任务目录只作为归档候选；移动或删除必须用户确认，且一次只处理明确路径。
