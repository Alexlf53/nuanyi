# 平台端开发交接

更新日期：2026-07-01 19:55 CST

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要和完成门禁；不替小毛声明任务完成。平台端最终完成状态仍以小毛更新本文件后的 handoff 为准。

上下文优化说明：平台端会话恢复时优先读取 `docs/tasks/admin-web/current-snapshot.md`。本文保留历史任务流水，用于追溯，不再作为默认全文灌入上下文。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f01da-b4b3-7fd2-8eb4-3190e3f3510e` |
| 主目录 | `apps/admin-web` |
| 当前主线 | 平台端时间筛选组件统一 |
| 当前任务 | `ADMIN-WEB-TIME-FILTER-STANDARD-01` |
| 任务状态 | 已完成平台端 DatePicker/RangePicker 统一；等待老梁复检 |

## ADMIN-WEB-TIME-FILTER-STANDARD-01 平台端时间筛选组件统一

任务：统一 `apps/admin-web` 内同类时间筛选控件的中文占位、宽度、间距和样式，避免页面各自硬编码 DatePicker/RangePicker placeholder。只改平台端和平台端 handoff，不改企业端、API、小程序、shared-kernel、Prisma、根依赖或 lockfile。

涉及页面清单：

1. `/audit` 企业入驻审核：提交时间范围筛选。
2. `/leads` 投递线索池：投递时间范围筛选。

排查结论：

1. `apps/admin-web` 当前 DatePicker/RangePicker 运行时使用点只有 `/audit` 和 `/leads` 两处。
2. 其他 `placeholder` 命中为普通 Input/Select/TextArea，不属于本轮时间筛选组件范围。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-time-filter.tsx`
   - 新增 `AdminTimeRangeFilter` 和统一配置 `timeRangePickerProps`。
   - RangePicker 统一中文占位：`['开始时间', '结束时间']`。
   - 单 DatePicker 统一占位常量：`请选择时间`，供后续新增单时间筛选复用。
   - 统一样式入口：`admin-time-range-filter`。
2. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - 企业入驻审核提交时间范围改用 `AdminTimeRangeFilter`，移除页面内 `DatePicker.RangePicker` 和 `['提交开始日期', '提交结束日期']` 硬编码。
3. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 投递线索池投递时间范围改用 `AdminTimeRangeFilter`，移除页面内 `DatePicker.RangePicker` 直接使用。
4. `apps/admin-web/src/app/globals.css`
   - 新增统一时间范围筛选宽度：默认 300px，最小 260px，最大 320px；移动端宽度 100%。
   - 移除旧的 `.admin-list-date-range`、`.admin-lead-date-range` 分散样式。
5. `apps/admin-web/src/app/antd-provider.tsx`
   - 配置 Ant Design `zh_CN` locale，避免 DatePicker 面板和默认文案回落英文。
6. `apps/admin-web/src/features/platform-pages/shared/time-filter.typecheck.ts`
   - 静态扫描平台端源码，禁止页面直接使用 `DatePicker`/`RangePicker`。
   - 禁止出现 `Start date`、`End date`、`Select date`、`Start time`、`End time` 等英文时间占位。
   - 守住统一 placeholder 和样式 class。

统一规则：

1. RangePicker 统一占位：`开始时间` / `结束时间`。
2. 单 DatePicker 统一占位：`请选择时间`。
3. 同类时间范围筛选统一消费 `AdminTimeRangeFilter` 或 `timeRangePickerProps`，页面不得自行写 DatePicker placeholder/width。
4. 平台端时间范围筛选默认宽度 300px，响应式下占满容器。
5. 企业端如需同口径统一，建议另开企业端任务同步组件/守卫；本轮未跨端改动。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 12 http://127.0.0.1:<port>/audit
curl -I --max-time 12 http://127.0.0.1:<port>/audit/company-onboarding
curl -I --max-time 12 http://127.0.0.1:<port>/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/company-onboarding` 和 `/leads`。
4. `git diff --check`：通过。
5. `/audit` HTTP 307：符合当前路由设计，重定向到 `/audit/company-onboarding`。
6. `/audit/company-onboarding` HTTP 200：通过。
7. `/leads` HTTP 200：通过。

服务刷新：

1. 本轮改了平台端运行时代码、全局 AntD locale 和筛选样式，已启动临时 admin-web 服务探活。
2. 临时服务地址：`http://127.0.0.1:3424`。
3. `curl -I --max-time 12 http://127.0.0.1:3424/audit/company-onboarding` 返回 HTTP 200。
4. `curl -I --max-time 12 http://127.0.0.1:3424/leads` 返回 HTTP 200。
5. 完成探活后已停止本轮临时 dev server；若老梁集成到主测试环境，需要重启主测试 admin-web 服务。

风险：

1. 本轮只统一平台端；企业端同类时间筛选需由企业端负责人另开任务或后续公共 UI 任务处理。
2. 守卫会禁止平台端页面直接使用 DatePicker/RangePicker；后续如新增时间筛选，需先扩展共享组件。

Git 状态：本轮预期只包含 `apps/admin-web/src/app/antd-provider.tsx`、`apps/admin-web/src/app/globals.css`、`apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`、`apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`、`apps/admin-web/src/features/platform-pages/shared/admin-time-filter.tsx`、`apps/admin-web/src/features/platform-pages/shared/time-filter.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-LEAD-POOL-FOLLOWUP-PREP-01 平台端线索池跟进动作准备

返工原因：老梁巡检指出上一刀仍不能直接合并，主要问题是平台端自造了 `pending_followup`、写动作 endpoint 与 API 已实现路径不一致、mock 文案还残留旧企业处理/超时/催办语义。本轮只做平台端契约对齐，不改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile。

更新口径：用户已重新确认投递线索池主流程，本轮按 `待分配 -> 待跟进 -> 跟进中 -> 已完单` 四个主状态执行。`已投递/企业已查看超过 2 天` 只是简历匹配状态 SLA 展示规则，不改变线索主状态；MVP 不展示/判断“联系成功/失败”。

本轮任务：把平台端 `/leads` 线索池从上一版“跟进/代录/分配动作准备态”收敛到新确认的四状态动作矩阵。仍只改 `apps/admin-web` 和平台端 handoff，不改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile；API 写接口未完成前不 mock 假成功、不在平台端本地改变业务状态。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 主线索状态收敛为平台端 view model 的四个 workflow：`pending_assignment`/`pending_follow`/`following`/`completed`，展示仍为“待分配/待跟进/跟进中/已完单”。
   - `pending_follow` 与 shared-kernel/API 主状态保持一致；不再使用平台端自造 `pending_followup`。
   - 继续消费 shared-kernel `ApplicationStatus`/`InterviewStatus` meta 展示“简历匹配状态/面试状态”，不把面试确认/结果塞回 `applications.status`。
   - 新增状态持续时间字段：`statusEnteredAt`、`statusDurationHours`、`statusDurationLabel`、`isResumeSlaOverdue`；`ApplicationStatus.Submitted/Viewed` 且持续超过 48 小时才标红。
   - 新增动作矩阵：待分配=分配/查看；待跟进=再次分配/跟进/查看；跟进中=继续跟进/完单/查看；已完单=查看。
   - action contract 保留为 adapter 边界：`followup`、`assign`、`complete`，预留 endpoint：
     - `POST /api/v1/admin/application-leads/:leadId/follow-records`
     - `POST /api/v1/admin/application-leads/:leadId/assign`
     - `POST /api/v1/admin/application-leads/:leadId/complete`
   - 写接口未接入前，三个 action 统一 reject `LeadPoolApiError('暂未接入', 501)`，不 mock 成功、不改状态。
   - mock 记录去掉“企业继续处理”“企业超时未反馈”“超过 3 个工作日”“标记超时”“较匹配待邀约”等旧语义；简历匹配状态仅表达已投递/企业已查看/合适/不合适/已取消/已邀约面试，SLA 只体现在持续时间红色展示。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 页面继续只调用 `leadPoolApi` adapter，不直接 `fetch`。
   - 列表增加“简历匹配状态”和“当前状态持续时间”；SLA 命中时只把持续时间标红。
   - 操作列按四状态动作矩阵渲染；`已完单` 只保留查看。
   - 跟进使用 Modal 录入跟进内容；跟进中再次录入仍只调用 `followup` contract，不做本地状态变更。
   - 完单使用 Modal，完单原因必选；完单原因作为字段展示，不拼进状态枚举。
   - 去掉上一版页面主操作里的“平台代录”入口；平台代录后续需等 API/权限/日志契约完整后另开任务。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守住页面无直接 `fetch`、真实 API query key 不回退、证件号/私有附件 URL 不进入 view model、`continue_processing` 不作为新写入状态。
   - 新增四状态 workflow、动作矩阵、API 已实现 endpoint、完单原因非状态、SLA 标红规则、MVP 不展示“联系成功/失败”和 mock 不回退旧文案的守卫。

公共底座判断：

1. 本任务命中投递线索状态、跟进动作、完单动作和平台分配流程，已按公共底座入口与 checklist 判断。
2. 本轮已把“待跟进”主状态契约对齐为 API/shared-kernel 的 `pending_follow`，UI 只负责文案展示。
3. 后续应由 API/domain/foundation 接管真实状态流转、权限码、状态历史和操作日志；平台端仍不在本地实现真实状态机。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 12 http://127.0.0.1:<port>/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过，长期工位临时 dev server 端口 3423。

服务刷新：

1. 本轮改了 `/leads` 运行时代码和 Modal/列表展示，需要启动临时 admin-web 服务探活。
2. 已启动长期工位临时 admin-web dev server：`http://127.0.0.1:3423`。
3. `curl -I --max-time 12 http://127.0.0.1:3423/leads` 返回 HTTP 200。
4. 完成探活后已停止本轮临时 dev server；若老梁集成到主测试环境，需要重启主测试 admin-web 服务。

