# 暖益 MVP Agent Instructions

本文件是后续 Codex / Agent 会话进入本仓库时的硬入口。开始任何实现、规划或重构前，必须先读本文件，再按阅读顺序补齐上下文。

## 0. 沟通默认规则

默认直接开始做，不要求先回复 `Received` 或其他固定确认语。

仅在以下情况额外说明：

1. 用户主动提问。
2. 被阻塞，需要用户决策。
3. 存在明确风险，必须先确认。

其余场景保持简短更新，不展示大段思考过程。

## 1. 禁止批量删除

禁止批量删除文件或目录。

不要使用：

- `del /s`
- `rd /s`
- `rmdir /s`
- `Remove-Item -Recurse`
- `rm -rf`

需要删除文件时，只能一次删除一个明确路径的文件。

正确示例：

```powershell
Remove-Item "C:\path\to\file.txt"
```

如果需要批量删除文件，应停止操作，并询问用户，让用户手动删除。

## 2. 公共底座是默认路径

暖益是三端招聘闭环产品。后续任何会话都不得把公共底座当成可选建议；涉及共享业务规则、共享状态、共享权限、共享日志或共享接口契约时，必须先检查并复用公共底座。

公共底座唯一入口：

- `docs/architecture/public-foundation.md`

公共底座详细设计：

- `docs/superpowers/specs/2026-06-25-暖益公共底座设计.md`

公共底座接入检查：

- `docs/checklists/public-foundation-adoption.md`

## 3. 新功能接入规则

出现以下任一情况，必须先走公共底座判断：

1. 新增或修改审核状态、职位状态、投递状态、面试状态、线索状态、风险等级。
2. 新增或修改角色、权限码、按钮权限、菜单权限、数据范围权限。
3. 新增或修改投递、面试、审核、风控、平台代录、消息、待办相关流程。
4. 新增或修改跨端共享 DTO、查询参数、接口响应结构。
5. 新增或修改操作日志、状态历史、文件材料、系统配置、字典枚举。

默认落点：

1. 稳定状态、枚举、权限码、展示元信息、DTO 契约：优先进入 `packages/shared-kernel`。
2. 后台基础设施：优先进入 `services/api/src/modules/foundation`。
3. 招聘领域规则：优先进入 `services/api/src/modules/domain`。
4. 面向三端的接口编排：放在 `services/api/src/modules/apps`。

如果当前工程目录还不存在，应先在任务文档或实施计划中保留这些目标落点，不要把共享规则临时散落到单端页面里。

## 4. 禁止散落实现

后续实现时禁止：

1. 在前端页面里硬编码投递、审核、面试、线索等状态机。
2. 在多个端分别维护同一组业务状态文案。
3. 在业务模块里各自实现平台代录留痕。
4. 让消息模块反向驱动业务状态。
5. 让操作日志承载业务判断。
6. 绕过统一权限模型做临时 if/else 权限判断。

允许的临时实现必须写清楚：

1. 为什么现在只能临时放在本地。
2. 后续应迁移到哪个公共底座模块。
3. 哪个任务负责迁移。

## 5. 默认阅读顺序

新会话默认只读短入口，避免把长 PRD 和历史文档一次性塞进上下文：

1. `README.md`
2. `agent.md`
3. 当前任务对应的短快照：`docs/lead/current-snapshot.md` 或 `docs/tasks/<端>/current-snapshot.md`
4. 当前任务对应的 `docs/tasks/<端>/current-task.json`
5. 当前任务对应的 `task-handoff.md`
6. 当前要改的源码、测试和最近一份相关 `handoffs/*.md`

以下长文档只在任务确实涉及时按章节读取，不作为默认必读：

1. `PRODUCT.md`
2. 三端 PRD
3. 技术方案和任务拆解
4. 字段字典和页面字段清单
5. 公共底座详细设计

## 5.1 按任务类型补充上下文

组长会话和各端会话不要把所有文档一次性塞进上下文，应按当前任务补齐必要材料：

