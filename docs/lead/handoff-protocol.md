# 暖益开发会话 Handoff 协议

更新日期：2026-06-30

## 1. 核心规则

任何端会话在声明“完成”“收口”“可集成”“等组长验收”前，必须先更新自己的 `task-handoff.md`。

没有更新 handoff，不算完成；验证通过也不算完成。

组长老梁只维护 `docs/lead/engineering-dashboard.md`，不替端会话补写端内 handoff。端会话自己的上下文、风险、验证和下一步必须由对应负责人写入对应 handoff。

## 2. 负责人和文件

| 负责人 | 范围 | 必须更新的 handoff |
| --- | --- | --- |
| 小蒋 | 企业端 `apps/enterprise-web` | `docs/tasks/enterprise-web/task-handoff.md`；旧 worktree 若仍使用 `docs/tasks/EW-B02/task-handoff.md`，必须同步说明路径差异。 |
| 小毛 | 平台端 `apps/admin-web` | `docs/tasks/admin-web/task-handoff.md` |
| 小邓 | 小程序端 `apps/mp` | `docs/tasks/mp/task-handoff.md` |
| 小习 | API 侧 `apps/api` | `docs/tasks/api/task-handoff.md` |
| 老梁 | 总控、巡检、集成 | `docs/lead/engineering-dashboard.md` |

## 3. 完成前自检清单

端会话最后一条回复前，必须确认 handoff 已包含：

1. 本轮任务名称和完成状态。
2. 实际修改范围和关键文件。
3. 是否触碰 shared-kernel、API、Prisma、根依赖、lockfile 或其他端目录。
4. 新增或变更的业务状态、权限、DTO、字典、流程、日志边界。
5. 执行过的验证命令和结果；未执行的验证必须写原因。
6. 未完成事项、风险、后续替换点。
7. 当前 git 状态：是否 detached HEAD、是否未提交、是否有历史 dirty changes。
8. 如果存在 mock 数据，必须说明为什么是 mock、真实来源应迁往哪里、哪个后续任务处理。
9. 如果改了跨端字段语义，必须写清新字段、旧字段兼容策略、各端展示规则和结构化错误处理。
10. UI 任务必须列出配套样式、静态资源、adapter、typecheck 文件是否一起修改；组长集成时按这些文件成套比对，避免只合 TSX 导致样式回退。

## 3.1 跨端字段语义交接

以下情况必须在 handoff 中单独说明，不能只写“已接接口”：

1. 用显式枚举或字段替代旧的特殊数值、空值、特殊字符串。
2. 字段会同时影响企业端提交、平台端审核、API 校验、小程序展示。
3. 旧 payload 在一段时间内仍可能从页面或 adapter 发出。

交接必须包含：

1. 新契约字段名和取值范围。
2. 旧字段是否兼容；如兼容，兼容到什么时候；如不兼容，API 返回哪个 4xx。
3. 各端展示优先级，禁止通过特殊数值反推业务状态。
4. API 对异常 payload 的降级要求：不能返回 500，不能向用户透出内部错误。
5. 覆盖测试或页面验证证据。

示例：职位薪资“面议”统一使用 `salaryMode: 'range' | 'negotiable'`；面议时不再用 `0/0`、`0-100000` 或 `salaryText` 表示。

## 4. 标准结尾格式

每个端会话在任务完成时，最后回复必须包含以下固定句式：

```text
Handoff 已更新：
- 文件：docs/tasks/<端>/task-handoff.md
- 本轮任务：<任务名>
- 验证：<命令和结果摘要>
- 风险：<阻断/非阻断风险>
```

如果没法更新 handoff，必须改成：

```text
Handoff 未更新，原因：<具体原因>
当前不能声明任务完成，需要老梁处理：<需要处理的事项>
```

## 5. 组长验收规则

老梁巡检时按以下规则处理：

1. 代码完成但 handoff 未更新：退回，不进入集成。
2. handoff 只写“完成了”但没有验证和风险：退回，不进入集成。
3. handoff 与 git diff 不一致：退回，要求对应端会话修正。
4. handoff 把 shared-kernel/API/其他端改动说成“未触碰”：按高风险处理，暂停该会话继续开发。
5. 只有 handoff、代码、验证三者一致，才允许进入组长集成。

## 6. 测试地址回复规则

用户索要“测试地址”“验收地址”“本地地址”时，对应端会话不能只回复 URL，必须先确认本地服务真实可用。

回复地址前必须完成：

1. 检查目标端口是否有服务监听。
2. 如果服务未启动，先启动对应端本地 dev server。
3. 如果修改过 `next.config.ts`、路由目录、环境变量或 API 代理，必须重启 dev server 后再给地址。
4. 检查页面地址 HTTP 状态不是 404/500；如页面依赖 API，也要确认 API 服务已启动或明确说明 API 未启动会导致什么表现。
5. 回复中写清楚：测试地址、登录地址或账号入口、依赖服务状态、如果仍不可用的下一步。

没有完成上述检查，不允许直接给测试地址。

## 7. 上下文压缩后的恢复口令

如果会话上下文被压缩或遗忘，端会话必须先执行：

1. 读 `AGENTS.md`。
2. 读 `docs/lead/handoff-protocol.md`。
3. 读自己的 `task-handoff.md`。
4. 再继续编码或汇报。

这四步是为了让“自己更新 handoff”不依赖聊天记忆。