风险：

1. 本轮仍不声明分配、跟进、完单真实写接口可用；平台端 action 当前仍只保留 contract 和未接入提示。
2. 四状态 workflow 中 `pending_assignment`/`following`/`completed` 仍是平台端 view model 对 API/shared-kernel 既有状态的展示分层，真实流转以 API/domain/foundation 为准。
3. 职位状态机低优先级 `JOB-EDIT-AUDIT-BYPASS-RULE-01` 不在本轮实现。

Git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`、`apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-LEAD-POOL-QUERY-ALIGN-03 平台端线索池 query 对齐

任务：对齐 API 第二刀 `RESUME-LEAD-API-QUERY-02` 的平台端查询契约，只修 `apps/admin-web` 线索池 adapter/typecheck/handoff，不改 API、企业端、小程序、shared-kernel、根依赖或 lockfile。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - API 模式列表查询改为 `buildApplicationLeadListPath`，页面表单字段仍可用 `leadStatus/dateRange`，但只在 adapter 边界映射给真实 API。
   - 真实 API query key 对齐为：`keyword`、`candidateNameOrMobile`、`companyName`、`jobTitle`、`status`、`city`、`submittedFrom`、`submittedTo`、`page`、`pageSize`。
   - 明确禁止旧 key 回流：`leadStatus`、`appliedStartDate`、`appliedEndDate` 不再作为 API query key。
   - API 模式默认补 `page=1&pageSize=10`；mock 模式继续本地提交式过滤，API 模式不在前端二次过滤已分页结果。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 增加 query key 守卫：允许清单、禁止清单、实际 URL 构造结果、`leadStatus -> status` 映射都纳入 typecheck。
   - 保留端点、默认 mock、提交式搜索、手机号脱敏、证件号/私有附件 URL 不进 view model 的守卫。
3. 未改动：
   - `leads-page.tsx` 未直接 fetch，仍只调用 `leadPoolApi` adapter。
   - 未接客服跟进、平台代录、领取/分配真实状态流转。

默认数据源与真实联调前置：

1. 默认数据源仍为 `mock`。
2. 真实 API 切换方式仍为启动平台端时设置 `NEXT_PUBLIC_LEAD_POOL_API_SOURCE=api`；如需跨端口 API，可配 `NEXT_PUBLIC_API_BASE_URL`，否则走同源 `/api/v1` rewrite。
3. 真实联调前置：API 侧 `RESUME-LEAD-API-QUERY-02` 集成到主测环境后，重启 admin-web 服务，再验证 `/api/v1/admin/application-leads` 收到新 query key 并返回分页数据。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 12 http://127.0.0.1:3413/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/leads`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/leads` HTTP 200：通过，短 worktree 临时 dev server 端口 3413。

服务刷新：

1. 本轮改了线索池真实 API query builder 和 typecheck 守卫，已启动短 worktree admin-web dev server：`http://127.0.0.1:3413`。
2. `/leads` HTTP 200 已确认。
3. 完成探活后已停止本轮临时 dev server；老梁集成到主测试环境并切真实 API 时，需要重启主测试 admin-web 服务。

风险：

1. 本轮只对齐前端 adapter 发出的 query key，不声明真实 API 浏览器联调通过。
2. `candidateNameOrMobile` 当前与页面关键词 `keyword` 同源提交；如果后续 API 要把全局关键词和候选人关键词拆成两个独立输入，需要另开 UI 小刀。
3. 线索状态、投递状态、跟进/代录/分配仍以公共底座/API 契约为准，平台端不做本地状态机。

Git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`、`apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-LEAD-POOL-API-PREP-02 平台端投递线索池 API adapter 准备

任务：在 `ADMIN-LEAD-POOL-MOCK-01` 基础上，把平台端线索池推进到“可切真实 API”的 adapter 准备态；不宣称真实联调完成，不改 API、企业端、小程序、shared-kernel、根依赖或 lockfile。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 保留集中 mock fixture 和 `leadPoolApi.list/detail` 页面调用边界，页面仍不直接 fetch。
   - 新增真实 API endpoint 守卫常量：
     - `GET /admin/application-leads`
     - `GET /admin/application-leads/:leadId`
   - 真实请求运行时拼为同源 `/api/v1/admin/application-leads`，继续复用平台端 `NEXT_PUBLIC_API_BASE_URL` 归一化和同源 rewrite 口径。
   - 新增 `NEXT_PUBLIC_LEAD_POOL_API_SOURCE=api` 开关；默认 `LEAD_POOL_DEFAULT_API_SOURCE = 'mock'`，避免 API 未集成时页面直接坏掉。
   - 新增 `{ success, data }` 响应解析、短中文系统错误、`x-admin-session-account-id` header 模式。
   - 新增 `ApplicationLeadDto` 最小兼容 DTO 与 `mapApplicationLeadForDisplay`，把求职者、企业、职位、状态、来源、最近更新时间、跟进/日志占位映射到当前 view model。
   - 隐私边界：真实 API 若返回明文手机号，只在 adapter 中脱敏；身份证号、残疾证号、私有附件 URL 不进入 view model；附件简历仅展示权限说明。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守住默认 mock、真实 endpoint、`/api/v1` base、提交式搜索、表格横向滚动、状态/来源映射。
   - 增加最小 API DTO 映射样例，验证明文手机号脱敏，证件号/私有附件 URL 不出现在页面 view model。
3. 未改动：
   - `leads-page.tsx` 未直接新增 fetch，继续只调用 adapter。
   - 未实现客服跟进、平台代录、领取/分配真实状态流转；这些仍等待公共底座/API 权限、状态历史和操作日志契约。

默认数据源与真实联调前置：

1. 默认数据源：`mock`，用于老梁集成前页面骨架预览。
2. 真实 API 切换方式：启动平台端时设置 `NEXT_PUBLIC_LEAD_POOL_API_SOURCE=api`；如需跨端口 API，可配 `NEXT_PUBLIC_API_BASE_URL`，否则走同源 `/api/v1` rewrite。
3. 真实联调前置：API 侧 `RESUME-LEAD-API-CONTRACT-01`（commit `e245d7e`）集成到主测环境后，重启 admin-web 服务，再验证 `/api/v1/admin/application-leads` 和 `/leads`。
4. 本轮未做浏览器真实 API 联调，不声明投递成功后平台线索可见已经端到端通过。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 12 http://127.0.0.1:3412/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/leads`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/leads` HTTP 200：通过，短 worktree 临时 dev server 端口 3412。

服务刷新：

1. 本轮改了线索池运行时 adapter 和 typecheck 守卫，已启动短 worktree admin-web dev server：`http://127.0.0.1:3412`。
2. `/leads` HTTP 200 已确认。
3. 完成探活后已停止本轮临时 dev server；老梁集成到主测试环境并切真实 API 时，需要重启主测试 admin-web 服务。

风险：

1. 真实 API DTO 目前按 `GET /api/v1/admin/application-leads`、`GET /api/v1/admin/application-leads/:leadId` 的读模型做最小兼容；如 API 最终字段名和本地 mapper 不一致，需要下一刀小修。
2. 线索状态、投递状态、跟进记录、操作日志、领取/分配/平台代录仍属于公共底座/API 主写能力，本轮不在平台端本地实现状态机。
3. API 未集成或未切 `NEXT_PUBLIC_LEAD_POOL_API_SOURCE=api` 时，页面仍展示 mock 骨架；这不是业务真实联调通过。

Git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`、`apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-LEAD-POOL-MOCK-01 平台端投递线索池 mock 骨架