1. 组长总控、巡检、派工、合并策略：默认只读 `docs/lead/current-snapshot.md`、`docs/lead/handoff-protocol.md`、本轮涉及端的 `current-snapshot.md` 与 `task-handoff.md`。只有追溯历史、排查旧决策或恢复长期上下文时，才读取 `docs/lead/engineering-dashboard.md`、公共底座、接入 checklist、lead 质量门禁文档。
2. 数据库、API、Prisma schema、NestJS 模块：先读当前任务源码、测试、最近相关 handoff；涉及字段/模型/共享契约时，再读字段字典、技术方案相关章节、`packages/shared-kernel/README.md`。
3. 企业端或平台端页面：先读对应页面代码、adapter、类型、最近相关 handoff；涉及页面字段或视觉验收时，再读对应 PRD 章节、页面字段清单、UI 质量门禁。
4. 小程序或视觉任务：先读目标页面、接口 adapter、最近相关 handoff；涉及视觉体系或全局交互时，再读 `PRODUCT.md`、`DESIGN.md`，并按需使用 `.agents/skills/impeccable`。

## 5.2 任务通信和代码读取

组长派活优先写入 `docs/tasks/<端>/current-task.json`，端会话按该 JSON 执行。自然语言只补充必要背景，不重复长需求。

`current-task.json` 固定包含：

1. `id`：任务编号。
2. `module`：功能模块。
3. `goal`：本轮目标。
4. `scope`：允许修改范围。
5. `files_hint`：优先查看的文件或目录。
6. `acceptance`：验收标准。
7. `test`：最小验证命令。
8. `handoff_required`：是否必须更新 handoff。
9. `notes`：约束或风险。

读取代码时先搜索再打开：

1. 先用 `rg` 找 symbol、route、component、test、DTO、adapter。
2. 再只读命中的目标片段或相关小文件。
3. 不要默认全文读取大文件、完整 PRD、完整技术方案、历史 dashboard 或旧归档。
4. 找不到入口时再扩大搜索范围。

## 5.3 Handoff 完成门禁

任何端会话在声明“完成”“收口”“可集成”“等组长验收”前，必须先更新自己的 `task-handoff.md`，并按 `docs/lead/handoff-protocol.md` 写清楚本轮改动、验证、风险、未完成事项和 git 状态。

没有更新 handoff，不算完成；验证通过也不算完成。

如果本轮改动已经 commit，且影响正在验收的前端页面、API 行为、路由、环境变量、代理配置、构建配置或样式资源，负责人必须主动判断是否需要重启对应本地服务。除纯文档、纯测试、纯类型声明且无需页面/API 验收的热改外，默认要重启服务，并在回复和 handoff 中写清服务地址、依赖服务状态和 HTTP 200/health 检查结果。不能等用户再次提醒“重启服务”。

职责边界：

1. 企业端小蒋更新企业端 handoff。
2. 平台端小毛更新平台端 handoff。
3. 小程序端小邓更新小程序 handoff。
4. API 侧小习更新 API handoff。
5. 组长老梁只维护 lead 侧短快照或必要集成记录，不替端会话补写端内 handoff。

## 6. 收尾要求

涉及公共底座的改动完成前，必须检查：

1. 是否更新了 `packages/shared-kernel` 的相关契约或说明。
2. 是否更新了公共底座文档或任务交接文档。
3. 是否跑过必要验证，或者明确说明为什么无法验证。
4. 是否没有引入新的端内硬编码状态和权限规则。

所有任务收尾还必须检查：

1. 对应端 `task-handoff.md` 是否已由负责人本人更新。
2. handoff 是否和实际 git diff 一致。
3. handoff 是否记录验证命令、风险、未完成事项和下一步。
4. 最终回复是否使用 `STATUS / FILES / TEST / NEXT / RISK` 短格式。

## 7. Merge Cadence

Merge less often.

Prefer merging a small reviewable functional slice over many tiny packages.

Rules:

1. Merge runtime work that clearly advances the mainline.
2. Batch docs-only changes until the end of the same mainline stage when possible.
3. Do not create frequent merge-only packages for docs, guard, typecheck, or assertion changes unless they directly support a runtime change in the same slice.
4. Avoid splitting one narrow topic into separate docs-only, guard-only, typecheck-only, and tiny runtime merges unless there is a real integration reason.
5. If a change does not clearly move the mainline forward, it usually should not become its own merge.
