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

新会话默认只读稳定入口，避免把长 PRD、历史文档和过程态任务记录一次性塞进上下文：

1. `README.md`
2. `agent.md`
3. 当前要改的源码、测试、接口契约或运行手册
4. 如任务涉及公共规则，再读公共底座入口和相关 ADR
5. 如任务涉及产品口径，再按需读取对应 PRD 章节

以下长文档只在任务确实涉及时按章节读取，不作为默认必读：

1. `PRODUCT.md`
2. 三端 PRD
3. 技术方案和任务拆解
4. 字段字典和页面字段清单
5. 公共底座详细设计

### 5.0 过程任务文档位置

主目录 `/Users/hada6/Desktop/工作/暖益/MVP` 固定为 `main` 代码与稳定文档，不保存会话运行态文件。

所有会话恢复时，以下过程文档必须从可见的独立工作区读取和更新：

- API：`/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/tasks/api/`
- 企业端：`/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/tasks/enterprise-web/`
- 平台端：`/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/tasks/admin-web/`
- 小程序：`/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/tasks/mp/`
- 组长过程文档：`/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/lead/`

恢复顺序：先读主目录的稳定入口和当前源码，再读对应端目录的 `current-snapshot.md`、`current-task.json`、`task-handoff.md`。不得在主目录或功能 worktree 新建、恢复、删除或提交这些过程文档；缺少任务文件时向组长报告，不得自行伪造。

## 5.1 按任务类型补充上下文

组长会话和各端会话不要把所有文档一次性塞进上下文，应按当前任务补齐必要材料：

1. 组长总控、巡检、派工、合并策略：以对话中的最新线程 ID、分支、回报和 git 状态为准；过程文档仅从 `MVP-process-docs/docs/lead/` 和对应端目录读取，不要在 `main` 查找或恢复它们。
2. 数据库、API、Prisma schema、NestJS 模块：先读当前任务源码、测试和相关契约；涉及字段/模型/共享契约时，再读字段字典、技术方案相关章节、`packages/shared-kernel/README.md`。
3. 企业端或平台端页面：先读对应页面代码、adapter、类型和接口契约；涉及页面字段或视觉验收时，再读对应 PRD 章节、页面字段清单、UI 质量门禁。
4. 小程序或视觉任务：先读目标页面、接口 adapter 和相关契约；涉及视觉体系或全局交互时，再读 `PRODUCT.md`、`DESIGN.md`，并按需使用 `.agents/skills/impeccable`。

## 5.2 任务通信和代码读取

`main` 不追踪会话运行态任务文件。组长派活优先用 Codex 对话工具直接发送短任务，并同步到 `MVP-process-docs` 的对应端目录；不得在对应代码 worktree 临时创建、恢复或修改这些文件。

派工信息固定包含：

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

## 5.3 完成门禁

任何端会话在声明“完成”“收口”“可集成”“等组长验收”前，必须在最终回报中写清本轮改动、验证、风险、未完成事项和 git 状态。

如果本轮改动已经 commit，且影响正在验收的前端页面、API 行为、路由、环境变量、代理配置、构建配置或样式资源，负责人必须主动判断是否需要重启对应本地服务。除纯文档、纯测试、纯类型声明且无需页面/API 验收的热改外，默认要重启服务，并在回复和 `MVP-process-docs` 对应端的 handoff 中写清服务地址、依赖服务状态和 HTTP 200/health 检查结果。不能等用户再次提醒“重启服务”。

## 6. 收尾要求

涉及公共底座的改动完成前，必须检查：

1. 是否更新了 `packages/shared-kernel` 的相关契约或说明。
2. 是否更新了公共底座文档、ADR、运行手册或接口契约。
3. 是否跑过必要验证，或者明确说明为什么无法验证。
4. 是否没有引入新的端内硬编码状态和权限规则。

所有任务收尾还必须检查：

1. 最终回报是否和实际 git diff 一致。
2. 最终回报是否记录验证命令、风险、未完成事项和下一步。
3. 最终回复是否使用 `STATUS / FILES / TEST / NEXT / RISK` 短格式。
4. 过程态派工、handoff、current snapshot、临时 task list 不得合回 `main`。

## 7. Merge Cadence

Merge less often.

Prefer merging a small reviewable functional slice over many tiny packages.

Rules:

1. Merge runtime work that clearly advances the mainline.
2. Batch docs-only changes until the end of the same mainline stage when possible.
3. Do not create frequent merge-only packages for docs, guard, typecheck, or assertion changes unless they directly support a runtime change in the same slice.
4. Avoid splitting one narrow topic into separate docs-only, guard-only, typecheck-only, and tiny runtime merges unless there is a real integration reason.
5. If a change does not clearly move the mainline forward, it usually should not become its own merge.

## 8. 合并后续派工

组长 CR 通过并合入某端提交后，必须立即读取该端在 `MVP-process-docs` 的当前任务与相关任务清单，派发下一项无依赖阻塞的任务；不要发送“已合并、保持 idle”之类无效通知。

只有在该端没有剩余任务，或所有剩余任务确实依赖未完成的其他端/API 合同时，才说明其空闲或等待原因。

## 9. 合并后分支清理

每次功能提交 CR 通过并确认已合入 `main` 后，负责人必须在同一轮收尾检查并清理该功能分支，避免旧分支和旧 worktree 干扰后续验收。

清理前必须同时确认：

1. 分支的目标提交已可从最新 `main` 到达。
2. 对应 worktree 没有未提交改动，也没有其他会话正在使用。
3. 该分支不是 `main`、当前验收分支、未合入的功能分支或仍被后续任务依赖的基线分支。

满足条件时，先移除对应 worktree，再删除本地已合入分支；若存在远程同名已合入分支，也一并删除远程引用。随后执行 `git worktree prune`，并检查 `git worktree list` 与已合入分支列表，确认没有失效引用。

不满足任一条件时不得删除，更不得用强制删除掩盖未提交改动；应在回报中列出保留原因。
