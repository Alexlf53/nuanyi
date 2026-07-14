# 暖益开发会话 Handoff 协议

更新日期：2026-07-14

用途：这是短协议。只保留完成门禁和协作口径，历史细则看各端 `handoffs/` 或 git log。

## 1. 当前口径

1. MVP 主流程优先：runtime、接口、页面交互和最小必要验证优先于 docs-only、guard-only、typecheck-only 小包。
2. Handoff 必须写，但要短：`task-handoff.md` 只放摘要和索引；每轮正文写到 `docs/tasks/<端>/handoffs/<date>-<task>.md`。
3. `current-snapshot.md` 只保留稳定恢复信息，不写每包都会变化的“当前任务 / 待合提交 / 临时状态”。
4. Guard 只防真实运行时风险。只防未来写法、文案口径、未消费字段或索引格式的 guard，不作为阻断项。
5. 验证失败如果根因是仓库级 docs gate，而不是当前功能 runtime，handoff 记 1 行即可，不在当前会话反复补文档。
6. 派工使用 `docs/tasks/<端>/current-task.json`，端会话按 JSON 执行，减少长自然语言上下文。
7. 新建或更换端会话时，组长必须两段派工：第一段仅创建 worktree、确认任务文件和目标源码，并回报实际分支/路径/阻塞；确认后第二段才下发限定为 3-5 个文件的实现任务。不得把阅读、建 worktree、实现、验证和提交一次性塞入新会话。
8. 第一段完成不等于任务完成。第二段未产生运行时代码 diff、目标验证和提交前，组长必须继续派发具体下一步，不得把 `ready`、`IN PROGRESS` 或计划性回复当作完成。
9. 读取代码先 `rg` 定位 symbol、route、component、test、DTO、adapter，再读目标片段，不默认全文加载大文件。
10. 闭环任务默认 API 先行：状态、DTO、错误码、分页、日志和 session 权限口径先定，再派前端接 adapter；没有真实接口时，不得用页面本地业务 mock 冒充完成。
11. 前端只能通过 adapter 接 API，不允许页面直接 `fetch`；UI 任务必须做目标路由浏览器验收，不能只跑静态验证。

## 2. 负责人和文件

| 负责人 | 范围 | 短入口 | 每轮正文 |
| --- | --- | --- | --- |
| 小习 | API `services/api` | `docs/tasks/api/task-handoff.md` | `docs/tasks/api/handoffs/<date>-<task>.md` |
| 小蒋 | 企业端 `apps/enterprise-web` | `docs/tasks/enterprise-web/task-handoff.md` | `docs/tasks/enterprise-web/handoffs/<date>-<task>.md` |
| 小毛 | 平台端 `apps/admin-web` | `docs/tasks/admin-web/task-handoff.md` | `docs/tasks/admin-web/handoffs/<date>-<task>.md` |
| 小邓 | 小程序端 `apps/mp` | `docs/tasks/mp/task-handoff.md` | `docs/tasks/mp/handoffs/<date>-<task>.md` |
| 老梁 | 巡检、CR、合并、派工 | `docs/lead/current-snapshot.md` | 必要时更新 `docs/lead/engineering-dashboard.md` |

组长不替端会话补写端内 handoff。

## 3. 完成门禁

端会话声明“完成 / 可集成 / 等验收”前，必须满足：

1. `task-handoff.md` 已更新摘要和最新索引。
2. 本轮 `handoffs/<date>-<task>.md` 已写清任务、改动范围、验证、风险、未完成事项和 git 状态。
3. 代码已 commit，工作树 clean；如果有历史 dirty changes，必须说明来源和是否本轮相关。
4. Handoff 与实际 git diff 一致，不能漏报 shared-kernel、API、Prisma、根依赖、lockfile 或其他端目录改动。
5. 涉及跨端字段、状态、权限、DTO、流程、日志、mock 数据时，写清契约、兼容口径、展示规则、真实落点或后续任务。
6. UI 任务写清是否同时改了样式、静态资源、adapter、类型文件，避免只合 TSX 造成样式回退。

标准结尾：

```text
STATUS: <done|blocked|needs-review>
FILES: <关键文件，最多 5 个>
TEST: <命令和结果摘要>
NEXT: <下一步，没有写 none>
RISK: <阻断/非阻断风险，没有写 none>
```

如果无法更新 handoff，不能声明完成，必须说明原因和需要老梁处理的事项。

## 4. 组长验收

1. 代码完成但 handoff 未更新：退回。
2. Handoff 只有“完成了”但无验证和风险：退回。
3. Handoff 与 git diff 不一致：退回修正。
4. 漏报 shared-kernel/API/其他端改动：按高风险处理。
5. 只有 handoff、代码、验证三者一致，才进入集成。

## 4.1 组长派工补充

1. 如果是 UI/页面任务，派工里必须写明目标路由、是否允许 mock、是否要求浏览器验收。
2. 如果是跨端闭环任务，派工里必须写明 API 是否已定义 DTO/错误码/日志接口；未定义时前端只允许做 stop line 或 readiness。
3. 如果是 shared-kernel/API 契约变更，组长优先派 API 或独立集成切片，避免多端并行各写一半。

## 5. 测试地址和服务刷新

用户索要测试地址时，不能只回复 URL，先确认服务可用：

1. 目标端口有服务监听。
2. 页面地址不是 404/500；API 至少检查 `/api/v1/health` 或本轮目标接口。
3. 页面依赖 API 时，说明 API 是否已启动。

Commit 后主动判断是否需要重启服务：

1. 改了页面、组件、样式、路由、middleware、`next.config.ts`、环境变量、API controller/service/domain/DTO/mapper 时，默认需要重启并验证。
2. 纯文档、纯测试、纯类型且不影响验收服务时，可说明无需重启。
3. 最终回复和 handoff 写清服务地址、检查结果或无需重启原因。

## 6. 恢复口令

上下文压缩或遗忘时，只读短入口：

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md` 或本端 `current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 本端 `current-task.json`
5. 本端 `task-handoff.md`
6. 当前任务源码、测试和最新相关 handoff

不要默认读取完整 PRD、技术方案、历史 dashboard 或旧归档；确需追历史时再按章节读取。