任务：先做平台端“投递线索池”页面骨架和 mock 预览，不接真实 API，不碰企业端/API/小程序。工作目录为短 worktree：`.worktrees/codex/admin-lead-pool-mock-01`，基线 `main@80b5a67`。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 新增线索池本地 adapter 与集中 mock fixture。
   - 暴露 `leadPoolApi.list/detail`，页面只通过 adapter 读取数据，不在 TSX 中散落业务 mock rows。
   - 定义本轮展示 DTO：求职者、脱敏手机号、投递职位、企业、城市、线索状态、投递状态、来源、投递时间、最近更新时间、简历摘要、投递记录、跟进记录、操作日志。
   - 明确 `LEAD_POOL_API_SOURCE = 'mock'`，后续真实 API 接入前不调用 `/api/v1`。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 替换旧线索占位页为可预览列表。
   - 筛选区包含：求职者姓名/手机号、企业名称、职位名称、线索状态、城市、投递时间范围。
   - 搜索只在 Enter 或点击“查询”触发；重置清空条件并刷新 mock adapter。
   - 列表字段包含：求职者姓名、手机号脱敏、投递职位、企业名称、城市、当前状态、来源、投递时间、最近更新时间、操作。
   - 状态展示使用“彩色圆点 + 文案”，表格使用 `scroll.x` 支持窄屏内部横向滚动。
   - 右侧 Drawer 展示简历摘要、投递记录、企业/职位信息、跟进记录占位、操作日志占位。
   - 本轮只开放“查看”；客服跟进/平台代录按钮置灰，Drawer 底部保留禁用入口，不引入真实状态流转。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守住 mock-only、提交式搜索、表格横向滚动、状态映射、来源映射、脱敏手机号和附件简历权限说明。
4. `apps/admin-web/src/app/globals.css`
   - 增加线索筛选网格、详情 Drawer、纯文本标签、时间线样式和窄屏单列规则。
5. 未改动：
   - 菜单路由已存在 `/leads`，本轮未改 `admin-shell`。
   - 未改 API、企业端、小程序、shared-kernel、根依赖或 lockfile。

隐私边界：

1. 列表和详情只展示脱敏手机号，例如 `138****2468`。
2. 不展示身份证号、残疾证号、残疾证材料明文。
3. 附件简历只展示“已存储/需权限/未授权”的占位说明，不提供下载或明文文件信息。

公共底座/API 依赖：

1. 本轮新增的是平台端 mock 预览，不新增 shared-kernel 状态或权限。
2. 真实接入前需要小习/API 侧确认 DTO：
   - `leadId/applicationId/userId/companyId/jobId`
   - `candidateName/maskedMobile`
   - `jobTitle/companyName/city`
   - `deliveryStatus/leadStatus/source/currentStaff`
   - `appliedAt/updatedAt/nextFollowAt/timeoutType`
   - `resumeSummary`
   - `deliveryRecord/followRecords/operationLogs`
   - 分页包裹与筛选查询参数。
3. 真实代录、分配、催办必须走公共底座权限、状态历史和操作日志；本轮不在页面内实现状态机。

验证结果：

```bash
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 12 http://127.0.0.1:3411/leads
```

结果摘要：

1. 新短 worktree 首次 `admin-web typecheck` 因缺少 `@nuanyi/shared-kernel` 构建产物失败；已先跑 `pnpm --filter @nuanyi/shared-kernel build`。
2. `admin-web typecheck`：通过。
3. `admin-web lint`：通过。
4. `admin-web build`：通过；产物继续包含 `/leads`。
5. `/leads` HTTP 200：通过，短 worktree dev server 端口 3411。
6. `rg "fetch\\(|/api/v1|<Alert|Tag color|onPressEnter|onChange" apps/admin-web/src/features/platform-pages/leads ...`：未发现真实 API 调用、高亮 Alert 或列表状态 Tag；搜索入口仅通过 `onPressEnter`/查询按钮提交。

服务刷新：

1. 本轮改了页面、样式和路由下真实页面内容，已启动短 worktree admin-web dev server：`http://127.0.0.1:3411`。
2. `/leads` HTTP 200 已确认。
3. 完成后已停止本轮临时 dev server；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险：

1. 本轮是 mock 页面骨架，不等于真实 API 联调通过。
2. 线索状态、投递状态、权限码、代录动作、日志写入都需要后续进入 shared-kernel/API 契约；本轮只做展示映射和占位。
3. 没有做用户点击验收；只做代码、构建、HTTP 探活级确认。

下一刀建议：

1. `ADMIN-LEAD-POOL-API-PREP-01`：等 API 契约稳定后，把 `lead-pool-api.ts` 拆出真实 adapter 边界和分页 DTO。
2. `ADMIN-LEAD-POOL-ACTIONS-01`：在权限码、状态历史、操作日志 API 就绪后接客服领取/跟进/催办/代录。
3. `ADMIN-LEAD-POOL-E2E-01`：联通小程序投递成功生成线索、平台线索列表可见、详情日志一致。

