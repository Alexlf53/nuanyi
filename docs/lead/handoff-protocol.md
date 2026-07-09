# 暖益开发会话 Handoff 协议

更新日期：2026-06-30

## 0. 当前执行口径：MVP 主流程优先

当前阶段以“先把 MVP 主流程功能做通”为最高优先级。

从现在起，以下事项默认降级，不应反过来阻断主流程功能包继续推进：

1. docs token / handoff token / 索引 token 一类文档校验。
2. 只为约束未来写法而存在、但不直接防真实运行时风险的 guard。
3. 为了补齐说明文字而继续扩散的 docs-only 收口。
4. 非主流程、非当前验收目标的分支场景穷举。

执行原则：

1. 优先完成主流程 runtime、接口、页面交互和最小必要验证。
2. 如果 lint / verify 失败根因是仓库级 docs gate，而不是当前功能包 runtime 问题：
   - 负责人在 handoff 里记 1 行即可；
   - 本包按“功能完成、文档阻断不继续追”处理；
   - 直接转下一包，不在当前会话无限补 token。
3. 如果某个 guard 不防真实运行时风险，只防文案、索引、未来接入姿势，直接降级为文档，不再阻断提交。
4. 派工优先模块主链路，不再优先派 docs-only、guard-only、typecheck-only 小包。

一句话：先做通 MVP 主流程，次要约束后补；不要让文档和 guard 反过来接管开发节奏。

## 1. 核心规则

任何端会话在声明“完成”“收口”“可集成”“等组长验收”前，必须先更新自己的 `task-handoff.md`。

没有更新 handoff，不算完成；验证通过也不算完成。

组长老梁只维护 `docs/lead/engineering-dashboard.md`，不替端会话补写端内 handoff。端会话自己的上下文、风险、验证和下一步必须由对应负责人写入对应 handoff。

## 2. 负责人和文件

| 负责人 | 范围 | 必须更新的 handoff |
| --- | --- | --- |
| 小蒋 | 企业端 `apps/enterprise-web` | `docs/tasks/enterprise-web/task-handoff.md`；并为每轮任务新增 `docs/tasks/enterprise-web/handoffs/<date>-<task>.md`。旧 worktree 若仍使用 `docs/tasks/EW-B02/task-handoff.md`，必须同步说明路径差异。 |
| 小毛 | 平台端 `apps/admin-web` | `docs/tasks/admin-web/task-handoff.md`；并为每轮任务新增 `docs/tasks/admin-web/handoffs/<date>-<task>.md`。 |
| 小邓 | 小程序端 `apps/mp` | `docs/tasks/mp/task-handoff.md`；并为每轮任务新增 `docs/tasks/mp/handoffs/<date>-<task>.md`。 |
| 小习 | API 侧 `apps/api` | `docs/tasks/api/task-handoff.md`；并为每轮任务新增 `docs/tasks/api/handoffs/<date>-<task>.md`。 |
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

企业端补充：

1. `docs/tasks/enterprise-web/task-handoff.md` 现在是短索引，不再堆长正文。
2. 企业端每轮任务正文写入独立文件 `docs/tasks/enterprise-web/handoffs/<date>-<task>.md`。
3. `docs/tasks/enterprise-web/current-snapshot.md` 只保留稳定恢复信息：负责人、线程、长期 cwd、模块范围、长期口径、恢复阅读顺序；不要写“当前主线 / 待集成提交 / 本轮临时状态”这类每包都会变的字段。
4. 历史归档文件默认不再编辑，避免多人同时改同一大文件反复冲突。

多端统一补充：

1. `docs/tasks/<端>/task-handoff.md` 默认应收紧为“摘要 + 索引页”，不再承载每包长正文。
2. `docs/tasks/<端>/current-snapshot.md` 默认只保留稳定恢复信息，不再作为每包必改的记账位。
3. `docs/tasks/<端>/handoffs/<date>-<task>.md` 应成为每包唯一必改正文。
4. 如果某一端暂时还没建 `handoffs/` 目录，下一轮先补目录和索引，再继续写包正文。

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

## 3.2 Guard 使用收紧规则

新增字段、状态或共享契约时，不默认要求各端补新的 source guard / typecheck guard。

优先级：

1. 默认只写端内 handoff，明确“当前是否消费、是否展示、后续若接入应走哪一层”；`current-snapshot` 只在恢复信息变化时低频更新。
2. 只有存在真实运行时风险时，才补 guard，例如：
   - 会导致错误字段直接展示给用户。
   - 会导致页面本地做错误权限判断、可见性判断或状态推进。
   - 会让不同端各自维护第二份共享枚举、白名单或状态机。
   - 历史上同一边界已经反复被误改。
3. 只是“先有字段但暂时不用”“后续别乱接”“不要误报完成”这类边界，优先用文档，不补 guard。

禁止为了以下目的继续堆 guard：

1. 用 guard 维护 guard 之间的依赖关系。
2. 只为锁文案口径、完成口径或未来接入姿势，而没有对应运行时风险。
3. 在未消费字段的端上，先写一层“当前不展示”的防御性 guard。

如果确实需要补 guard，handoff 必须写清：

1. 这个 guard 防的具体运行时风险是什么。
2. 为什么单靠 handoff 记录不够。
3. 后续什么条件下可以删除或降级为文档。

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

## 7. Commit 后服务刷新规则

端会话完成 commit 后，必须主动判断本轮改动是否需要重启服务，不允许等用户提醒。

默认需要重启的情况：

1. 改了前端页面、组件、样式、静态资源、路由目录、middleware、`next.config.ts` 或构建配置。
2. 改了 API controller、application service、domain、DTO、请求/响应 mapper、错误处理、环境变量或代理配置。
3. 改动会影响用户马上要验收的页面、接口、流程、按钮、列表、Drawer、Toast 或表单校验。
4. 旧 dev server 可能无法热加载，例如新增/删除路由、改环境变量、改 API baseURL、改 Next rewrite、改端口或切换 worktree。

允许说明“无需重启”的情况仅限：

1. 纯文档改动。
2. 纯测试文件改动，且不影响当前验收服务。
3. 纯类型声明或 type-test 改动，且运行时代码没有变化。

重启后必须验证：

1. 前端：目标页面 HTTP 不是 404/500，并写清测试地址。
2. API：`/api/v1/health` 或本轮目标接口返回预期状态。
3. 多端联调：同时写清依赖服务是否已启动，例如企业端依赖 API、平台端依赖 API。

最终回复和 handoff 必须写清：

1. 是否已重启服务。
2. 服务端口和地址。
3. HTTP 200/health/目标接口检查结果。
4. 如果未重启，必须写明属于哪一种允许豁免。

## 8. 上下文压缩后的恢复口令

如果会话上下文被压缩或遗忘，端会话必须先执行：

1. 读 `AGENTS.md`。
2. 读 `docs/lead/handoff-protocol.md`。
3. 读自己的 `task-handoff.md`。
4. 再继续编码或汇报。

这四步是为了让“自己更新 handoff”不依赖聊天记忆。
