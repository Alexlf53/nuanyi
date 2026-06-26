# 开发问题处理手册

更新日期：2026-06-26

## 用途

本文档记录本轮多会话开发中已出现的问题、快速判断方式和可复用提示词。后续组长或端开发会话遇到相同问题时，先查本文档，再执行整改。

## 问题清单

| 问题 | 快速判断 | 解决方案提示词 | 验收点 |
| --- | --- | --- | --- |
| Ant Design 只接入组件但不像 AntD 后台 | 页面用了 `Layout/Menu/Card/Button`，但视觉仍像自定义白板；缺少面包屑、页头、操作区、统计卡片、列表/表格信息密度。 | “当前不是没用 AntD，而是没有按 Ant Design 后台范式组织界面。请只在本端 UI 范围内返工：用 `Layout/Sider/Header/Content/Menu/Breadcrumb/Card/Statistic/List/Table/Tag/Avatar/Dropdown` 重组页面，减少自定义 CSS，不扩业务，不改共享契约。完成后必须浏览器截图验收。” | `lint/typecheck/build` 通过；截图一眼像标准 AntD 管理后台；浏览器 warning/error 为空。 |
| 没按 AntD 官方 Agent 流程查 Demo/API | 开发者凭记忆拼组件，没有先查 AntD 官方 MCP/For Agents/CLI；组件能用但范式不对。 | “请先按 Ant Design 官方 Agent 工作流处理：查组件 Demo/API/Token/Semantic，再写代码；至少跑 `npx -y @ant-design/cli usage ./apps/<app>/src --format json` 和 `npx -y @ant-design/cli lint ./apps/<app>/src --format json`。发现 deprecated 或 usage warning 必须修。” | CLI lint 无 warning；实现明显贴近官方 Demo，而不是自定义拼装。 |
| 后台侧边导航不像官方 Menu | 侧栏是浅色自定义白板，菜单选中态、hover、背景、缩进不像 AntD 官方 Menu；用户要求深色 inline 样式。 | “请参考 Ant Design 官方 Menu 的 dark inline sider 示例：`Sider theme=\"dark\"` + `Menu theme=\"dark\" mode=\"inline\"`，导航背景、选中态、文字层级贴近官方 Demo。不要继续自定义浅色侧栏。” | 截图中侧栏接近官方深色 inline Menu；导航不是手写白板样式。 |
| 工作台宽屏大面积无意义空白 | 1920 宽屏右侧或底部大片空白，核心内容被 `max-width` 窄容器居中。 | “后台应用不是营销页，去掉窄 `max-width` 居中策略。内容区应 `width: 100%`，用 `Row/Col`、`Table/List/Card` 按业务信息铺开；右侧可放待办/提醒，底部可放列表/表格，不能空着。” | 1440/1920 截图无明显无意义空白；首屏信息密度符合后台工作台。 |
| 核心业务页面拿占位模板冒充交付 | 职位管理、审核中心、线索池等核心页面只有标题卡 + “暂无数据”小卡，首屏大面积空白，没有筛选、表格、状态、操作区。 | “这是核心业务页面，不是普通路由占位。请只整改该路由：用 AntD `Page/Header/Breadcrumb/Card/Form/Input/Select/Statistic/Table/List/Timeline/Button/Tag/Badge` 做标准后台列表页骨架，填充展示型 mock 数据；不接 API，不新增共享状态，不碰无关端。验收必须打开该具体路由，而不是只看 dashboard。” | 目标路由 1440/1920 截图像后台列表页；有筛选区、数据概览、表格/列表、操作列和提醒区；不再出现标题卡 + 空卡 + 大空白。 |
| 单页后台壳冒充多路由产品 | 侧边栏有“审核中心/线索池/风控/系统设置”等菜单，但实际只有一个首页；或很多菜单路由仍是占位模板。 | “不要只做一个 dashboard 壳。请建立本端 P0 菜单对应的路由矩阵，每个一级核心路由至少有标准后台列表页骨架：页头、筛选、统计/状态、表格/列表、操作列、右侧或底部提醒区。只用展示型 mock，不接 API，不新增共享状态。验收必须逐个打开菜单对应路由。” | 菜单项能打开对应路由；核心路由不再只显示 dashboard/空占位；每个路由 1440/1920 首屏无大面积无意义空白。 |
| 首屏底部大面积空白 | 页面上半部分有几张卡片和表格，首屏下半截空着；1920 高屏尤其明显。 | “后台首屏需要任务密度。请补充第二层内容：待办队列、最近操作、审核/发布时间线、异常提醒、快捷入口、说明检查清单等。不要为了填空加装饰，必须是业务任务相关内容。” | 1440/900 与 1920/1080 首屏下半部分仍有有效业务模块；不出现大块空白背景。 |
| 不同菜单页面长度不一致 | 同一个后台壳下，某些菜单页面内容到半屏就结束，另一些页面接近满屏；切换菜单时页面底部高度跳动明显。 | “请统一后台页面纵向节奏：内容容器至少覆盖 `calc(100vh - header - padding)`；每个 P0 路由都要有页头、统计/筛选、主表格和底部补足模块。不要让某个菜单只有一屏上半截内容。” | 切换 P0 菜单时主体区域高度稳定；1440/900 和 1920/1080 下各页面底部对齐策略一致。 |
| 全局按钮和页面按钮重复 | Shell 顶栏已有“发布职位/查看审核队列”等主按钮，页面页头又出现同名主按钮。 | “请明确全局壳和页面操作区职责：Shell 只放跨页面通用操作；页面页头放当前页面主操作。同名主按钮只能出现一次。若页面已经有业务主按钮，Shell 里应移除或改成不重复的全局入口。” | 截图中不再出现两个同名主按钮；操作优先级清楚，页面级动作只在页面页头出现。 |
| AntD v6 `Space direction` 警告 | Dev overlay 或控制台提示 `Space direction` deprecated。 | “项目使用 `antd@6.x`，请把所有 `Space direction=\"vertical\"` 改为 `Space orientation=\"vertical\"`，并用 `rg 'direction=\"vertical\"'` 确认本端无残留。” | 无 AntD v6 warning；相关页面可正常渲染。 |
| AntD v6 `Alert message` deprecated | `@ant-design/cli lint` 提示 `Alert message is deprecated`。 | “AntD v6 中 `Alert message` deprecated，请改为 `Alert title`。改完后复跑 `npx -y @ant-design/cli lint ./apps/<app>/src --format json`。” | CLI lint 不再报告 deprecated。 |
| AntD 复合组件在 Next App Router 运行时报 undefined | `Layout.Sider`、`Card.Meta` 等构建通过但浏览器运行时报 undefined 或 hydration/overlay。 | “使用 AntD 复合组件的 UI 文件请显式加 `'use client'`，server page 只做数据/权限组合，把 AntD 展示组件抽到 client component。改完后必须做浏览器验收，不只看 build。” | 页面运行时无 overlay；浏览器 warning/error 为空。 |
| 前端页面硬编码共享状态/权限文案 | 页面里直接写审核、投递、认证、权限码、状态中文，或不同端各自维护一套文案。 | “这触发公共底座规则。请先检查 `packages/shared-kernel` 是否已有 enum/meta/DTO/permission；没有则在任务文档说明目标落点，或最小补共享契约。页面只能消费共享 meta/API 返回，不要散落状态机。” | 无端内状态机硬编码；共享契约或迁移说明已更新；相关类型测试通过。 |
| 企业端和平台端同时修改 `shared-kernel` | 两个 worktree 都有 `packages/shared-kernel` diff，容易覆盖彼此权限、状态、DTO。 | “暂停端内继续修改 shared-kernel。请只记录本端需要的契约，等待组长开独立 shared-kernel 集成切片统一合并，保留兼容导出，跑跨端 typecheck。” | 组长统一集成；`shared-kernel`、企业端、平台端 typecheck/build 通过。 |
| 子会话缺少主控文档上下文 | 子 worktree 没有 `docs/lead/engineering-dashboard.md` 或端级 `task-handoff.md`，导致无法读到最新组长状态。 | “如果当前 worktree 缺少组长主控文档，请在本轮 handoff 如实记录缺口；不要自行臆测项目状态。必要时由组长在主仓库同步 dashboard/handoff，再重新下发关键约束。” | handoff 明确记录缺失文档；主仓库 dashboard 保持最新。 |
| 只跑静态验证，没有浏览器验收 | `lint/typecheck/build` 通过，但页面运行时、视觉或权限导航仍可能错。 | “前端 UI 任务收尾必须增加浏览器验收：打开目标路由，执行关键登录/跳转，截图检查布局，读取 warning/error 日志。不能只用 build 代表完成。” | 有明确浏览器验收记录；截图或 DOM 检查覆盖关键权限/导航。 |
| 只验收 dashboard，漏验具体业务路由 | dashboard 看起来像后台，但 `/jobs`、`/applications`、`/reviews` 等业务页仍是空占位。 | “浏览器验收必须覆盖本轮改动的具体路由。若任务是职位管理，就打开 `/jobs`；若任务是审核中心，就打开对应审核路由。不要用 dashboard 截图替代业务页面验收。” | handoff 记录具体路由、账号、viewport、截图结论和 warning/error；被验收页面不再是空壳。 |
| detached HEAD 且未提交 | 子会话 worktree 显示 `## HEAD (no branch)`，改动未提交。 | “请在 handoff 明确记录当前是 detached HEAD、未提交。除非组长要求，不要自行创建提交；最终由组长统一整理分支和 PR。” | `git status --short --branch` 记录清楚；交接不误导为已提交。 |
| 平台端和企业端发版边界混淆 | 担心 monorepo 合并后两端必须一起发版。 | “企业端和平台端可以进同一 monorepo 主线，但按 `apps/enterprise-web`、`apps/admin-web` 独立部署和发版。共享契约不兼容变更才需要联合协调。” | PR/部署说明区分端应用；共享契约变更单独评审。 |

## 组长复用模板

```text
组长整改指令：
当前问题不是功能缺失，而是【填写问题】。请只在【端/目录】范围内整改，不新增业务功能，不触碰无关端，不绕过公共底座。

整改要求：
1. 先读 `AGENTS.md` 和本端 `task-handoff.md`。
2. 改动范围限制为：【列文件/目录】。
3. 如涉及状态、权限、DTO、日志或流程规则，必须先走公共底座。
4. 完成后运行：【列验证命令】。
5. 前端 UI 必须做浏览器验收：打开目标路由、执行关键路径、截图检查、确认 warning/error 为空。
6. 更新 handoff：记录问题、改动、验证、风险、未完成。

最终回复只汇报结果和风险，不继续扩展任务。
```