Git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/leads/**`、`apps/admin-web/src/app/globals.css`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-AUDIT-REGRESSION-GUARDS-02 平台端审核回归守卫

任务：下一轮集成前，对职位发布审核和企业入驻审核关键页面行为补轻量守卫，防止旧长分支或 merge 把已修问题带回。工作目录为短 worktree：`.worktrees/codex/admin-audit-regression-guards-02`，基线 `main@397af66`。

发现并处理的回退：

1. 职位审核搜索即时过滤回退：
   - 主线 `job-audit-page.tsx` 仍用单个 `keyword` 状态，输入框 `onChange` 会立即影响 `visibleRows`。
   - 已改为 `draftKeyword/submittedKeyword`：输入只更新草稿；按 Enter 或点击“查询”才提交过滤；“重置”清空草稿和已提交关键字后刷新。
2. 企业入驻审核表横向滚动守卫缺失：
   - 主线 `company-audit-table.tsx` 缺少显式 `scroll.x`，只依赖全局 CSS 兜底，容易在窄屏被合并回退。
   - 已补 `COMPANY_AUDIT_TABLE_SCROLL_X = 1420` 并传给 AntD Table。

本轮守卫：

1. 职位发布审核：
   - `JOB_AUDIT_DEFAULT_TAB = 'pending'`，typecheck 防止默认 tab 变更。
   - `jobAuditTabs` 继续只允许 `pending/all/approved/rejected`，禁止“待人工复核”/`risk_review` tab。
   - `JOB_AUDIT_SEARCH_TRIGGER = 'submit'`，typecheck 防止搜索回到输入即过滤口径。
   - `JOB_AUDIT_STATUS_RENDER_MODE = 'dot_text'`，typecheck 防止列表状态回到多彩 Tag。
   - `JOB_AUDIT_TABLE_SCROLL_X = 1040`，typecheck 防止职位表窄屏横向滚动宽度被删小。
2. 企业入驻审核：
   - `companyOnboardingTabs` typecheck 继续只允许 `pending/all`，禁止恢复“已通过/已驳回”独立 tab。
   - `COMPANY_AUDIT_STATUS_RENDER_MODE = 'dot_text'`，typecheck 防止列表状态回到多彩 Tag。
   - `COMPANY_AUDIT_TABLE_SCROLL_X = 1420`，typecheck 防止企业入驻表缺少稳定横向滚动宽度。
   - 本轮不把企业入驻独立详情页改回右侧抽屉，继续保留此前用户要求的新开页面交互。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 搜索拆分为草稿/提交态。
   - 导出默认 tab 与搜索触发方式守卫常量。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 导出状态展示和横向滚动宽度守卫常量。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 增加默认 tab、搜索触发、状态展示、横向滚动守卫。
4. `apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx`
   - 补企业入驻表显式 `scroll.x`。
   - 导出状态展示和横向滚动宽度守卫常量。
5. `apps/admin-web/src/features/platform-pages/audit/audit.model.typecheck.ts`
   - 增加企业入驻 tab、状态展示、横向滚动守卫。
6. 未改动企业端、API、小程序、shared-kernel、根依赖或 lockfile。

验证结果：

```bash
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 10 http://127.0.0.1:3410/audit/job-postings
curl -I --max-time 10 http://127.0.0.1:3410/audit/company-onboarding
```

结果摘要：

1. 新短 worktree 首次 `admin-web typecheck` 因缺少 `@nuanyi/shared-kernel` 构建产物失败；已先跑 `pnpm --filter @nuanyi/shared-kernel build`。
2. `admin-web typecheck`：通过。
3. `admin-web lint`：通过。
4. `admin-web build`：通过；产物继续包含 `/audit/job-postings`、`/audit/company-onboarding` 和企业入驻详情动态路由。Next workspace root 推断 warning 仍存在，非阻断。
5. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。
6. `/audit/company-onboarding` HTTP 200：通过，短 worktree dev server 端口 3410。
7. `rg '<Alert|待人工复核|risk_review|Tag color' ...`：审核列表运行时代码无高亮 Alert、待人工复核 tab、risk_review tab 或列表多彩 Tag 回退。

服务刷新：

1. 本轮改了页面运行时代码与表格行为，属于需要重启/探活的变更。
2. 已在短 worktree 启动 admin-web dev server：`http://127.0.0.1:3410`。首次页面编译超过 5 秒探活窗口，服务日志返回 200；热编译后使用 10 秒窗口重试，两个目标页面均 HTTP 200。
3. 若老梁集成到主测试环境，需要重启主测试 admin-web 服务，避免旧 bundle 继续展示即时过滤或缺 scroll 的版本。

风险：

1. 本轮不做用户页面点击验收，只做代码、构建、HTTP 探活级确认。
2. typecheck 守卫是轻量常量/契约守卫，不能替代浏览器交互测试；后续若引入 Playwright，可覆盖搜索输入不即时过滤和表格内部横向滚动。
3. 企业入驻当前最新记录去重、历史日志完整性仍以 API 返回为准；平台端不做前端本地聚合。

Git 状态：本轮预期只包含上述 5 个 `apps/admin-web` 文件和 `docs/tasks/admin-web/task-handoff.md`。

## ADMIN-LIST-RESPONSIVE-SCROLL-01 平台端列表小屏横向滑动

任务：平台端小屏/窄屏预览时列表字段显示不完全，需要保留字段完整性并支持横向滑动；本轮只改平台端 `apps/admin-web`。

本轮改动：

1. `apps/admin-web/src/app/globals.css`
   - 在平台端 `.admin-page-fill` 范围内增加 AntD Table 通用兜底：
     - `.ant-table-wrapper { max-width: 100%; overflow-x: auto; }`
     - `.ant-table { min-width: max-content; }`
   - 规则只作用于平台端页面容器，避免为了小屏硬隐藏关键字段。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 将职位发布审核列表 `scroll.x` 从 `980` 调整为 `1040`，给职位名、企业、状态、提交时间、两行操作按钮留出稳定横向空间。
3. 用户现场复验补刀：
   - 截图显示横向滚动条出现在整页底部，不是表格内部；这不是单纯重启问题。
   - 追加 `.admin-content`、`.admin-main-stack`、`.admin-page-fill`、card/col/table wrapper 的 `min-width: 0` 和 overflow 约束。
   - `.admin-content` 改为 `overflow-x: hidden; overflow-y: auto;`，把横向滚动锁在 `.ant-table-wrapper` 内部。
   - `.admin-page-fill .ant-table` 使用 `min-width: 720px` 作为通用兜底，具体审核表仍以 AntD `scroll.x` 保留完整列宽。
4. 未改动：
   - 未改企业端、API、小程序、shared-kernel、根依赖或 lockfile。
   - 未回退系统错误 toast、状态“彩色圆点+文案”、真实 API adapter 等既有规则。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。

风险：

1. 本轮为平台端全局 CSS 兜底，会影响 `.admin-page-fill` 内所有 AntD Table 的横向滚动行为；这是预期内的通用列表交互。
2. 用户截图地址为 `127.0.0.1:3003`，而本 worktree 常用测试服务是 `127.0.0.1:3405`；如继续看 3003，需要确认该服务已重启并包含本 commit。
3. 企业端列表响应式不在本任务范围。

git 状态：本轮最新追加修正包含 `apps/admin-web/src/app/globals.css`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-AUDIT-DETAIL-FIELDS-04 平台端职位审核详情展示修复

任务：用户反馈职位审核详情企业名显示 URL 编码、薪资面议不明确、职位详情换行丢失；同时同职位多次提审/日志不全由 API 侧处理，平台端不做前端聚合。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 增加 `safelyDecodeDisplayText`，对 API 返回的 URI 编码企业名做安全 decode 兜底；decode 失败保持原文。
   - 列表 `companyName`、详情 `companyName`、日志 profile `companyName` 都走 decode 兜底。
   - 增加 `salaryNegotiable` 展示字段，兼容 `salaryMode/salary_mode === 'negotiable'`、`'面议'`、`salaryNegotiable/salary_negotiable/isSalaryNegotiable/is_salary_negotiable` 布尔字段，也兼容嵌套 `job` 字段。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 职位基础信息增加“是否薪资面议”。
   - 职位详情字段使用专用展示节点，保留原有换行。
3. `apps/admin-web/src/app/globals.css`
   - 新增 `.admin-job-content-text`，使用 `white-space: pre-wrap` 和 `word-break: break-word`，避免职位详情挤成一段或溢出。
4. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 增加 URI 编码企业名 decode 守卫。
   - 增加薪资面议映射守卫。
   - 增加日志 profile 企业名 decode 守卫。
5. 未改动：
   - 不改 API、企业端、小程序、shared-kernel、根依赖或 lockfile。
   - 不在前端按企业名+岗位名聚合同职位多次提审；列表 current audit、日志完整性继续以 API 返回为准。

前端兜底与 API 依赖：

1. 企业名称 decode 是前端展示兜底，最终仍应由 API 返回真实企业名。
2. 薪资面议字段已兼容多种旧/新字段名；最终以小习 API/shared-kernel 契约收口为准。
3. 同职位多次提审列表重复、日志不全是 API current audit/log 聚合问题，平台端本轮不做本地合并，避免遮蔽真实接口问题。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 如果 API 继续返回编码企业名，平台端能展示解码兜底，但源头仍需 API 修复。
2. 如果 API 最终采用不同薪资面议字段名，需要按最终 shared-kernel/API DTO 再收口。
3. 多次提审当前态与日志完整性依赖 API，不在前端聚合。

git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`、`apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`、`apps/admin-web/src/app/globals.css`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-SYSTEM-ERROR-TOAST-01 平台端系统错误 toast 化

任务：用户规则要求后续系统报错统一用 toast，不要高亮块；toast 文案自主定义且不泄露账号、密码、URL、token、后端原始错误。本轮只处理平台端审核相关系统/接口加载失败，不改企业端/API/小程序。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - 移除企业入驻审核列表加载失败的红色 `Alert`。
   - 列表加载失败 toast 固定为 `加载失败`；表格区域保留低噪音空态和普通“重新拉取”按钮。
   - 审核提交失败 toast 收敛为 `操作失败`、`任务不存在`、`状态已变化`，不透出后端原始错误。
2. `apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`
   - 移除企业入驻详情加载失败红色 `Alert`。
   - 详情加载失败 toast 固定为 `加载失败`；详情区域显示普通空态和“重新拉取”按钮。
   - 审核操作失败 toast 收敛为短文案，不透出后端原始错误。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 移除职位详情 Drawer 加载失败红色 `Alert`。
   - 列表、详情、日志加载失败统一 toast `加载失败`；详情失败保留普通空态和“重新拉取”。
   - 职位审核操作失败 toast 收敛为短文案。
4. `apps/admin-web/src/features/platform-pages/audit/company-audit-log-drawer.tsx`
   - 日志加载失败不再显示红色 `Alert`，改为普通空态 `日志加载失败`。
5. `apps/admin-web/src/features/platform-pages/audit/job-audit-log-drawer.tsx`
   - 日志加载失败不再显示红色 `Alert`，改为普通空态 `日志加载失败`。
6. 未改动：
   - 未恢复 mock。
   - 未改 API adapter 契约。
   - 未触碰企业端、API、小程序、shared-kernel、根依赖或 lockfile。

toast 文案约定：

1. 系统/接口加载失败：`加载失败`。
2. 审核操作失败：`操作失败`。
3. 任务不存在：`任务不存在`。
4. 旧任务/状态冲突：`状态已变化`。
5. 不在 toast 中展示后端原始 message、URL、账号、密码、token。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/company-onboarding
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/company-onboarding`、`/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/company-onboarding` HTTP 200：通过，短 worktree dev server 端口 3410。
5. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 本轮只覆盖平台端审核相关页面和日志 Drawer；`dashboard/risk/settings` 等早期骨架 mock 页面如进入真实验收，需要单独收口。
2. 业务成功/驳回结果提示保留原文案；本轮只处理系统错误/接口失败类。
3. 错误详情不再显性展示给用户，后续如需排障应走日志/监控，不应把原始错误暴露到页面。

git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/company-audit-log-drawer.tsx`、`apps/admin-web/src/features/platform-pages/audit/job-audit-log-drawer.tsx`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-AUDIT-ERROR-UX-01 平台端去掉职位审核页高亮错误提示

任务：用户反馈职位发布审核页 API 不可用时出现黄色/警告高亮提示块，要求去掉；本轮只处理平台端职位审核页错误展示，不改 adapter、不恢复 mock。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 移除列表上方 `Alert type="warning"` 高亮块。
   - 移除“职位发布审核接口待联调”标题文案。
   - API 不可用/500 时，列表区域仅通过表格空态展示低噪音文案“职位审核接口未返回可展示任务”。
   - 保留普通“重新拉取”按钮，放在空态内，不使用高亮警告块。
2. 未改动：
   - 未改 `job-audit-api.ts` 真实 API adapter。
   - 未恢复职位审核 mock。
   - 未触碰企业端、API、小程序、shared-kernel、根依赖或 lockfile。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. API 不可用时页面仍会显示空态和重试按钮，但不再额外展示高亮错误块；具体接口错误详情不在页面显性展开。
2. 详情 Drawer 的详情加载失败仍保留 `Alert type="error"`，本轮只去掉列表上方黄色/警告提示块。
3. 本轮只处理平台端职位审核页；企业端不在范围。

git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-GLOBAL-LIST-API-CLEANUP-01 平台端列表响应式/API 模式收口

任务：用户反馈小屏表格字段被压缩、职位/入驻审核 mock 会干扰真实 API 验收、搜索输入时不应立即过滤。本轮只处理平台端 `apps/admin-web`，不改企业端/API/小程序/shared-kernel，企业端操作按钮两列布局由小蒋处理。

本轮改动：

1. 表格横向滚动：
   - `apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx` 增加 AntD Table `scroll={{ x: 1420 }}`。
   - `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx` 增加 AntD Table `scroll={{ x: 980 }}`。
   - 口径：平台端审核业务列表在窄屏不再强行压缩字段，保留横向滑动能力。
2. 职位审核 API 模式收口：
   - `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts` 移除运行时 `mockJobAuditTasks`、`NEXT_PUBLIC_JOB_AUDIT_API_SOURCE` 开关和 mock list/detail/review/logs 分支。
   - 职位审核列表、详情、通过、驳回、日志分页现在默认只走真实 `/api/v1/admin/job-posting-audit-tasks` adapter。
   - API 不可用或返回异常时，页面展示中文错误/空态，不再回退展示本地职位审核假数据。
3. 企业入驻审核 API 模式复核：
   - `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts` 已经是 `/api/v1/admin/audit-tasks?type=company_onboarding` 真实 adapter 主链路，本轮未恢复任何本地审核 mock。
   - `apps/admin-web/src/features/platform-pages/audit/audit.model.typecheck.ts` 中的 `fixtureRows` 仅用于 typecheck/契约守卫，不参与页面运行时。
4. 搜索触发规则：
   - `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx` 将职位审核搜索拆为 `draftKeyword` 和 `submittedKeyword`。
   - 输入框 `onChange` 只更新草稿；按回车或点“查询”才提交过滤；“重置”清空草稿和已提交条件并刷新。
   - 企业入驻审核页已使用 URL 查询态和草稿搜索，输入不会直接过滤，本轮复核后无需改动。
5. mock 清理边界：
   - 保留登录 P0 mock 入口和 session 边界，不误删登录开发能力。
   - 保留 typecheck/test 样例数据；这些样例不作为页面运行时数据源。
   - `dashboard/risk/settings` 仍有后台骨架展示型 mock 文案，不属于本轮职位/入驻/审核验收主链路；后续若这些模块进入真实验收，应单独收口。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/company-onboarding`、`/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。

风险：

1. 职位审核已不再支持 mock fallback；本地测试必须启动 API，或通过 admin-web 同源 rewrite 访问 API，否则列表会显示接口错误/空态。
2. 职位审核搜索当前仍是“提交后前端过滤已返回列表”；如果 API 后续增加关键字查询参数，需要在 adapter query 中补齐 server-side search。
3. 本轮只处理平台端；企业端小屏表格横向滚动、搜索触发和操作按钮布局不在本 worktree 修改范围。
4. `dashboard/risk/settings` 仍是早期平台骨架 mock，不应作为审核真实 API 验收页面使用。

git 状态：本轮预期只包含 `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`、`apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx`、`apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-API-RECEIVE-CHECK-01 平台端职位审核接收侧待命复核

任务：用户反馈企业端新增职位并提交审核后，平台端没有收到审核消息；本轮只检查平台端接收侧 adapter/env/mapper，不扩大页面改造，不改企业端/API/小程序。

检查结论：

1. 平台端职位审核 adapter 真实 API 开关仍为 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api`。
   - 未设置该变量或值不是 `api` 时，`jobAuditApi` 默认使用 adapter mock 数据；这会导致平台端看不到企业端真实提交的新职位。
2. 平台端职位审核真实 API 路径为：
   - `GET /api/v1/admin/job-posting-audit-tasks`
   - `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId`
   - `POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews`
   - `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs?page=1&pageSize=10`
3. 列表 tab 参数当前为：
   - `待审核 -> status=pending_audit`
   - `待人工复核 -> status=risk_review`
   - `已通过 -> status=approved`
   - `已驳回 -> status=audit_rejected`
   - `全部 -> 不带 status`
4. response mapper 当前按 `{ success, data }` 包裹读取，列表读取 `data.items`，日志分页兼容 `totalItems` 和 `total`。
5. 本 worktree 的 `apps/api` 当前没有职位审核 controller/DTO 源码，只有企业入驻 API 与 domain module 骨架；无法在本地源码层复核小习最新职位审核 DTO。当前平台端以既有 CR02/CR03 的 typecheck 样例守卫 `title/status/latestUpdatedAt`、详情字段、日志 `profile.title`。
6. base URL：
   - 默认空 base 时走同源 `/api/v1/...`，由 `apps/admin-web/next.config.ts` rewrite 到 `http://127.0.0.1:3001/api/:path*`。
   - 显式 base 当前读取 `NEXT_PUBLIC_API_BASE_URL`。企业端另兼容 `NEXT_PUBLIC_NUANYI_API_BASE_URL`，平台职位 adapter 本轮未改代码，建议后续若统一 env 名再补该兼容。

职位字段规则 v1：

1. 职位标题：14 个字以内。
2. 职位详情：富文本，按纯文本长度 5000 字以内；平台端展示时必须做富文本安全渲染，不直接信任 HTML。
3. 详细地址：30 字以内。
4. 无障碍适配：最多 3 个标签；单个标签 6 个字以内。
5. 薪资范围：最低 0、最高 100000 元；支持“面议”，面议时不要求最低/最高薪资。
6. 审核驳回原因、备注、日志原因：100 字以内。
7. 福利待遇、工作时间、岗位标签、招聘人数：后续再定；平台端后续展示和驳回规则不要抢先自定义口径。

平台端真实联调启动建议：

```bash
NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api pnpm --filter @nuanyi/admin-web dev -- --hostname 127.0.0.1 --port 3405
```

如需要跨端口直连 API，可同时设置：

```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3001
```

更推荐不设 `NEXT_PUBLIC_API_BASE_URL`，让浏览器请求同源 `/api/v1/...` 并通过 Next rewrite 转发，避免 CORS 干扰。修改 env 后必须重启 admin-web dev server。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 当前平台端默认 mock 模式，若测试环境未设置 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api`，平台职位审核列表不会接收企业端真实提交。
2. 本 worktree 缺少小习最新职位审核 API 源码，无法确认 API 是否已落 `GET /api/v1/admin/job-posting-audit-tasks`；若 API 实际 DTO/参数变化，需要小习 handoff 后再做最小 adapter 修正。
3. 企业端新增职位是否真实提交到 API 不在本轮范围；组长当前怀疑企业端仍跑 mock adapter，需要企业端/API 侧复核。
4. 本轮未改代码，因此无需 commit；未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前 worktree 干净，基线 `1074ba0`。
2. 本轮仅更新 `docs/tasks/admin-web/task-handoff.md` 记录接收侧检查结果；无代码改动。

## ADMIN-JOB-DETAIL-FIELDS-03 职位详情审核信息提前

任务：用户反馈职位详情内容可能很长，`审核信息` 放在底部不利于审核判断；本轮将 `审核信息` 提到 `职位基础信息` 上方。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 调整 `jobDetailSections` 顺序：`审核信息` → `职位基础信息` → `地址信息` → `职位内容`。
   - 不改字段契约、adapter、审核动作和 Drawer footer 交互。
2. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮排序小修、验证、风险和 git 状态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 本轮仅调整展示顺序，不改真实 API/adapter 字段映射。
2. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前 worktree 干净，基线 `0d5b453`。
2. 本轮计划提交文件仅限 `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-DETAIL-FIELDS-02 职位详情冗余字段移除

任务：用户截图反馈职位审核详情 Drawer 中 `企业资料`、`招聘人数`、`纬度`、`经度` 和 `岗位标签` 不应展示；岗位标签与无障碍适配重复，本轮只保留 `无障碍适配`。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 从 `JobAuditDetail`、真实 DTO 兼容字段、mock fixture 和 display mapper 中移除 `companyInfo`、`headcount`、`latitude`、`longitude`、`jobTags`。
   - 保留企业名称、职位名称、经验要求、学历要求、最低薪资、最高薪资、工作城市、详细地址、无障碍适配、职位详情和审核侧必要字段。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - Drawer 详情配置去掉 `企业资料`、`招聘人数`、`纬度`、`经度`、`岗位标签` 展示。
   - 职位内容区仅保留 `无障碍适配` 和 `职位详情`。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 同步移除冗余字段断言，继续守卫发布职位核心字段映射。
4. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮用户反馈、验证、风险和 git 状态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 当前仍默认使用 adapter mock 数据；真实 API 可继续返回被移除字段，但平台端详情不再消费或展示。
2. 若后续产品确认招聘人数、经纬度或岗位标签需要回到平台审核详情，应重新按字段契约恢复，而不是在页面临时塞字段。
3. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前 worktree 干净，基线 `82cb1af`。
2. 本轮计划提交文件仅限 `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`、`apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-DETAIL-FIELDS-01 职位审核详情字段对齐企业端发布表单

任务：用户反馈平台端“查看职位详情” Drawer 展示信息必须和企业端“发布职位”表单一致，并额外展示企业名称；审核状态、上架状态等审核侧字段可以保留，但不能挤掉企业端发布字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 扩展 `JobAuditDetail`，补齐企业端发布职位字段：企业名称、职位名称、经验要求、学历要求、最低薪资、最高薪资、招聘人数、工作省/市/区、详细地址、无障碍适配、岗位标签、职位详情。
   - 后续 `ADMIN-JOB-DETAIL-FIELDS-02` 已按用户反馈移除 `招聘人数`、`岗位标签` 等冗余字段展示和消费。
   - 扩展真实 API DTO 兼容映射：同时兼容 camelCase、snake_case、顶层字段与 `job` 嵌套字段。
   - mock adapter fixture 补齐同一批发布职位字段；页面仍只通过 adapter 读取，不直接写 fixture。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - “查看职位详情” Drawer 从窄表格 `Descriptions` 改为与平台详情页一致的卡片分组 + 两列字段网格。
   - 分组为：职位基础信息、地址信息、职位内容、审核信息。
   - Drawer 仍保持右侧浮层，底部通过/驳回按钮固定居中。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 增加职位详情 DTO 映射样例，守卫经验、学历、薪资、招聘人数、工作城市、无障碍标签等字段映射。
   - 后续 `ADMIN-JOB-DETAIL-FIELDS-02` 已同步收窄为守卫当前保留字段。
4. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮字段对齐、验证、风险和 git 状态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 当前仍默认使用 adapter mock 数据；真实 API 模式虽已做 camelCase/snake_case/嵌套兼容，但尚未浏览器联调真实职位详情 DTO。
2. 如果小习后续 shared-kernel/API 对职位字段命名再调整，需要同步更新 `job-audit-api.ts` 的 adapter 映射和 `job-audit.typecheck.ts` 守卫。
3. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前 worktree 干净，基线 `3a4c2df`。
2. 本轮计划提交文件仅限 `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`、`apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`、`apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-DEV-OVERLAY-HIDE-01 平台端测试环境隐藏 Next dev issue 浮标

任务：用户截图反馈左下角再次出现 `1 Issue` 浮标；该浮标来自 Next dev overlay，不属于平台端业务 UI。为避免用户测试误判，先单独收口隐藏。

本轮改动：

1. `apps/admin-web/src/app/globals.css`
   - 增加 `nextjs-portal`、`nextjs-toast`、`nextjs-static-indicator-toast-wrapper` 隐藏规则。
   - 保留 Next dev overlay 的终端错误输出和页面业务错误展示，不改变业务逻辑。
2. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮小修、验证、风险和 git 状态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 本轮隐藏的是开发模式浮标，不修复触发 issue 的后端/API 500 根因；业务错误仍应通过页面 Alert 或接口联调继续处理。
2. 该规则只影响本地/测试开发 UI，不改生产业务逻辑。
3. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前仅 `apps/admin-web/src/app/globals.css` 未提交，无其他意外改动。
2. 本轮提交文件计划为 `apps/admin-web/src/app/globals.css`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-SHELL-SIDEBAR-FIX-01 平台端 sidebar 固定小修

任务：按用户反馈统一企业端/平台端后台菜单交互，页面内容滚动时左侧菜单固定占满视口高度，并移除底部/头部无功能装饰 icon。

本轮改动：

1. `apps/admin-web/src/features/admin-shell.tsx`
   - 移除 Header 右侧无实际折叠菜单逻辑的 `MenuFoldOutlined` icon 按钮，避免出现不明 icon。
   - 保留通知、平台管理员、退出等必要账号/状态入口。
2. `apps/admin-web/src/app/globals.css`
   - `.admin-shell` 固定为视口高并隐藏外层滚动。
   - `.admin-sider` 固定占满 `100vh`，菜单区域内部可滚动。
   - `.admin-content` 作为页面内容滚动容器，避免内容滚动带动 sidebar。
   - 移动端保留单列布局，取消固定 sidebar，避免小屏横向/高度异常。
3. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮改动、验证、风险和 git 状态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl -I --max-time 5 http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
4. `/audit/job-postings` HTTP 200：通过，短 worktree dev server 端口 3410。

风险：

1. 本轮未做浏览器截图比对，sidebar 固定效果仍需用户在长页面中目测确认。
2. 若后续真的要做折叠菜单，需要单独实现 collapsed 状态；本轮按“去掉不明 icon”处理。
3. 未改职位审核业务逻辑、API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前 worktree 干净，当前基线 `dfc6aec`。
2. 本轮计划提交文件仅限 `apps/admin-web/src/features/admin-shell.tsx`、`apps/admin-web/src/app/globals.css`、`docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-LIST-UI-02 职位审核列表 UI 小刀优化

任务：按用户截图优化平台端职位发布审核列表展示、状态筛选和查看交互，不改 API/企业端/小程序/shared-kernel。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 审核状态由 AntD 多彩 Tag 改为“彩色圆点 + 文案”的纯文本展示，保留状态文字，不只靠颜色表达。
   - 列表隐藏 `上下架状态`、`风控结果` 两列；表头保留职位名称、企业、审核状态、提交时间、操作。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 页面内容区去掉标题、说明和右上角“重新拉取”按钮。
   - 新增状态 Tabs：`待审核`、`全部`、`待人工复核`、`已通过`、`已驳回`；默认选中 `待审核`。
   - Tab 切换通过 `jobAuditApi.list({ tab })` 重新拉取 adapter 数据；查询/重置仍保留刷新能力。
   - “查看”交互从 Modal 改为右侧 Drawer；Drawer footer 固定显示居中的“通过/驳回”按钮。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 新增 `JobAuditTabKey` 和 adapter list 查询参数。
   - mock 模式按 tab 过滤并保留模拟加载；真实 API 模式暂按 `status=pending_audit/audit_rejected/approved/risk_review` 查询参数预留切换点。
4. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 增加职位审核 tab key 的本地契约守卫，确认包含 `全部`。
5. `apps/admin-web/src/app/globals.css`
   - 增加状态圆点、职位详情 Drawer body/footer 和居中按钮样式。
6. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮 UI 小修、验证、风险和 git 状态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。

风险：

1. 本轮未启动浏览器截图验收，页面点击测试仍需用户或后续 E2E 验证。
2. 真实 API 的职位审核状态查询参数最终名称/取值仍待小习接口确认；当前平台端已通过 adapter 统一预留，不在页面散写请求。
3. 详情 Drawer 内仍展示上下架状态和风控结果；本轮用户要求是列表隐藏，详情未改。
4. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

git 状态：

1. 开工前 worktree 干净，当前基线 `38cfad9`。
2. 本轮计划提交文件仅限 `apps/admin-web/**` 和 `docs/tasks/admin-web/task-handoff.md`。

## ADMIN-JOB-MOCK-PAGE-01-CR03 职位审核日志 profile.title 映射修正

任务：按老梁 CR03 修正职位审核日志 profile 字段映射，避免真实 API 返回 `profile.title` 时日志抽屉顶部“职位名称”显示 `-`。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - `JobPostingAuditLogDetailDto.profile` 兼容 `title?: string`。
   - `mapJobPostingAuditLogForDisplay` 将 `profile.title ?? profile.jobTitle` 映射为页面 `profile.jobTitle`，保留 mock 旧 `jobTitle` 兼容。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 日志样例改用真实 API `profile.title`，增加映射后 `mappedLogs.profile.jobTitle` 断言。
3. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮 CR03 小修、验证和真实 API 仍未浏览器联调风险。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
```

结果摘要：

1. `admin-web typecheck`：通过。
2. 本轮只改日志 DTO/profile 映射和 typecheck 样例，未跑 lint/build。

风险：

1. 本轮未启动 API 做真实日志抽屉浏览器联调。
2. mock 页面验收仍不等于真实 API 联调通过；真实联调需设置 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api` 并验证日志 profile、日志分页、列表/详情/审核动作。
3. 未改 UI、API、企业端、小程序、shared-kernel、根依赖、lockfile。

## ADMIN-JOB-MOCK-PAGE-01-CR02 职位审核真实 API DTO 映射修正

任务：按老梁 CR 修正职位审核 adapter 的真实 API DTO 映射，避免真实 API 模式下字段名、状态枚举和日志分页解析继续沿用 mock 页面口径。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 将真实列表 DTO 明确为 `title`、`status`、`latestUpdatedAt` 口径，页面展示仍由 adapter 映射成 `jobTitle`、`auditStatus`、格式化时间。
   - 将 API 职位状态 `pending_audit`、`audit_rejected`、`approved`、`published` 映射到页面使用的 shared-kernel `AuditStatus`，页面不直接感知 API 原始 `JobStatus`。
   - 详情 DTO 支持当前 API 返回的扁平 `JobPostingDto` 字段：`title`、`description`、`address`、`latitude`、`longitude`、`companyName`，同时保留 mock 旧嵌套字段兼容。
   - 日志分页兼容 API 的 `pagination.totalItems/totalPages`，并保留 mock 旧 `total` 读取。
   - mock fixture 补齐 `title` 字段，仍保留 `jobTitle` 作为页面 mock 兼容字段。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 在原有端点路径守卫基础上，新增最小真实 API DTO 映射样例：
     - `title -> jobTitle`
     - `pending_audit -> AuditStatus.PlatformPending`
     - 扁平 `description/address/latitude/longitude -> 详情展示字段`
     - `pagination.totalItems -> 日志分页 total`
3. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮 CR02 修正、验证和真实 API 仍未浏览器联调风险。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。

风险：

1. 本轮修正真实 API DTO 映射和编译期守卫，但没有启动 API 做浏览器真实联调。
2. mock 页面验收仍不等于真实 API 联调通过；真实联调需设置 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api`，启动 API 后验证列表、详情、通过、驳回、日志分页和 409。
3. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

## ADMIN-JOB-MOCK-PAGE-01-CR01 职位审核真实 API 路径修正

任务：按老梁 CR 修正职位审核 adapter 真实 API 路径，避免 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api` 时继续请求企业入驻通用审核路径。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 将真实 API 端点从 `/api/v1/admin/audit-tasks?type=job_posting` 和 `/api/v1/admin/audit-tasks/:auditTaskId/...` 改为小习当前控制器口径：
     - `GET /api/v1/admin/job-posting-audit-tasks`
     - `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId`
     - `POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews`
     - `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs`
   - mock 默认模式保持不变，页面仍只通过 adapter 调用。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 同步收紧守卫为 `job-posting-audit-tasks` 路径。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 页面说明文案改为“当前默认使用 adapter mock 数据，后续可切真实 API”，避免误导用户以为当前已走真实接口。
4. `docs/tasks/admin-web/task-handoff.md`
   - 同步真实 API 切换说明和测试前置路径。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物继续包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。

风险：

1. 本轮只修平台端真实 API 路径，不验证 API 真实返回结构。
2. mock 页面验收仍不等于真实 API 联调通过；真实联调需设置 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api` 并启动 API 后验证列表、详情、通过、驳回、日志分页和 409。
3. 未改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

## ADMIN-JOB-MOCK-PAGE-01 职位发布审核 mock 页面验收版

任务：在平台端审核中心新增“职位发布审核”入口和可页面测试的 mock 审核页；mock 数据只能位于 adapter/dev fixture 层，页面组件不能直连 fixture。

本轮改动：

1. `apps/admin-web/src/features/admin-shell.tsx`
   - 审核中心新增二级菜单“职位发布审核”。
   - 路由元信息、面包屑和菜单选中态接入 `/audit/job-postings`。
2. `apps/admin-web/src/app/audit/job-postings/page.tsx`
   - 新增职位发布审核页面路由。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts`
   - 新增职位审核 adapter 边界：列表、详情、通过、驳回、日志分页。
   - 默认使用 adapter 内 mock 数据，覆盖待审核、风控复核、已通过、已驳回、状态已变化/409 演示。
   - 预留真实 API 切换点：`NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api` 时走 `/api/v1/admin/job-posting-audit-tasks`、详情、reviews、logs。
   - 状态复用 shared-kernel `AuditType.JobPosting` 和 `AuditStatus`，未新增 shared-kernel 状态或 DTO。
4. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 新增职位审核页面：搜索/重置、列表、详情浮层、通过、驳回、日志浮层、日志分页。
   - 通过/驳回后刷新列表；驳回原因必填且 100 字以内。
   - 409/状态已变化展示中文提示并刷新列表。
5. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 列表字段：职位名称、企业、审核状态、上下架状态、提交时间、风控结果、操作。
6. `apps/admin-web/src/features/platform-pages/audit/job-audit-log-drawer.tsx`
   - 右侧日志浮层，默认 `page=1&pageSize=10`，支持分页、空态、错误态、loading。
7. `apps/admin-web/src/features/platform-pages/audit/job-audit.typecheck.ts`
   - 守卫职位审核端点模板和 `AuditType.JobPosting`，避免端点漂移。
8. `apps/admin-web/src/features/platform-pages/index.ts`
   - 导出 `JobAuditPage`。
9. `apps/admin-web/src/features/admin-shell.route-matrix.typecheck.ts`
   - 路由矩阵加入 `/audit/job-postings`。

mock 边界：

1. mock 数据只在 `job-audit-api.ts` 的 adapter/dev fixture 层；页面只调用 `jobAuditApi`。
2. 本轮是页面交互验收版，不代表真实 API 联调通过。
3. 真实 API 稳定后，需要将 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api` 作为联调开关，并以小习最终 DTO 替换端内镜像类型。
4. 当前没有修改 API、企业端、小程序、shared-kernel、根依赖、lockfile。

验证结果：

```bash
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
curl --connect-timeout 5 -I http://127.0.0.1:3405/audit/job-postings
```

结果摘要：

1. `shared-kernel build`：通过。新 worktree 首次验证前需生成 shared-kernel dist。
2. `admin-web typecheck`：通过。
3. `admin-web lint`：通过。
4. `admin-web build`：通过；产物包含 `/audit/job-postings`。Next workspace root 推断 warning 仍存在，非阻断。
5. 本地 dev server 固定 3405 启动后，`/audit/job-postings` 返回 HTTP 200；验证后已停止服务。

页面测试地址准备条件：

1. 启动平台端：`pnpm --filter @nuanyi/admin-web dev -- -p 3405`。
2. 打开 `http://127.0.0.1:3405/audit/job-postings`。
3. 默认 mock 模式不依赖 API；若设置 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api`，则必须先启动 API 并确认 `/api/v1/admin/job-posting-audit-tasks` 可用。

风险和未完成事项：

1. 职位审核真实 API/DTO/RBAC/session 尚未稳定，本轮不宣称真实联调完成。
2. 当前 mock 状态变化只用于页面验收；真实当前态列表、历史日志、409 冲突和操作日志以 API 后续实现为准。
3. 职位详情字段只覆盖当前 PRD 明确要求：职位内容、职位工作地址、经纬度、企业信息、风控结果、历史审核记录；工作时间、福利待遇仍是字段字典中的待确认项。
4. 后续真实联调需补：API 启动、列表/详情/logs/reviews 端到端、状态已变化 409、操作后刷新、日志分页。

git 状态：

1. 开工前分支 `codex/admin-job-flow` 干净。
2. 本轮只改 `apps/admin-web/**` 和 `docs/tasks/admin-web/task-handoff.md`。

## ADMIN-COMPANY-ONBOARDING-E2E-01 端点守卫收紧与接口级复验准备

任务：老梁已将 `396dc4c` cherry-pick 到主集成为 `d12c1f2`；本轮不改主测试环境，不给用户测试地址，只先收紧平台端端点守卫，并准备 API 启动后的接口级复验清单。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/audit.model.typecheck.ts`
   - 将端点守卫从 `includes('/api/v1/admin/audit-tasks')` 收紧为完整模板等值校验。
   - 当前守卫覆盖：
     - `GET /api/v1/admin/audit-tasks?type=company_onboarding`
     - `GET /api/v1/admin/audit-tasks/:auditTaskId`
     - `POST /api/v1/admin/audit-tasks/:auditTaskId/reviews`
     - `GET /api/v1/admin/audit-tasks/:auditTaskId/logs`
   - 目的：避免未来出现 `/api/v1/admin/audit-tasks-old`、重复拼接、缺少 `type=company_onboarding` 或错误 method/path 仍误通过。
2. `docs/tasks/admin-web/task-handoff.md`
   - 更新本轮双轨准备状态、接口级复验清单、验证和风险。

接口级复验清单（待 API 启动后执行，不在本轮伪造结果）：

1. API 可达性：
   - 直接请求 API：`GET /api/v1/admin/audit-tasks?type=company_onboarding` 返回 `{ success, data: { items, pagination } }`。
   - admin-web 同源代理请求同一路径返回同等结构。
2. 列表：
   - 列表只展示 `adminMobile + unifiedSocialCreditCode + companyName` 唯一性下的当前最新审核记录。
   - 列表按最近更新时间倒序。
   - 空数据时展示空态，不展示过期详情 404 或列表失败 Alert。
3. 详情：
   - `GET /api/v1/admin/audit-tasks/:auditTaskId` 返回完整 `company` 对象。
   - 平台详情页展示企业 Logo、企业全称、企业简称、法人姓名、统一社会信用代码、行业、企业性质/形式、注册地址、无障碍办公标签、招聘联系人、招聘联系人手机号、联系座机号、微信号、联系邮箱、营业执照。
4. 日志分页：
   - `GET /api/v1/admin/audit-tasks/:auditTaskId/logs?page=1&pageSize=10` 返回 `{ success, data: { profile, logs, pagination } }`。
   - 日志抽屉默认 `page=1&pageSize=10`，翻页继续请求真实接口。
   - 历史提交、平台审核通过、平台审核驳回只在日志中展示，不回流到列表多行。
5. 审核通过：
   - 列表页通过成功后刷新列表。
   - 详情页通过成功后返回列表并刷新。
   - 已通过状态不可重复通过。
6. 审核驳回：
   - 驳回原因必填且 100 字以内。
   - 列表页驳回成功后刷新列表。
   - 详情页驳回成功后返回列表并刷新。
   - 驳回态允许当前最新记录再次通过。
7. 409 中文提示：
   - 使用旧 `auditTaskId` 审核时，API 返回 409。
   - 列表页展示中文提示并刷新列表。
   - 详情页展示中文提示后返回列表，不停留在可继续操作旧状态。

验证结果：

```bash
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

结果摘要：

1. `shared-kernel build`：通过。
2. `admin-web typecheck`：通过。
3. `admin-web lint`：通过。
4. `admin-web build`：通过；产物包含 `/audit/company-onboarding` 和 `/audit/company-onboarding/[auditTaskId]`。Next 仍有 workspace root 推断 warning，非阻断。

风险：

1. 本轮只做端点守卫小修和 E2E 清单准备，不启动主测试环境，不给用户测试地址。
2. 接口级 E2E 依赖 API 启动和至少一条企业入驻审核测试数据；没有数据时不能宣称列表当前态、日志历史或 409 已完成。
3. 给用户测试地址前必须确认 admin-web 服务已启动、页面非 404/500、`/api/v1/admin/audit-tasks?type=company_onboarding` 或同源代理可用。

## ADMIN-INTEGRATION-SLICE-01 平台端可集成 hunk 清单生成

任务：在干净 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-onboarding-closeout` 上复核企业入驻审核收尾切片，不整分支 merge，不从旧 worktree 整目录复制。

本轮结论：

1. 新 worktree 状态：
   - 分支：`codex/admin-onboarding-closeout`。
   - 基线：`a932bac test(api): cover company onboarding current guard`。
   - 开工前 `git status --short --branch` 干净。
2. 已在新 worktree 确认存在的企业入驻收尾能力：
   - 二级入口：`apps/admin-web/src/features/admin-shell.tsx` 中审核中心保留“企业入驻审核”，动态详情路由仍选中该菜单。
   - 列表页：`apps/admin-web/src/features/platform-pages/audit/audit-page.tsx` 走真实 adapter 拉列表，保留 `待审核 / 全部`，操作后刷新列表。
   - 列表操作：`apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx` 保留“查看/日志”第一行、“通过/驳回”第二行；查看进入独立详情页。
   - 详情页：`apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx` 已是独立页面，底部固定操作条；通过/驳回成功后返回列表；409 中文提示后返回列表。
   - 日志：`apps/admin-web/src/features/platform-pages/audit/company-audit-log-drawer.tsx` 走真实 logs adapter，带分页，默认 `page=1&pageSize=10`，保留 loading/error/empty。
   - 字段/状态：`apps/admin-web/src/features/platform-pages/audit/audit.model.tsx` 复用 shared-kernel `AuditStatus`，详情字段包含企业 Logo、法人、联系座机号、招聘联系人手机号、微信号、邮箱、营业执照等口径。
3. 与旧只读 worktree 对比：
   - 新 worktree 不缺旧 worktree 的企业入驻关键收尾能力。
   - 新 worktree 比旧 worktree多了 URL 查询态、自定义状态 tab、日志抽屉展示样式和操作列两行样式，可保留。
   - 发现新 worktree adapter 路径偏成 `/api/admin/...`，与 `docs/lead/company-onboarding-review-flow.md` 的 `/api/v1/admin/...` 契约不一致。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts`
   - 将 list/detail/review/logs 的端点声明和运行时请求从 `/api/admin/audit-tasks...` 统一改回 `/api/v1/admin/audit-tasks...`。
   - 保持 `{ success, data }` 响应包裹解析、`x-admin-session-account-id` header 注入、body 不写 `reviewerId`。
2. `apps/admin-web/src/features/platform-pages/audit/audit.model.typecheck.ts`
   - 增加端点契约守卫，要求 `companyOnboardingApiEndpoints` 保持 `/api/v1/admin/audit-tasks` 前缀，防止后续再漂移。
3. `docs/tasks/admin-web/task-handoff.md`
   - 更新本轮判断、改动、验证、风险和 git 状态。

可集成 hunk 清单：

1. 本轮必须集成：
   - `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts`
   - `apps/admin-web/src/features/platform-pages/audit/audit.model.typecheck.ts`
   - `docs/tasks/admin-web/task-handoff.md`
2. 已在新 worktree 中具备、无需从旧脏 worktree 整目录迁移：
   - `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - `apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx`
   - `apps/admin-web/src/features/platform-pages/audit/company-audit-log-drawer.tsx`
   - `apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`
   - `apps/admin-web/src/features/platform-pages/audit/use-company-onboarding-audit.ts`
   - `apps/admin-web/src/features/platform-pages/audit/audit.model.tsx`
   - `apps/admin-web/src/app/audit/company-onboarding/[auditTaskId]/page.tsx`
   - `apps/admin-web/src/features/admin-shell.tsx`
3. 禁止混入：
   - API、企业端、小程序、shared-kernel、根依赖、lockfile。
   - 旧脏 worktree `/Users/hada6/.codex/worktrees/6fd7/MVP` 的整目录复制或整分支 merge。

验证结果：

```bash
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
```

结果摘要：

1. `shared-kernel build`：通过。新 worktree 首次验证前需要生成 `@nuanyi/shared-kernel` 的 `dist` 类型入口，否则 admin-web typecheck 会报找不到模块。
2. `admin-web typecheck`：通过。
3. `admin-web lint`：通过。
4. `admin-web build`：通过；产物包含 `/audit/company-onboarding` 和 `/audit/company-onboarding/[auditTaskId]`。Next 有 workspace root 推断 warning，非阻断。

风险：

1. 本轮没有启动浏览器服务，也没有给测试地址；按规则如需给地址，后续必须先启动 admin-web 并确认页面非 404/500。
2. API E2E 未在本轮完成；仍需下一步 `ADMIN-API-E2E-01` 启动 API 并验证 `/api/v1/admin/audit-tasks?type=company_onboarding` 直接访问和 admin-web 同源代理均返回 200。
3. 当前真实数据链路、旧 auditTask 409、历史只进日志仍需在 API 有非空数据后继续跑 `ADMIN-CURRENT-E2E-01` 和 `ADMIN-STALE-TASK-409-01`。
4. 本轮未触碰 API/shared-kernel 源码/企业端/小程序/lockfile；`pnpm --filter @nuanyi/shared-kernel build` 只作为验证前置生成 dist，不纳入业务改动。

git 状态：

1. 开工前干净。
2. 本轮修改仅限 `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts`、`apps/admin-web/src/features/platform-pages/audit/audit.model.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`。

## 当前任务

小毛只处理平台端，不改企业端、API、小程序或公共底座。当前验收点：

1. 企业入驻审核列表只展示唯一性下的最新当前态记录。
2. 去掉“全部”“已驳回”“已通过”tab，仅保留当前审核队列需要的视图。
3. 列表按 `latestUpdatedAt` 倒序。
4. 所有业务时间展示统一 `YYYY-MM-DD HH:mm:ss`。
5. 驳回态允许继续操作“通过”；已通过态不可重复审核。
6. 查看浮层底部提供“通过”“驳回”按钮，避免关闭浮层再操作。
7. 新增“日志”操作，右侧浮层展示历史提交和审核记录，并支持分页，默认 `page=1&pageSize=10`。
8. 切换筛选/状态后必须重新拉取列表，不能只依赖旧本地状态。

## 公共底座和契约

涉及审核状态、DTO、日志、分页、按钮权限或审核流程时，先看：

1. `docs/lead/company-onboarding-review-flow.md`
2. `packages/shared-kernel`
3. `docs/architecture/public-foundation.md`
4. `docs/checklists/public-foundation-adoption.md`

平台端不得在页面内新增另一套审核状态机、日志结构或权限判断。

## 最近负责人交接摘要

小毛上一次写入本文档的负责人 handoff 仍停留在 2026-06-26 的 `ADMIN-02 平台账号登录与会话壳` UI 骨架阶段，记录过 P0 路由矩阵、Ant Design 后台壳、逐路由浏览器验收和静态验证。该记录已落后于 2026-06-29 的企业入驻 API 联调主线。

历史细节不再放入默认上下文；如需追溯，查看 git 历史或旧任务目录：

1. `docs/tasks/ADMIN-PREP/`
2. `docs/lead/development-issue-playbook.md`

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 本文件负责人 handoff 落后于 dashboard | 小毛完成当前任务前必须刷新本文档。 |
| 日志按钮易退化成占位 | 必须接真实日志 API、分页、空态和错误态。 |
| 时间格式分散 | 完成前搜索 ISO 直出和旧格式。 |
| 驳回可改判通过口径刚调整 | 平台端按钮态必须与 API 状态机一致。 |

## 完成前门禁

小毛声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、API、其他端。
3. 验证命令和结果。
4. 浏览器验收路径、账号入口、依赖 API 状态。
5. 日志分页、驳回改判通过、已通过禁止重复审核的验收结论。

测试地址给用户前，必须先确认本地服务已启动、页面不是 404/500、依赖 API 可用或已明确说明。
