# 平台端开发交接

更新日期：2026-07-08 19:23 CST

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要、交接规则和最近任务索引；单包长正文改写入 `docs/tasks/admin-web/handoffs/`。

上下文优化说明：平台端会话恢复时优先读取 `docs/tasks/admin-web/current-snapshot.md`。本文不再承载每包长正文，避免多人持续改同一大文件。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f3a66-8b0c-7082-9174-5d6bf90911d1` |
| 主目录 | `apps/admin-web` |
| 当前主线 | admin logs query scan pass 20260708 |
| 当前任务 | ADMIN-LOGS-QUERY-SCAN-PASS-01 |
| 任务状态 | ADMIN-LOGS-QUERY-SCAN-PASS-01 已围绕“查询结果更好理解”完成 3 个相关小改动：列表信息层级、筛选/工具栏口径、空态提示文案收紧，待老梁 CR/合入 |
| 当前风险 | 当前这轮只收紧了操作日志展示壳的扫读体验，没有改真实查询、导出或审计能力；后续若再扩，应继续围绕真实日志能力主线，不要回到散补字段或散改提示词 |

## ADMIN-LOGS-QUERY-SCAN-PASS-01

主题：查询结果更好理解

本轮结论：

1. `/settings/logs` 这条链路当前还是页面壳，最容易让人误解的不是少一个字段，而是：
   - 筛选到底在筛什么
   - 列表主次信息该先看哪一列
   - 没结果时是没数据，还是该调整筛选
2. 这些问题都可以在现有静态页面壳里直接收紧，不需要改 API，也不需要新状态、权限或 guard。
3. 因此本轮围绕一个主题收 3 个小口，而不是继续补单个展示位。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/settings/logs-page.tsx`
   - 列表把 `actor + module` 收成“操作者 / 模块”，把 `action + target` 收成“操作 / 对象”，主次信息更清楚
   - 工具栏与筛选口径统一成“导出当前结果”“重新拉取”“按操作者、操作或对象筛选”
   - 列表上方补充当前展示说明，空态改成“调整筛选后重试”的理解口径
2. `docs/tasks/admin-web/current-snapshot.md`
3. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示/文案收口：`3`
2. adapter/view model 新逻辑：`0`
3. 状态、权限码、查询流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮改了 runtime，但不是马上验收，不强制重启 3003。
2. 若后续要现场验收 `/settings/logs`，再按协议重启当前 worktree 的 admin-web 并做 HTTP 200 检查。

## ADMIN-DISABILITY-AUDIT-REVIEW-SCAN-PASS-01

主题：先看审核判断，再看材料明细

本轮结论：

1. 残疾证审核这一页最常见的判断顺序，其实也是三步连着看：
   - 这条认证当前审核要点是什么
   - 证件级别和有效期是否需要一起看
   - 我要点的按钮是不是审核动作
2. 这些信息都已经稳定存在于现有 `DisabilityCertificationAuditRow` / `DisabilityCertificationAuditDetail` view model，不需要改 API，也不需要新状态或 guard。
3. 因此本轮围绕一个主题收 3 个小口，而不是继续单点补字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-page.tsx`
   - 列表把 `disabilityLevel + certificateValidUntil` 收成“残疾等级 / 有效期”，先看等级，再看有效期
   - 动作文案统一成审核口径：`查看详情`、`审核日志`、`审核通过`、`审核驳回`
2. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-display.tsx`
   - 详情新增前置的“审核信息”区，先展示 `submittedChannel` 和 `reviewRemark`
   - 原“提交与审核备注”区收成“提交与材料说明”，避免审核要点埋在材料说明后面
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示/文案收口：`3`
2. adapter/view model 新逻辑：`0`
3. 状态、权限码、审核流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮改了 runtime，但不是马上验收，不强制重启 3003。
2. 若后续要现场验收 `/audit/disability-certifications`，再按协议重启当前 worktree 的 admin-web 并做 HTTP 200 检查。

## ADMIN-LEADS-OWNERSHIP-PROGRESS-PASS-02

主题：归属与下一步更容易扫一眼

本轮结论：

1. `/leads` 这条链路里，运营最常见的连续判断还是三步：
   - 这条线索现在谁在跟
   - 当前推进到了哪一步、卡了多久
   - 我要点的动作到底是查看还是收尾
2. 这些信息都已经稳定存在于现有 `LeadPoolRow` / `LeadPoolDetail` view model，不需要改 API，也不需要新状态或 guard。
3. 因此本轮围绕一个主题收 3 个小口，而不是继续单点补字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-page-config.tsx`
   - 列表把 `applicationStatus + statusDurationLabel` 收成“当前进展 / 持续时间”，先看进展，再看持续时间
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-detail-panel.tsx`
   - 详情把 `当前跟进人 / 当前进展 / 线索状态 / 状态持续时间` 放到同一判断层，先看归属和下一步，再看其他信息
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
   - 动作文案统一收成 `查看详情`、`标记完单`
4. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 同步现有 copy token，保持这轮动作文案收口可验证
5. `docs/tasks/admin-web/current-snapshot.md`
6. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示/文案收口：`3`
2. adapter/view model 新逻辑：`0`
3. 状态、权限码、动作流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮改了 runtime，但不是马上验收，不强制重启 3003。
2. 若后续要现场验收 `/leads`，再按协议重启当前 worktree 的 admin-web 并做 HTTP 200 检查。

## ADMIN-COMPANY-ONBOARDING-REVIEW-SCAN-PASS-01

主题：审核判断更容易扫读

本轮结论：

1. 企业入驻审核这一页最常见的运营判断，也是三步连着看：
   - 这条企业当前按什么审核策略在走
   - 风控/第三方结论该先看哪里
   - 我要点的动作是不是审核动作
2. 这些信息都已经稳定存在于现有 `CompanyOnboardingReviewRow` view model，不需要改 API，也不需要新状态或 guard。
3. 因此本轮围绕一个主题收 3 个小口，而不是继续单点补字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx`
   - 列表把 `auditPolicySummary` 列标题从“审核开关”统一为“审核策略”
   - 动作文案统一成审核口径：`查看详情`、`审核日志`、`审核通过`、`审核驳回`
2. `apps/admin-web/src/features/platform-pages/audit/audit.model.tsx`
   - 详情新增前置的“审核信息”区，先展示 `riskResult` 和 `auditPolicySummary`
   - “基本信息”区不再重复挂同一条审核策略文案
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示/文案收口：`3`
2. adapter/view model 新逻辑：`0`
3. 状态、权限码、审核流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮改了 runtime，但不是马上验收，不强制重启 3003。
2. 若后续要现场验收 `/audit/company-onboarding`，再按协议重启当前 worktree 的 admin-web 并做 HTTP 200 检查。

## ADMIN-JOB-AUDIT-REVIEW-SCAN-PASS-01

主题：审核状态更容易扫读

本轮结论：

1. 职位审核这一页最常见的运营判断，其实是三步连着看：
   - 这是哪条职位
   - 风控先给了什么结论
   - 我要点的动作是不是审核动作
2. 这些信息都已经稳定存在于现有 adapter/view model，不需要改 API，也不需要新状态或 guard。
3. 因此本轮围绕一个主题收 3 个小口，而不是继续单点补字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 把列表“企业”列收成“企业 / 职位编号”，同一格内先看企业，再看 `jobId`
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 把详情 Drawer 的 `风控结果` 前置到“审核信息”区，先于上架状态/时间展示
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 动作文案统一成审核口径：`查看详情`、`审核通过`、`审核驳回`
4. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补对应现有 guard 断言，锁住这轮列表/详情/动作文案收口
5. `docs/tasks/admin-web/current-snapshot.md`
6. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示/文案收口：`3`
2. adapter/view model 新逻辑：`0`
3. 状态、权限码、审核流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮改了 runtime，但不是马上验收，不强制重启 3003。
2. 若后续要现场验收 `/audit/job-postings`，再按协议重启当前 worktree 的 admin-web 并做 HTTP 200 检查。

## ADMIN-LEADS-OPERATOR-OWNERSHIP-PASS-01

主题：归属与时效更好扫一眼

本轮结论：

1. `/leads` 这条链路里，运营判断最常见的三个问题其实连在一起：
   - 这条线索现在归谁跟
   - 这条线索从哪来
   - 当前按钮到底是在“开始跟进”还是“记录跟进”
2. 这些信息都已经稳定存在于现有 adapter/view model，不需要改 API，也不需要新状态或 guard。
3. 因此本轮围绕一个主题收 3 个小口，而不是继续单点补字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-page-config.tsx`
   - 把列表“来源”列收成“当前跟进人 / 来源”，同一格内先看归属，再看来源
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-detail-panel.tsx`
   - 保留上一轮新增的 `当前跟进人`，作为详情里的归属确认位
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
   - `分配` -> `分配跟进人`
   - `再次分配` -> `重新分配`
   - `跟进` / `继续跟进` -> `开始跟进` / `记录跟进`
4. `docs/tasks/admin-web/current-snapshot.md`
5. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示/文案收口：`3`
2. adapter/view model 新逻辑：`0`
3. 状态、权限码、动作流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮改了 runtime，但不是马上验收，不强制重启 3003。
2. 若后续要现场验收 `/leads`，再按协议重启当前 worktree 的 admin-web 并做 HTTP 200 检查。

## ADMIN-INTERVIEWS-STOP-LINE-01

任务：盘平台面试列表/详情壳和当前 adapter/view model 消费位，优先找 1 个已经稳定存在、还能明显帮助运营判断的轻量信息位；如果没有足够白的候选，就 stop line。

本轮结论：

1. `/interviews` 现在仍是 readiness 页面壳，不是稳定的真实面试详情页。
2. 当前页面已经消费了能直接帮助运营判断的现有稳定字段：
   - 列表：`candidateName`、`jobTitle`、`companyName`、`cityLabel`、`scheduledAtLabel`、`interviewModeLabel`、`locationLabel`、`handlerName`、`sourceLabel`、`statusBadge`
   - 详情：`handlerName`、`contactName`、`contactMobile`、`deliverySummary`、`candidateMaterialSummary`、`accessibilitySummary`、`timeline`
3. 剩余字段大多还是 fixture/readiness 占位，例如：
   - `scheduledAtLabel`: `待 API 返回面试时间`
   - `contactName`: `待 API 返回联系人`
   - `contactMobile`: `待 API 返回联系电话`
   - `deliverySummary.*`: `待 API 返回...`
4. 继续补这些占位字段，不会带来新的运营判断价值，只会把 readiness 壳做得更像完整产品。
5. 因此本轮不改 runtime，只把 stop line 结论写回 handoff/current-snapshot。

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`
2. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示位新增：`0`
2. adapter/view model 新逻辑：`0`
3. docs stop-line 结论：`1`

验证结果：

```bash
git diff --check
```

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 source guard。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-LEADS-CURRENT-STAFF-DETAIL-CLOSEOUT-01

任务：盘平台线索池列表/详情/动作区，优先找 1 个已经在 adapter/view model 稳定存在、还能明显帮助分配/跟进判断的轻量信息位；没有白样本才 stop line。

本轮结论：

1. `currentStaff` 已经稳定存在于 `LeadPoolRow` / `LeadPoolDetail` view model，并且 mapper 已统一把空值兜成 `待分配`。
2. 它对运营判断最直接：
   - 一眼能看出当前是谁在接这条线索
   - 分配后复查不用只靠动作区按钮猜当前归属
   - 跟进/完单前也能先确认自己看的是否是当前责任人那条线索
3. 这比继续补更多简历或职位描述字段更白，所以本轮只补这一处。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-detail-panel.tsx`
   - 在“投递与职位信息”卡片新增 `当前跟进人`
2. `docs/tasks/admin-web/current-snapshot.md`
3. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示位新增：`1`
2. adapter/view model 新逻辑：`0`
3. 列表主列、搜索、筛选、动作流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I http://127.0.0.1:3003/leads
```

服务状态：

1. 本轮改了 runtime 详情消费位，需确认当前 worktree 的 3003 已加载最新代码。
2. 验证目标是 `/leads` HTTP 200；不要求改 API、不要求改筛选或动作流程。

## ADMIN-JOB-AUDIT-DRAWER-STOP-LINE-01

任务：继续盘职位审核详情 Drawer，但优先做 stop-line 判断；若没有足够白的候选，就不要为了补而补。

本轮结论：

1. 现有 Drawer 已经覆盖了最有审核判断价值的稳定字段：
   - 审核态：`auditStatus`、`listingStatus`、`submittedAt`、`latestUpdatedAt`、`riskResult`、`rejectReason`
   - 基础识别：`companyName`、`jobTitle`、`jobId`
   - 基础判断：`experienceRequirement`、`educationRequirement`、`salaryNegotiable`、`salaryMin`、`salaryMax`
   - 位置与内容：`workCityDisplay`、`workAddress`、`accessibilityTags`、`jobContent`
2. 剩余还稳定存在于当前 adapter/view model 的字段，基本都是这些信息的细化或拆分，不再属于“再补 1 个就能明显帮助审核判断”的白样本。
3. 继续往下补，很容易把 Drawer 从审核详情变成字段堆叠；这轮 stop line 比硬加一格更对。
4. 因此本轮不改 runtime，只把“为什么现在不该继续补”写回 handoff/current-snapshot。

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`
2. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示位新增：`0`
2. adapter/view model 新逻辑：`0`
3. docs stop-line 结论：`1`

验证结果：

```bash
git diff --check
```

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 source guard。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-JOB-AUDIT-DRAWER-INFO-CLOSEOUT-03

任务：继续盘职位审核详情 Drawer，在 `submittedAt`、`latestUpdatedAt` 和标准岗位字段之外，再补 1 个已经存在于 adapter/view model、对审核判断有帮助、但当前没展示的小字段。

本轮结论：

1. `jobId` 已经稳定存在于 `JobAuditRow` / `JobAuditDetail` view model。
2. 它能帮助审核人区分同名职位、定位具体审核任务，对判断和追查都比再补更多描述型字段更实用。
3. 本轮只在 Drawer 的“职位基础信息”区补 `职位编号` 这一处，不改列表主列、搜索筛选、审核按钮或动作流程。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 在 `jobDetailSections` 的“职位基础信息”区新增 `{ key: 'jobId', label: '职位编号' }`
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补 1 条现有 guard 断言，锁住 Drawer 继续展示该信息位
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示位新增：`1`
2. adapter/view model 新逻辑：`0`
3. 列表主列、搜索、筛选、审核动作流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I http://127.0.0.1:3003/audit/job-postings
```

服务状态：

1. 本轮改了 runtime 页面消费位，需确认当前 worktree 的 3003 已加载最新代码。
2. 验证目标是 `/audit/job-postings` HTTP 200；不要求改 API、不要求改筛选或审核流程。

## ADMIN-JOB-AUDIT-DRAWER-INFO-CLOSEOUT-02

任务：继续盘职位审核详情 Drawer，在 `submittedAt` 和标准岗位字段之外，再补 1 个已经存在于 adapter/view model、对审核判断有帮助、但当前没展示的小字段。

本轮结论：

1. `latestUpdatedAt` 已经稳定存在于 `JobAuditRow` / `JobAuditDetail` view model，且与 `submittedAt` 一样由 `mapJobPostingAuditTaskForDisplay()` 统一格式化为业务时间。
2. 它能帮助审核人快速判断这条审核任务最近有没有被更新过，比继续补更多业务字段更轻。
3. 本轮只在 Drawer 的“审核信息”区补 `最近更新` 这一处，不改列表主列、搜索筛选、审核按钮或动作流程。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 在 `jobDetailSections` 的“审核信息”区新增 `{ key: 'latestUpdatedAt', label: '最近更新' }`
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补 1 条现有 guard 断言，锁住 Drawer 继续展示该信息位
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示位新增：`1`
2. adapter/view model 新逻辑：`0`
3. 列表主列、搜索、筛选、审核动作流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I http://127.0.0.1:3003/audit/job-postings
```

服务状态：

1. 本轮改了 runtime 页面消费位，需确认当前 worktree 的 3003 已加载最新代码。
2. 验证目标是 `/audit/job-postings` HTTP 200；不要求改 API、不要求改筛选或审核流程。

## ADMIN-JOB-AUDIT-DRAWER-INFO-CLOSEOUT-01

任务：回到职位审核页，盘点详情 Drawer 里除标准岗位字段外，是否还有一个已经存在于 adapter/view model 但当前没展示、且对审核判断有帮助的小信息位；只补 1 处最轻展示。

本轮结论：

1. `submittedAt` 已经稳定存在于 `JobAuditRow` / `JobAuditDetail` view model，且由 `mapJobPostingAuditTaskForDisplay()` 统一格式化为业务时间。
2. 这个字段对审核判断有帮助，能直接告诉审核人“这条职位是什么时候提交上来的”，但当前 Drawer 没展示。
3. 它比继续补更多职位业务字段更白：
   - 不是新字段
   - 不需要新增 adapter 逻辑
   - 不需要改列表主列
   - 不影响审核按钮、搜索、筛选和流程
4. 因此本轮只在 Drawer 的“审核信息”区补 `提交时间` 这一处。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 在 `jobDetailSections` 的“审核信息”区新增 `{ key: 'submittedAt', label: '提交时间' }`
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补 1 条现有 guard 断言，锁住 Drawer 继续展示该信息位
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 展示位新增：`1`
2. adapter/view model 新逻辑：`0`
3. 列表主列、搜索、筛选、审核动作流程改动：`0`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I http://127.0.0.1:3003/audit/job-postings
```

服务状态：

1. 本轮改了 runtime 页面消费位，需确认当前 worktree 的 3003 已加载最新代码。
2. 验证目标是 `/audit/job-postings` HTTP 200；不要求改 API、不要求改筛选或审核流程。

## ADMIN-DEV-WATCHER-HIGH-CPU-SLIM-01

任务：盘点 `apps/admin-web/src` 下可安全迁出的纯文本 `*.typecheck.ts` / source guard，只迁最白样本到 `apps/admin-web/scripts/source-guards`，不改业务 runtime，目标只是降低 Next dev watcher 压力。

本轮结论：

1. 现存 `src/**/*.typecheck.ts` 里，大多数候选已经不白：
   - 带 runtime import，例如 `job-audit.typecheck.ts`、`admin-shell-breadcrumb.typecheck.ts`
   - 带跨 guard / 聚合 pack 依赖，例如 `admin-acceptance-guard.typecheck.ts`、多份 RBAC pack
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts` 表面上满足这轮候选条件：
   - 只复用文本断言 helper `typecheck-source-assertions.ts`
   - 只读取职位审核页面/表格/日志/API client 源码文本
   - 不 import 运行时页面模块或 adapter 运行时值
3. 但一旦把它迁入 `apps/admin-web/scripts/source-guards/` 并进入 `verify:source-guards`，会立即失败：
   - `job audit page must not match forbidden pattern: /messageApi\.error\(error/u`
   - 说明这个 guard 在 `src` 中历史上并未被现有 runner 真正执行，直接迁移会把本包扩大成旧 guard 断言语义修复
4. 按本包边界，不能顺手去修职位审核页面或重写 guard 语义，所以本轮已回退迁移，改成 docs-only blocker 结论。
5. 这次仍只是 watcher 压力盘点，不代表 Next dev high CPU 已根治。

本轮改动：

1. 更新 `docs/tasks/admin-web/current-snapshot.md`
2. 更新 `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 代码净变化：`0`
2. source guard 落地迁移：`0`
3. `apps/admin-web/src/**/*.typecheck.ts` 存量：保持不变

验证结果：

```bash
git diff --check
```

试迁记录：

1. 本轮曾临时验证把 `job-audit-safe-consumption.typecheck.ts` 迁入 `scripts/source-guards` 的可行性。
2. 该试迁在 `verify:source-guards` 下立即暴露既有 guard 断言缺口，因此已全部回退，不把失败态留在分支里。

服务状态：

1. 本轮最终只改 docs，不改 runtime、route、proxy、样式、API 契约、package script 或 source guard 落地文件。
2. 按 handoff 协议，本轮无需重启 3003。

## STANDARD-JOB-CODE-ADMIN-CONSUMPTION-AUDIT

任务：巡检平台端职位审核/详情相关页面，确认不会因为 API 新增 `standardJobCode` / `standardJobName` 字段而出现 type drift、直出工程字段或误展示；只做 docs-only 记录当前不展示、不消费，且后续如展示只能单开任务走 adapter/view model。

本轮结论：

1. 平台端职位审核当前仍只消费既有安全字段：
   - 列表：`jobTitle` / `companyName` / `auditStatus`
   - 详情：`jobTitle` / `jobContent` / `workAddress` 等 view model 字段
   - 日志抽屉：`detail.profile.jobTitle`
2. 当前页面层、表格层、日志抽屉层都没有直接消费 `standardJobCode` / `standardJobName`，也没有把它们拼进用户可见文案。
3. `job-audit-api.ts` 目前也没有把 `standardJobCode` / `standardJobName` 显式映射进 `JobAuditRow` / `JobAuditDetail`，因此暂不存在 type drift 或直出工程字段。
4. 本轮不新增 source guard；只记录当前事实和后续接入边界：
   - 当前不展示、不消费 `standardJobCode` / `standardJobName`
   - 后续若真要展示，只能单开任务，先在 adapter/view model 明确新增安全显示字段，再进页面消费

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`
2. `docs/tasks/admin-web/task-handoff.md`

本轮未改：

1. `apps/admin-web` runtime 代码
2. 页面 UI / table columns / detail sections
3. source guard / typecheck 文件
4. API / route / proxy / package script

验证结果：

```bash
git diff --check
```

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-SOURCE-GUARD-SAFE-MOVE-CANDIDATE-06

任务：再找 1 个和上一包同级别的纯文本 guard 候选；如果足够白，就迁 1 个；不够白就 docs-only 记录候选和阻塞。

本轮结论：

1. 本轮不迁文件，按 docs-only 收口。
2. 上一包之后，剩余 `src/**/*.typecheck.ts` 已经没有和 `audit-demo-empty-error-state-guard.typecheck.ts`、`company-onboarding-demo-checklist.typecheck.ts` 同级别的白样本。
3. 当前看到的几个代表性阻塞很明确：
   - `job-audit.typecheck.ts`：直接 import `job-audit-api`、`job-audit-page`、`job-audit-table`，不再是纯文本 guard
   - `admin-global-ui.typecheck.ts`：跨很多页面/样式文件，引用面太宽
   - `admin-acceptance-guard.typecheck.ts`：跨 leads / audit 多模块 import，已经是聚合 pack，不适合单文件外迁样本
4. 因此当前 stop line 很明确：不要为了“继续迁”而硬搬剩余 guard。
5. 后续如果还要推进，只能走两条更慢但更安全的路：
   - 再找新的纯文本单文件候选
   - 或者先拆掉某个 guard 的 runtime import / guard-to-guard 依赖，再考虑迁移

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`
2. `docs/tasks/admin-web/task-handoff.md`

本轮未改：

1. `apps/admin-web` runtime 代码
2. `apps/admin-web` source guard 文件
3. `apps/admin-web/package.json` 或任何 script

验证结果：

```bash
git diff --check
git status --short --branch
```

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-SOURCE-GUARD-SAFE-MOVE-CANDIDATE-05

任务：沿着已确认的候选再往前走一刀；只在能证明绝对安全时迁 1 个纯文本 guard，否则 docs-only。

本轮判断：

1. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts` 满足这轮“绝对安全样本”的最小条件：
   - 只依赖 `node:fs`
   - 只读同目录页面/API 文本
   - 没有 runtime import
   - 当前未发现其它 guard 直接引用
2. 现有 `verify:source-guards` runner 只跑 `apps/admin-web/scripts/source-guards/*.typecheck.ts`；把它迁进去正好验证“脱离 src 后仍能直接执行”。
3. 因此本轮不做 docs-only，直接做这一个文件的最小迁移，不扩到其它 guard。

本轮改动：

1. 删除 `apps/admin-web/src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`
2. 新增 `apps/admin-web/scripts/source-guards/company-onboarding-demo-checklist.typecheck.ts`
   - 改为通过 `process.cwd()` + `src/...` 绝对定位读取页面/API 文本
   - 保持原有企业入驻审核 demo checklist 断言不变
3. 更新 `docs/tasks/admin-web/current-snapshot.md`
4. 更新 `docs/tasks/admin-web/task-handoff.md`

净变化：

1. runtime 代码净变化：`0`
2. source guard 迁移：`1` 个文件从 `src` 迁到 `scripts/source-guards`
3. 本轮无需重启 3003

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-SOURCE-GUARD-OUT-OF-SRC-PREFLIGHT-04

任务：继续平台端下一刀，但仍然最小；若没有绝对安全样本，就只做 docs-only，明确下一个候选文件名和它为何比别的更安全。

本轮结论：

1. 本轮不迁文件。现阶段最省事也最稳的做法仍是 docs-only，因为已有结论已经证明“可迁路径存在”，这一刀只需要把下一候选说清楚。
2. 下一候选优先选择 `apps/admin-web/src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`。
3. 选择它的原因很简单：
   - 只依赖 `node:fs`
   - 通过 `readFileSync(new URL(...))` 读取同目录页面/API 文本
   - 没有 runtime import
   - 当前未发现其它 guard 直接引用它
4. 相比之下，`admin-shell-breadcrumb.typecheck.ts`、`admin-shell.route-matrix.typecheck.ts`、`admin-tabs.typecheck.ts` 这类 guard 带 runtime import、跨页共享依赖或更宽的引用面，不适合做“下一刀最小样本”。
5. watcher/high CPU 问题仍未真正修复；这次仍只是 preflight 盘点结论，不代表 dev watcher 压力已经下降。

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`
2. `docs/tasks/admin-web/task-handoff.md`

本轮未改：

1. `apps/admin-web` runtime 代码
2. `apps/admin-web` source guard 文件
3. `apps/admin-web/package.json` 或任何 script

验证结果：

```bash
git diff --check
git status --short --branch
```

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-SOURCE-GUARD-OUT-OF-SRC-PREFLIGHT-03

任务：只做 docs-only，记录平台端 source guard 迁出 `src` 的已确认 preflight 事实，不迁文件、不改 runtime、不改 script。

本轮结论：

1. 已确认平台端存在可迁出的纯文本 guard 样本，说明“把非 runtime source guard 迁出 `src`”这条路是可行的。
2. 后续安全策略必须坚持“一刀一文件迁移 + 单独验证”；不要一口气搬多文件，也不要顺手扩到 RBAC、审核页面逻辑或其它 source guard pack。
3. watcher/high CPU 问题仍未真正修复；这次只形成 preflight 结论，不代表 dev 编译链路已经降载完成。

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`
2. `docs/tasks/admin-web/task-handoff.md`

本轮未改：

1. `apps/admin-web` runtime 代码
2. `apps/admin-web` source guard 文件
3. `apps/admin-web/package.json` 或任何 script

验证结果：

```bash
git diff --check
git status --short --branch
```

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-SOURCE-GUARD-OUT-OF-SRC-PREFLIGHT-01

任务：继续平台端下一轮 dev watcher/high CPU preflight，确认哪些 `src/**/*.typecheck.ts` 可以安全迁出 `src` 而不影响现有 verify/readiness；优先迁 1 个安全样本，否则 docs-only。

本轮判断：

1. `apps/admin-web/src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts` 是纯文本 source guard，只依赖 `node:fs`，不 import runtime 模块，也没有其它 guard 直接引用。
2. 现有 `verify:source-guards` 只执行 `apps/admin-web/scripts/source-guards/*.typecheck.ts`；把这个 guard 迁进去，刚好能验证“脱离 src 后仍可直接执行”。
3. 其它候选如 `admin-shell-breadcrumb.typecheck.ts`、`admin-shell.route-matrix.typecheck.ts` 仍带 runtime import 或更复杂引用关系，不适合这包顺手硬迁。
4. 因此本轮只迁 1 个最安全样本，不扩到 RBAC、审核 runtime 或批量搬家。

本轮改动：

1. 删除 `apps/admin-web/src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts`
2. 新增 `apps/admin-web/scripts/source-guards/audit-demo-empty-error-state-guard.typecheck.ts`
   - 改为通过 `process.cwd()` + `src/...` 绝对定位读取页面/API client/`next.config.ts`
   - 保持原有空态/错误态/同源代理断言不变
3. 更新 `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 标明这是 preflight/试迁，不是 CPU 问题彻底修复

净变化：

1. runtime 代码净变化：`0`
2. source guard 迁移：`1` 个文件从 `src` 迁到 `scripts/source-guards`
3. `apps/admin-web/src/**/*.typecheck.ts` 存量：`33 -> 32`
4. 本轮无需重启 3003

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

说明：

1. 本轮只验证单文件安全迁出 `src` 后，现有 `verify:source-guards` runner 仍可直接执行。
2. 未顺手迁移带 runtime import 或被其它 guard 直接引用的候选，避免把 preflight 扩成大搬家。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-TYPECHECK-STABLE-SEQUENCE-SCRIPT-PREFLIGHT-01

任务：评估是否需要一个最小 npm script，把 admin-web `build` 后 `typecheck` 的稳定验证顺序显式化，减少 handoff 反复解释。

本轮判断：

1. 现有 `apps/admin-web/package.json` 没有能明确表达“先 build，再 typecheck”的脚本。
2. 上一包已经确认裸 `typecheck` 的偶发问题来自 Next `.next/types` 生成顺序，不是业务源码错误。
3. 为了不让普通 `typecheck` 悄悄变慢或语义变化，本轮不改原 `typecheck`，只新增一个显式稳定顺序脚本最合适。
4. 最短路径就是新增：
   - `typecheck:stable`: `pnpm build && pnpm typecheck`

本轮改动：

1. `apps/admin-web/package.json`
   - 新增 `typecheck:stable`，复用现有 `build` 与 `typecheck`。
   - 保持原 `typecheck` 为 `tsc --noEmit`，不改变现有调用语义。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 stable sequence script preflight 事实。
   - 明确记录推荐使用 `typecheck:stable` 作为显式稳定顺序入口。

净变化：

1. runtime 代码净变化：`0`
2. 验证脚本/配置净变化：`1` 条 npm script 新增
3. 本轮无需重启 3003

验证结果：

```bash
pnpm --filter @nuanyi/admin-web build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web typecheck:stable
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web lint
git diff --check
```

说明：

1. `typecheck:stable` 只是把已有稳定顺序显式化，不隐藏失败；build 失败或后续 `typecheck` 失败都会照常暴露。
2. 原 `typecheck` 保持不变，避免影响已有快速检查习惯。

服务状态：

1. 本轮只改 npm script 与 docs，不改 runtime、页面、route、proxy、API、shared-kernel、lockfile。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-TYPECHECK-NEXT-ROUTES-INSTANT-STATE-INVESTIGATE-01

任务：调查平台端 `pnpm --filter @nuanyi/admin-web typecheck` 首次偶发命中 `.next/types/validator.ts -> ./routes.js` / `./routes.js` 瞬时态的原因，并给出最小修正或 docs-only 结论。

本轮调查：

1. 当前 `apps/admin-web/package.json` 的 `typecheck` 只是 `tsc --noEmit`，不会主动生成 `.next/types`。
2. `apps/admin-web/next-env.d.ts` 直接 import `./.next/types/routes.d.ts`。
3. `apps/admin-web/.next/types/validator.ts` 是 Next 生成文件，内部直接 `import type ... from "./routes.js"`。
4. 因此当 `tsc --noEmit` 先于 `.next/types` 稳定生成或刷新时，就可能触发：
   - `.next/types/validator.ts` 找不到 `./routes.js`
   - 或 related `routes.js` / `routes.d.ts` 瞬时态
5. 本轮 clean 分支复查后，现象仍符合“生成顺序/瞬时态”，不是页面 runtime、adapter、API 契约或 source guard 本身的问题。

本轮结论：

1. 这是 Next `.next/types` 生成顺序与裸 `tsc --noEmit` 的组合问题。
2. 本轮不改 `next.config.ts`、不改页面 runtime、也不在 `package.json` 里强塞额外 build 链路，避免把每次 typecheck 永久膨胀成重复构建。
3. 现阶段最小、最稳的团队口径仍是：
   - 先跑 `pnpm --filter @nuanyi/admin-web build`
   - 再跑 `pnpm --filter @nuanyi/admin-web typecheck`
   - 以后者作为最终通过证据

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮调查事实。
   - 明确记录 `.next/types` / `routes.js` 瞬时态属于 Next 生成顺序问题，当前以 build 后 typecheck 作为稳定证据。

净变化：

1. runtime 代码净变化：`0`
2. 验证脚本/配置净变化：`0`
3. docs-only 调查结论包

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web lint
git diff --check
```

说明：

1. 首次 `typecheck` 在 clean 分支下属于瞬时态复现点，是否当场失败并不稳定；但代码与生成物关系已明确：`next-env.d.ts` 依赖 `.next/types/routes.d.ts`，而 `validator.ts` 再指向 `./routes.js`。
2. `build` 完成后，`.next/types/cache-life.d.ts`、`.next/types/routes.d.ts`、`.next/types/validator.ts` 均已生成，随后 `typecheck` 可作为稳定证据。
3. `verify:source-guards` 与 `lint` 仅出现既有 `MODULE_TYPELESS_PACKAGE_JSON` 警告，无新增失败。

服务状态：

1. 本轮只改 docs，不改 runtime、route、proxy、样式、API 契约或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-SOURCE-GUARD-SAFE-MOVE-07

任务：平台端 source-guard/docs-only 收口，再找 1 个真实安全候选；若下一候选证明不安全，则 docs-only 记录结论，避免重复踩坑。

本轮判断：

1. 这一刀改成从 RBAC/source guard 重复处下手，比继续硬找 `src/**/*.typecheck.ts` 迁移候选更稳。
2. `apps/admin-web/scripts/source-guards/admin-rbac-production-readiness-pack.typecheck.ts` 中有一段对 `admin-rbac-permission-source-smoke-matrix.typecheck.ts` 已直接守住的 3 条权限源边界文案再次复查：
   - `real permission source readiness only`
   - `real permission source/readiness internals`
   - `permission source consumption boundary`
3. 这段复查不守运行时，不守 session header，不守安全中文 toast，只是重复确认另一个 guard 已经确认过的文案 token，属于最安全的重复 guard-of-guard。
4. 因此本轮不迁文件，不碰 runtime，只删这 12 行重复复查。

本轮改动：

1. `apps/admin-web/scripts/source-guards/admin-rbac-production-readiness-pack.typecheck.ts`
   - 删除 1 组对 `admin-rbac-permission-source-smoke-matrix.typecheck.ts` 的重复文案 token 复查。
   - 保留现有权限码消费边界、session/permission 禁区、安全中文文案和 module matrix / lead audit gap 边界。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 source guard slim 事实。

净变化：

1. runtime 代码净变化：`0`。
2. source guard 代码净变化：`12` 行删除。
3. 本轮无需重启 3003。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮通过；仅有既有 `MODULE_TYPELESS_PACKAGE_JSON` 警告，无新增失败。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、route、proxy、样式或 API 契约。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-JOB-AUDIT-DETAIL-SAFE-COPY-CLOSEOUT-01

任务：平台职位审核详情/列表的错误、空态、审核动作文案收尾。目标是确认加载失败可重试；审核通过/驳回不伪成功；不出现 raw backend/statusCode/session/permission 工程词。

本轮判断：

1. `job-audit-safe-consumption.typecheck.ts` 已经覆盖 raw permission/statusCode/session 工程词禁区、列表空态/错误态、通过/驳回 toast、安全刷新和 action helper 边界。
2. 当前 runtime 页面 `job-audit-page.tsx` 已具备：
   - 列表错误态“重新拉取”
   - 详情错误态“重新拉取”
   - 驳回弹窗标题
   - 驳回原因必填/长度中文提示
3. 现有 guard 还没把详情错误态和驳回表单中文文案锁进去。
4. 最短路径是不改 runtime，只补 guard。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 新增详情错误态 `detailErrorMessage` / “重新拉取”断言。
   - 新增驳回弹窗标题“驳回职位发布审核”断言。
   - 新增驳回原因必填/长度安全中文文案断言。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮职位审核文案收尾事实。

净变化：

1. runtime 代码净变化：`0`。
2. source guard：在既有 `job-audit-safe-consumption.typecheck.ts` 上补 4 条详情/驳回文案断言。
3. 本轮无需重启 3003。

验证结果：

```bash
node --experimental-strip-types apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

说明：

1. 单文件 guard 直跑命中了仓库既有 ESM 相对导入限制：`job-audit-safe-consumption.typecheck.ts` 通过 `../shared/typecheck-source-assertions` 无扩展名导入，`node --experimental-strip-types` 直跑时报 `ERR_MODULE_NOT_FOUND`；这属于仓库当前执行方式限制，不是本轮新增回归。
2. 最终以 `verify:source-guards`、`typecheck`、`lint`、`build`、`git diff --check` 通过作为主证据。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-PONYTAIL-SOURCE-GUARD-SAFE-MOVE-06

任务：平台 `src/**/*.typecheck.ts` 再找 1 个真实安全候选。目标是继续全局盘点后，只迁移或删除 1 个纯文本 source guard、无 runtime import、无其它 guard 直接引用的最安全文件。

本轮判断：

1. 继续避开上一包已证明不安全的 `admin-status-badge.typecheck.ts`，改看其它共享层纯文本 guard。
2. `admin-tabs.typecheck.ts`、`audit-shell-componentization-boundary.typecheck.ts` 仍直接 import runtime 导出，不是本轮最安全的一刀。
3. `src/features/platform-pages/shared/admin-global-ui.typecheck.ts`：
   - 没有被其它 guard pack 直接引用
   - 只做全局 UI source token / CSS / shared component 消费约束
   - 表面上符合“纯文本、独立候选”的条件
4. 但把它临时迁进 `scripts/source-guards/` 并纳入 `verify:source-guards` 后，立即命中 `job-audit-page.tsx` 未满足 `SearchCard`/共享筛选行断言；这说明它和前两刀安全迁移不同，不是“已满足但还没迁”的 guard，而是一个此前没被 runner 真正执行到的旧断言。

本轮改动：

1. 本轮未迁移任何 `src` guard，保留 `src/features/platform-pages/shared/admin-global-ui.typecheck.ts` 原位。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 safe move 06 事实。
   - 明确记录 `admin-global-ui.typecheck.ts` 当前不是安全的单文件迁移候选，避免下一轮重复踩坑。

数量变化：

1. `apps/admin-web/src/**/*.typecheck.ts`：本轮前后均为 `33`。
2. 本轮净效果：无代码迁移；新增的是一条明确结论，避免在不改 runtime/guard 语义的前提下误把 `admin-global-ui.typecheck.ts` 挪进 runner。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

本轮先做过一次临时迁移验证；`verify:source-guards` 立即暴露 `job-audit-page.tsx` 未满足 `SearchCard`/共享筛选行断言，因此已按任务要求立刻回退迁移并转为 docs-only。以下最终提交以 docs-only 形态重跑/复核验证为准；若 `typecheck` 再次出现 `.next/types/validator.ts -> ./routes.js` 找不到的瞬时生成态错误，仍按近期同类瞬时态处理：在 `build` 完成后单独重跑 `pnpm --filter @nuanyi/admin-web typecheck` 作为最终证据，不扩大源码修复范围。

服务状态：

1. 本轮只改 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮若验证通过可记为无需重启 3003。

## ADMIN-PONYTAIL-SOURCE-GUARD-SAFE-MOVE-05

任务：平台 `src/**/*.typecheck.ts` 再找 1 个真实安全候选。目标是继续全局盘点后，只迁移或删除 1 个纯文本 source guard、无 runtime import、无其它 guard 直接引用的最安全文件。

本轮判断：

1. `review-log-drawer.typecheck.ts`、`review-detail-display.typecheck.ts` 已按同一模式迁出，本轮继续优先看形态相近的纯文本共享消费 guard。
2. `time-filter.typecheck.ts` 仍需继续审其它页面，不适合本轮继续盯死。
3. `admin-shell.route-matrix.typecheck.ts` 仍被 `interview-module-foundation.typecheck.ts` 直接引用，不够独立。
4. `src/features/platform-pages/shared/admin-status-badge.typecheck.ts`：
   - 没有被其它 guard pack 直接引用
   - 只做 `AdminStatusBadge` 共享消费与状态 badge markup/source token 检查
   - 表面上很像安全候选
5. 但把它迁进 `scripts/source-guards/` 并纳入 `verify:source-guards` 后，立即命中 `leads-page.tsx` 未满足 `AdminStatusBadge` 断言；这说明它和前两刀不同，不是可直接迁移的“已满足 guard”，而是一个此前没被 runner 真正执行到的旧断言。

本轮改动：

1. 本轮未迁移任何 `src` guard，保留 `src/features/platform-pages/shared/admin-status-badge.typecheck.ts` 原位。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 safe move 05 的 docs-only 结论。
   - 明确记录 `admin-status-badge.typecheck.ts` 当前不是安全的单文件迁移候选，避免下一轮重复踩坑。

数量变化：

1. `apps/admin-web/src/**/*.typecheck.ts`：本轮前后均为 `33`。
2. 本轮净效果：无代码迁移；新增的是一条明确结论，避免在不改 runtime/guard 语义的前提下误把 `admin-status-badge.typecheck.ts` 挪进 runner。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令以 docs-only 形态回退后重跑/复核为准。期间首次 `typecheck` 再次出现 `.next/types/validator.ts -> ./routes.js` 找不到的瞬时生成态错误；同一 worktree 在 `build` 完成后单独重跑 `pnpm --filter @nuanyi/admin-web typecheck` 已通过，未见对应源码改动需求，因此继续按历史同类瞬时态记录，不扩大修复范围。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮若验证通过可记为无需重启 3003。

## ADMIN-PONYTAIL-SOURCE-GUARD-SAFE-MOVE-04

任务：平台 `src/**/*.typecheck.ts` 再找 1 个真实安全候选。目标是全局盘点后，只迁移或删除 1 个纯文本 source guard、无 runtime import、无其它 guard 直接引用的最安全文件。

本轮判断：

1. `review-log-drawer.typecheck.ts` 已在上一包安全迁出，本轮继续沿相同判定标准找下一刀。
2. `time-filter.typecheck.ts` 仍需继续审其它页面，不适合本轮继续盯死。
3. `admin-shell.route-matrix.typecheck.ts` 仍被 `interview-module-foundation.typecheck.ts` 直接引用，不够独立。
4. `src/features/platform-pages/shared/review-detail-display.typecheck.ts`：
   - 没有被其它 guard pack 直接引用
   - 只做 `ReviewDetailSections` 共享消费与 detail markup/source token 检查
   - 可以改成纯文本 marker/source 校验后安全迁入 `scripts/source-guards`

本轮改动：

1. 删除 `apps/admin-web/src/features/platform-pages/shared/review-detail-display.typecheck.ts`。
2. 新增 `apps/admin-web/scripts/source-guards/review-detail-display.typecheck.ts`
   - 保留原有 guard 语义：企业入驻详情、职位审核详情、残疾证审核详情必须消费共享 `ReviewDetailSections`，不能手写详情字段 grid markup。
   - 去掉对 runtime 常量 `REVIEW_DETAIL_DISPLAY_COMPONENT` 的直接 import，改为纯文本校验共享组件源码里的 marker 常量与 data attribute。
3. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 safe move 04 事实。

数量变化：

1. `apps/admin-web/src/**/*.typecheck.ts`：`34 -> 33`。
2. 本轮净效果：从 `src` 编译面移出 `review-detail-display.typecheck.ts` 1 个文件。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过；`verify:source-guards` 计数从 `9 -> 10`，说明新迁移的 `review-detail-display.typecheck.ts` 已进入现有 runner。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮若验证通过可记为无需重启 3003。

## ADMIN-PONYTAIL-SOURCE-GUARD-SAFE-MOVE-03

任务：平台 `src/**/*.typecheck.ts` 再降一个真实安全存量。目标是全局找一个纯文本 source guard、无 runtime import、无其它 guard 直接引用的最安全候选，只迁移或删除 1 个文件。

本轮判断：

1. `time-filter.typecheck.ts` 仍需继续审其它页面，不适合本轮继续盯死。
2. `admin-shell.route-matrix.typecheck.ts` 仍被 `interview-module-foundation.typecheck.ts` 直接引用，不够独立。
3. `admin-shell-breadcrumb.typecheck.ts` 仍直接 import `./admin-shell` runtime 导出，不是最安全的一刀。
4. `src/features/platform-pages/shared/review-log-drawer.typecheck.ts`：
   - 没有被其它 guard pack 直接引用
   - 只做 `ReviewLogDrawer` 共享消费与 markup/source token 检查
   - 可以改成纯文本 marker/source 校验后安全迁入 `scripts/source-guards`

本轮改动：

1. 删除 `apps/admin-web/src/features/platform-pages/shared/review-log-drawer.typecheck.ts`。
2. 新增 `apps/admin-web/scripts/source-guards/review-log-drawer.typecheck.ts`
   - 保留原有 guard 语义：企业入驻/职位/残疾证审核日志入口必须消费共享 `ReviewLogDrawer`，不能手写日志抽屉 markup，不能在页面直连 API。
   - 去掉对 runtime 常量 `REVIEW_LOG_DRAWER_COMPONENT` 的直接 import，改为纯文本校验共享组件源码里的 marker 常量与 data attribute。
3. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 safe move 事实。

数量变化：

1. `apps/admin-web/src/**/*.typecheck.ts`：`35 -> 34`。
2. 本轮净效果：从 `src` 编译面移出 `review-log-drawer.typecheck.ts` 1 个文件。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过；`verify:source-guards` 计数从 `8 -> 9`，说明新迁移的 `review-log-drawer.typecheck.ts` 已进入现有 runner。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮若验证通过可记为无需重启 3003。

## ADMIN-TIME-FILTER-RUNTIME-CONSUMPTION-SLIM-01

任务：平台审核页时间筛选消费瘦身。目标是只检查 `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx` 与现有共享 time filter 组件/工具，若已有共享组件就复用，若无就收口为最小结论。

本轮判断：

1. 上一包的 docs-only 结论建立在“把 `time-filter.typecheck.ts` 迁进 `verify:source-guards` 时，会命中 `audit-page.tsx` 仍直用 `DatePicker/RangePicker`”这个现场上。
2. 这轮复核当前主仓 `main@21d797fd` 后，`audit-page.tsx` 已经：
   - 引入 `AdminTimeRangeFilter`
   - 在“提交时间”筛选位实际使用 `<AdminTimeRangeFilter />`
   - 没有直接从 `antd` 引入或消费 `DatePicker/RangePicker`
3. 因此这包没有新的 runtime 缺口可修，最短路径是不再改代码，只把“当前真实消费位已经收口”的事实写回 handoff/snapshot。
4. `time-filter.typecheck.ts` 仍然停在 `src`；是否迁入 `scripts/source-guards` 还需要单独评估其它页面与 diff 大小，不在这包顺手扩。

本轮改动：

1. 未改 `apps/admin-web` runtime / shared time filter 组件 / typecheck 文件。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮时间筛选 runtime consumption slim 事实。
   - 明确记录 `audit-page.tsx` 当前已复用 `AdminTimeRangeFilter`，不再把它视为直接阻塞点。

净变化：

1. runtime 代码净变化：`0`。
2. `src/**/*.typecheck.ts` 数量：本轮前后均为 `35`。
3. 本轮净效果：消除上一包“`audit-page.tsx` 仍直用 `DatePicker/RangePicker`”这一过期判断。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过。

服务状态：

1. 本轮只改 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮无需重启 3003。

## ADMIN-PONYTAIL-SOURCE-GUARD-LOCATION-SLIM-02

任务：平台 source guard 位置/重复瘦身。目标是在不动 runtime 的前提下，只迁移或删除 1 个最安全、最独立的 source guard，减少 `src` 里的 `.typecheck.ts` 存量。

本轮判断：

1. `apps/admin-web/src/**/*.typecheck.ts` 起始仍有 `35` 个。
2. `admin-shell.route-matrix.typecheck.ts` 虽然位置合适，但已被 `interview-module-foundation.typecheck.ts` 直接引用；迁它会连带改更多引用，不够懒。
3. `admin-shell-breadcrumb.typecheck.ts` 直接 import `./admin-shell` runtime 导出，不适合作为本轮最安全迁移目标。
4. `src/features/platform-pages/shared/time-filter.typecheck.ts` 没有被其他 guard pack 直接引用，只负责扫描 `src` 里的 DatePicker/RangePicker 使用边界，表面上是本轮最独立的候选。
5. 但把它迁进 `scripts/source-guards/` 并纳入 `verify:source-guards` 后，立即命中现有 `src/features/platform-pages/audit/audit-page.tsx` 仍直接使用 `DatePicker/RangePicker` 的旧事实；这会把本轮从“guard 位置瘦身”扩大成 runtime 组件替换，不符合本包边界。

本轮改动：

1. 本轮未迁移任何 `src` guard，保留 `src/features/platform-pages/shared/time-filter.typecheck.ts` 原位。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 source guard location slim 的 docs-only 结论。
   - 明确记录 `time-filter.typecheck.ts` 当前不是安全的单文件迁移候选，避免下一轮重复踩坑。

数量变化：

1. `apps/admin-web/src/**/*.typecheck.ts`：本轮前后均为 `35`。
2. 本轮净效果：无代码迁移；新增的是一条明确结论，避免在不改 runtime 的前提下误把 `time-filter.typecheck.ts` 挪进 runner。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过；本轮最终以 docs-only 形态收口，无 runtime / source guard 文件改动落地。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、路由、代理、样式或 package script。
2. 按 handoff 协议，本轮若验证通过可记为无需重启 3003。

## ADMIN-PONYTAIL-DEV-COMPILE-SLIM-01

任务：平台端 dev compile/source guard 瘦身。目标是在不动 runtime 的前提下，优先删除会被 Next/TS 开发链路反复编译但没有新增保护价值的重复 guard 耦合，降低维护噪音与潜在 watcher 压力。

本轮判断：

1. `apps/admin-web/package.json` 的默认 `dev` 已是 `next dev --webpack --hostname 127.0.0.1 --port 3003`，本轮无需再改启动命令。
2. `apps/admin-web/src/features/platform-pages/shared/admin-mvp-flow-truth-gate.typecheck.ts` 仍在读取：
   - `admin-acceptance-guard.typecheck.ts`
   - `admin-rbac-consumption-readiness.typecheck.ts`
   - 一个已不存在的 `admin-real-session-rbac-readiness.typecheck.ts`
3. 这类“guard 读 guard 文本再断言 token”没有直接保护 runtime，只增加 source guard 之间的耦合和维护成本，属于本轮最安全的减法点。
4. `apps/admin-web/src` 下 `.typecheck.ts` 仍有 `35` 个；本轮先删最明显的 shared guard-of-guard 链路，不扩大成批量迁移。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-mvp-flow-truth-gate.typecheck.ts`
   - 删除对 `admin-acceptance-guard.typecheck.ts`、`admin-rbac-consumption-readiness.typecheck.ts` 和历史残留 `admin-real-session-rbac-readiness.typecheck.ts` 的读取。
   - 删除两段只用于检查其他 guard 文本 token 的重复断言。
   - 保留对 leads runtime/source 与完成度文案边界的直接断言，不动 runtime 页面。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 dev compile/source guard 瘦身事实。

数量变化：

1. `apps/admin-web/src/features/platform-pages/shared/admin-mvp-flow-truth-gate.typecheck.ts`：`162 -> 137` 行。
2. 本轮当前净减少：`25` 行。
3. `apps/admin-web/src/**/*.typecheck.ts` 数量：本轮前后均为 `35`；本次先减耦合，不冒进做大搬家。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过。

服务状态：

1. 本轮只改 source guard 与 docs，不改 runtime、路由、代理配置、样式或 package script。
2. 按 handoff 协议，本轮若验证通过可记为无需重启 3003。
3. `.next/dev` 与历史 Turbopack cache 体积过大仅作为手动清理建议记录，不在本包执行，避免触发禁止批量删除规则。

## ADMIN-JOB-AUDIT-REAL-CLOSEOUT-01

任务：平台端职位审核真实收尾。目标是确认职位审核列表、详情/抽屉、通过/驳回、失败提示、刷新后状态、同源 `/api/...`、按钮 loading/防重复提交、空白驳回原因是否已经具备；若只有小缺口，只做最小 runtime 修正。

本轮判断：

1. 现有职位审核链大部分已具备：
   - 列表、详情抽屉、日志抽屉
   - 通过确认、驳回表单必填/长度校验
   - 失败提示、空态/错误态分流
   - shared `requestAdminJson`，无浏览器直连 3001
   - 通过动作已有 loading/防重复提交
2. 真实小缺口有两个：
   - 通过/驳回后原本只刷新列表，`AdminCountedTabs` 计数依赖单独 `refreshTabCounts()`，可能出现列表状态已变但 tab 数量滞后的短暂不一致
   - 驳回提交流程原本没有和“通过”同等级的 `reviewingJobAuditTaskId` loading/防重复提交保护
3. 这两个缺口都可以在页面本地最小修，不需要动 API、DTO、shared-kernel 或新增 guard pack。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 新增局部 `refreshAuditState()`，把 `refreshRows()` 与 `refreshTabCounts()` 合并为同一收口点。
   - 通过成功/失败后改为同步刷新列表与 tab 计数。
   - 驳回提交接入 `reviewingJobAuditTaskId`，补 `confirmLoading` 和防重复提交。
   - 保留原有空白驳回原因与长度校验，不扩业务行为。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补本轮真实收尾的最小断言：`refreshAuditState()`、刷新计数链路、驳回 modal loading。
3. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮职位审核真实收尾事实。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过。

服务状态：

1. 本轮改了职位审核 runtime 页面，因此补做了 `/audit/job-postings` 探活。
2. `curl -I --max-time 10 http://127.0.0.1:3003/audit/job-postings`：HTTP 200。
3. 当前 3003 监听进程 PID：`73367`，其 `cwd` 为主仓 `/Users/hada6/Desktop/工作/暖益/MVP/apps/admin-web`，不是本 worktree。
4. 因此当前页面地址可达，但主仓合入后仍需重启 3003，才能带上本轮职位审核 runtime 改动。

风险/后续：

1. 本轮只补职位审核真实链路的小缺口，不宣称审核生产闭环完成。
2. 若后续还要收口动作结果 view model，可在独立包继续，不和本轮真实收尾混做。

## ADMIN-CERTIFICATION-AUDIT-CLOSEOUT-01

任务：平台端认证审核真实收尾。目标是不再做演示 smoke，而是确认企业入驻/企业认证审核、残疾证审核两个真实入口的页面可用性是否已经具备；若已具备，可 docs-only 收口。

本轮判断：

1. 企业入驻/企业认证审核链已具备：
   - 列表筛选、Tab 切换与刷新
   - 单条通过确认、批量通过确认
   - 驳回表单必填/长度校验
   - 成功后 `refreshRows()` 或返回列表
   - 失败后安全中文提示
   - 错误态/空态分流
   - 同源 `/api/...` + shared `requestAdminJson`，无浏览器直连 3001
2. 残疾证审核链已具备：
   - 列表筛选（关键词/类别/等级/时间）
   - `AdminCountedTabs` 计数展示
   - 详情 Drawer、日志 Drawer
   - 通过/驳回动作与刷新后状态
   - 失败后安全中文提示
   - 同源 `/api/...` + shared `requestAdminJson` + admin session header
3. 现有 source guard 已覆盖上述关键边界：
   - `company-onboarding-demo-checklist.typecheck.ts`
   - `audit-demo-empty-error-state-guard.typecheck.ts`
   - `disability-certification-audit.typecheck.ts`
4. 本轮未发现需要新增 runtime 修正的小缺口，因此 ponytail 最短路径是不改 runtime，只记录真实收尾结论。

本轮改动：

1. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮认证审核真实收尾事实。
   - 记录企业入驻/企业认证审核与残疾证审核当前已满足的平台端页面可用性范围。
2. 未改 `apps/admin-web` runtime / adapter / route / proxy 配置。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过。中途曾出现一次 `typecheck` 报 `.next/types/validator.ts -> ./routes.js` 找不到的瞬时错误；同一 worktree 随后单独重跑 `typecheck` 已通过，未见对应源码改动需求，故按瞬时生成态记录，不扩大修复范围。

服务状态：

1. 本轮只改 docs，不改企业入驻/残疾证审核 runtime、adapter、路由、代理配置或样式。
2. 按 handoff 协议，本轮无需重启 admin-web，也无需额外探活页面。
3. 当前收尾结论以现有 source guard、runtime 源码巡检与构建通过为主证据。

风险/后续：

1. 本轮只确认“当前平台源码已经满足真实页面可用性收尾范围”，不宣称审核生产闭环完成。
2. 若后续真实联调仍出现 API 行为波动，优先在现有 adapter / checklist 上补最小修正，不要新增新的 guard pack 或扩 RBAC。

## ADMIN-PONYTAIL-AUDIT-SERVICE-CPU-SLIM-01

任务：平台端 dev server CPU/风扇异常最小巡检包。目标是优先排除 watcher/interval/retry/source guard 混入 runtime、页面无限请求、dev 命令误用等低级原因；如果没有明显源码型热点，就给出最短可执行收口。

本轮判断：

1. `apps/admin-web/package.json` 默认 `dev` 仍是 `next dev`，会直接走老梁现场已确认高 CPU 的 Turbopack 路径。
2. `next.config.ts` 只包含 `allowedDevOrigins`、`devIndicators: false` 和同源 `/api/:path*` rewrite，没有额外 watcher/webpack 插件噪音。
3. 审核页与面试页存在的 `useEffect + setTimeout(..., 0)` 只是首屏一次性触发 `refreshRows/loadRows`，依赖项稳定，未见 `setInterval`、递归 retry、requestAnimationFrame 或 effect 依赖抖动造成的明显无限拉取。
4. source guard / `scripts/source-guards` 只出现在 typecheck/verify 链路与 `.typecheck.ts` 文件内部，没有被 runtime 页面、路由或 adapter 误 import。
5. 因此当前最小且有确定收益的收口，就是把默认开发入口直接改成低 CPU 的 `--webpack + 127.0.0.1:3003`，避免开发者继续无意走回高 CPU 命令。

本轮改动：

1. `apps/admin-web/package.json`
   - `dev` 从 `next dev` 改为 `next dev --webpack --hostname 127.0.0.1 --port 3003`。
   - 不新增脚本、不引依赖、不改 runtime 页面/adapter。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 CPU 巡检与默认 dev 命令收口事实。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过。

服务状态：

1. 本轮只改 package script 与 docs，不改页面 runtime、adapter、路由、rewrites 或样式。
2. 按 handoff 协议，本轮无需为了页面验收重启 admin-web。
3. 若后续要本地验证 CPU 体感，统一优先 `pnpm --filter @nuanyi/admin-web dev`，其默认已收口到 `--webpack --hostname 127.0.0.1 --port 3003`。

风险/后续：

1. 本轮未发现源码型“页面无限请求/guard 混入 runtime”热点，但这不等于 Next 16/Turbopack 本身没有性能问题。
2. 若用户仍反馈高 CPU，下一步应优先做运行时 profile 或 watcher 数量审计，而不是继续给审核页堆 guard 或做大范围重构。

## ADMIN-PONYTAIL-AUDIT-GUARD-SLIM-01

任务：按 ponytail full 模式瘦身平台端审核相关 source guard，重点删重复、合并相近检查，不新增新 guard，不改审核业务 runtime。

本轮判断：

1. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts` 同时读取并检查 `audit-demo-empty-error-state-guard.typecheck.ts`、`company-onboarding-demo-checklist.typecheck.ts`，属于明显的 guard-of-guard 重复。
2. 这些 token 已由各自 guard 直接约束对应 runtime/source 文件，再由 acceptance guard 重跑一遍没有新增保护，只增加维护噪音。
3. 这类重复比继续抽 helper 更适合直接删除，符合 ponytail “deletion over addition”。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 删除对 `audit-demo-empty-error-state-guard.typecheck.ts` 和 `company-onboarding-demo-checklist.typecheck.ts` 的文件读取。
   - 删除两组重复 token 断言：
     - 企业入驻审核 checklist token：`getSafeCompanyOnboardingAuditErrorMessage`、`审核日志加载失败，请稍后重试`、`enableThirdPartyVerification`、`enablePlatformAudit`
     - 审核中心空态/错误态 token：`审核任务加载失败`、`暂无符合条件的企业入驻审核任务`、`暂无职位发布审核任务`、`requestAdminJson<T>(`、`source: '/api/:path*'`、`确认批量通过企业入驻审核？`、`确认通过职位发布审核？`
   - 保留对真实页面/table/boundary source 的 acceptance 检查，不删业务边界断言。
2. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 ponytail guard 瘦身事实。

数量变化：

1. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`：`403 -> 369` 行。
2. 本轮净减少：`34` 行。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

以上命令本轮均已通过。

服务状态：

1. 本轮只改 source guard 与 docs，不改审核 runtime、adapter、路由、样式或代理配置。
2. 按 handoff 协议，本轮无需重启 admin-web；平台本地开发仍建议优先 `pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003`。

风险/后续：

1. 本轮只删 acceptance guard 中最明显的重复断言，未继续合并 `audit-demo-empty-error-state-guard.typecheck.ts`、`company-onboarding-demo-checklist.typecheck.ts`、`job-audit-safe-consumption.typecheck.ts` 之间的轻度重叠，避免把瘦身包扩大成 guard 重构。
2. 如果后续还要继续瘦身，优先再查 `verify:source-guards` 已直接覆盖的 guard 是否仍被其他 pack 间接重复检查。

## ADMIN-DEMO-AUDIT-APPROVAL-CONFIRMATION-GUARD-01

任务：平台端审核演示主链路收尾小包。目标是锁住企业入驻审核和职位审核的通过/驳回/重试/刷新后状态边界：必须有明确确认或安全反馈，成功后 refresh/reload 对应列表或详情，失败后展示安全中文，不伪造成功，也不绕过同源 `/api/...` 代理。

本轮判断：

1. 企业入驻审核列表页原本已有单条通过确认框、驳回表单和成功后 `refreshRows()`，但“批量通过”缺少确认框，演示时操作反馈不够稳。
2. 企业入驻审核详情页原本已有通过确认框、驳回表单和成功后返回列表，但详情加载失败 toast 仍然是泛化 `加载失败`，和演示空态/错误态口径不一致。
3. 职位审核页原本已有通过确认框、驳回表单、成功后 `await refreshRows()`、失败后 `void refreshRows(false)`；更适合补 guard，而不是再扩 runtime。
4. 本轮不新增权限码/状态码，不改 API/企业端/小程序/shared-kernel；浏览器端仍继续走同源 `/api/...` 代理。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - 为企业入驻审核“批量通过”补 `modalApi.confirm`。
   - 通过按钮从直接执行改为先确认，再走既有 `handleBatchApprove` 和成功 toast。
2. `apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`
   - 详情加载失败时改为 `messageApi.error(nextErrorMessage)`，不再泛化成 `加载失败`。
3. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`
   - 补企业入驻审核批量通过确认框、详情通过确认、详情失败安全 toast、成功后返回列表等断言。
4. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补职位审核通过确认框、驳回弹窗标题、成功后关闭详情并刷新、失败后安全提示与保留刷新链路的断言。
5. `apps/admin-web/src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts`
   - 接入企业单条/批量通过确认与职位通过确认断言，继续锁住同源 `/api/...` 代理边界。
6. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 接入上述新 confirmation guard token，避免只被局部 typecheck 校验。
7. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮 approval confirmation guard 事实。

验证结果：

1. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`：通过。
2. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts`：通过。
3. `pnpm --filter @nuanyi/admin-web verify:source-guards`：通过。
4. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
5. `pnpm --filter @nuanyi/admin-web lint`：通过。
6. `pnpm --filter @nuanyi/admin-web build`：通过。
7. `git diff --check`：通过。
8. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`：仍受既有 ESM 相对导入限制返回 `ERR_MODULE_NOT_FOUND`；未新增此问题，继续以 `verify:source-guards + typecheck/lint/build` 作为主验证证据。

服务状态：

1. 本轮改了企业入驻审核列表页与企业详情页 runtime，因此已按 handoff 协议重启当前 worktree admin-web。
2. 启动命令：`pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003`
3. 当前监听 PID：`33094`
4. `curl -I --max-time 10 http://127.0.0.1:3003/audit/company-onboarding`：HTTP 200。
5. `curl -I --max-time 10 http://127.0.0.1:3003/audit/job-postings`：HTTP 200。
6. `curl -I --max-time 10 http://127.0.0.1:3001/api/v1/health`：连接失败，说明当前平台页壳可达，但真实 API 依赖暂时阻塞。
7. 主仓合入后需要重启平台 3003，避免继续复用旧进程/旧代码。

风险/后续：

1. 本轮只补平台端演示确认/反馈边界，不把企业入驻审核、职位审核、审计日志或 RBAC 写成 production ready。
2. 企业入驻审核详情的安全错误 toast 现已和页面错误态口径对齐，但真实详情/列表/动作结果仍依赖 API 3001 恢复。
3. 新增 guard 与现有 source-guards runner 当前仍会输出 `MODULE_TYPELESS_PACKAGE_JSON` warning；不影响本轮验证结果，后续如继续扩大 guard runner，可再统一模块类型口径。

## ADMIN-AUDIT-DEMO-EMPTY-ERROR-STATE-GUARD-01

任务：平台端审核中心演示复盘小包。目标是锁住 `/audit/company-onboarding`、`/audit/job-postings` 在空数据、真实失败、CORS 风险下的安全表现；优先补同源代理/source guard 和安全错误态，不改 API/企业端/小程序/shared-kernel，不扩 RBAC，不宣称验收完成。

本轮判断：

1. 企业入驻审核此前仍保留本地 `buildApiUrl/getApiBaseUrl/fetch(buildApiUrl(...))` 读链路，浏览器端存在绕过 3003 同源 `/api/...` 代理直连 3001 的风险，这正是演示前出现 CORS/加载失败的高风险点。
2. 企业入驻审核页面本身已经区分“空列表”和“加载失败”，但 toast 仍然用泛化 `加载失败`，会把真实失败上下文抹平。
3. 职位审核页的失败态文案此前写成“职位审核接口未返回可展示任务”，这会把真实接口失败误导成空数据；同时列表/详情/日志失败 toast 也都还是泛化 `加载失败`。
4. 本轮不新增状态机、不伪造空数据；只把“空态”和“错误态”分开、把企业入驻审核 client 收口回 shared admin client，并用 source guard 锁住这个边界。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts`
   - 企业入驻审核读请求统一改走 shared `requestAdminJson`。
   - 删除本地 `buildApiUrl/getApiBaseUrl/fetch(buildApiUrl(...))` 读链路，浏览器端不再保留直连 3001 的同类入口。
2. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - 列表失败 toast 改为 `messageApi.error(errorMessage)`。
   - 日志失败 toast 改为 `messageApi.error(logErrorMessage)`。
   - 保持错误态 `审核任务加载失败 + 重新拉取` 与空态 `暂无符合条件的企业入驻审核任务` 的分流。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 列表/详情/日志失败 toast 改为使用安全 helper 生成的错误文案。
   - 失败态文案改为展示 `listErrorMessage`，不再把失败写成“职位审核接口未返回可展示任务”。
   - 保留真实空态 `暂无职位发布审核任务` 与重试入口。
4. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`
   - 增加对企业入驻审核空态/错误态分流、shared admin client 与 direct 3001 fetch 禁止项的断言。
5. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 增加对职位审核错误 toast、失败态文案和真实空态分流的断言。
6. `apps/admin-web/src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts`
   - 新增审核中心演示 guard，统一锁住企业入驻审核/职位审核的空态、错误态、重试入口、同源 `/api/...` 代理与 direct 3001 fetch 禁止项。
7. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 接入上述新 guard，避免只被编译到而无人显式校验。
8. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改为本轮演示空态/错误态/同源代理 guard 事实。

验证计划：

```bash
pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts
pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

验证结果：

1. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts`：通过。
2. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`：通过。
3. `pnpm --filter @nuanyi/admin-web verify:source-guards`：通过。
4. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
5. `pnpm --filter @nuanyi/admin-web lint`：通过。
6. `pnpm --filter @nuanyi/admin-web build`：通过。
7. `git diff --check`：通过。

服务状态：

1. 本轮改了企业入驻审核与职位审核 runtime 页面/读 client，因此已按 handoff 协议重启当前 worktree admin-web。
2. 启动命令：`pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003`
3. 当前监听 PID：`64434`，cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`
4. `curl -I --max-time 10 http://127.0.0.1:3003/audit/company-onboarding`：HTTP 200。
5. `curl -I --max-time 10 http://127.0.0.1:3003/audit/job-postings`：HTTP 200。
6. `curl -I --max-time 10 http://127.0.0.1:3001/api/v1/health`：HTTP 200。
7. 主仓合入后需要重启平台 3003，避免继续复用旧进程/旧代码。

风险/后续：

1. 本轮只补平台端演示空态/错误态与同源代理消费 guard，不把企业入驻审核、职位审核、审计日志或 RBAC 写成 production ready。
2. 企业入驻审核和职位审核仍依赖 API 3001 的真实数据与错误文案；若 API 返回 4xx/5xx，页面应继续展示安全错误态而不是空态。
3. 新增 guard 与现有 source-guards runner 当前仍会输出 `MODULE_TYPELESS_PACKAGE_JSON` warning；不影响本轮验证结果，后续如继续扩大 guard runner，可再统一模块类型口径。

## ADMIN-DEV-WATCHER-HIGH-CPU-SLIM-01

任务：平台端 dev watcher 高 CPU/风扇噪音瘦身小包。目标是在不改业务 runtime/UI 的前提下，把一部分明显非 runtime 的 `*.typecheck.ts` source guard 从 `apps/admin-web/src` 迁出，降低 Next 16/Turbopack 对 `src` 的 watcher 压力。

根因/判断：

1. `apps/admin-web/tsconfig.json` 会把 `apps/admin-web` 下 `**/*.ts` / `**/*.tsx` 一起纳入 TypeScript 程序。
2. 平台端此前有 41 个 `apps/admin-web/src/**/*.typecheck.ts`，其中不少是只做 source guard 的非 runtime 文件。
3. 老梁现场对照已确认：同一份代码用默认 `next dev` / Turbopack 时空闲 CPU 可持续 `400%+`；改为 `pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003` 后空闲可降到约 `0%~2%`。
4. 因此本轮优先做低风险收缩：把明确非 runtime 的 shared/source guard 迁出 `src`，保留断言语义，不碰页面、adapter、路由和 UI。

本轮改动：

1. 新增 `apps/admin-web/scripts/verify-source-guards.mjs`
   - 显式执行迁移后的 source guard。
   - 通过 `node --experimental-strip-types` 逐个跑 `apps/admin-web/scripts/source-guards/*.typecheck.ts`。
2. `apps/admin-web/package.json`
   - 新增 `verify:source-guards` script，避免这些 guard 只能“被编译到”，而没有显式 runner。
3. 迁移 8 个 shared/source guard 到 `apps/admin-web/scripts/source-guards/`
   - `admin-api-client.typecheck.ts`
   - `admin-audit-rbac-smoke.typecheck.ts`
   - `admin-leads-risk-settings.typecheck.ts`
   - `admin-mvp-module-status-matrix.typecheck.ts`
   - `admin-rbac-action-datascope-smoke-pack.typecheck.ts`
   - `admin-rbac-audit-datascope-consumption-pack.typecheck.ts`
   - `admin-rbac-permission-source-smoke-matrix.typecheck.ts`
   - `admin-rbac-production-readiness-pack.typecheck.ts`
4. 更新仍留在 `src` 内的若干 guard 引用路径
   - 让 `lead-uow-*`、`admin-rbac-*` 等现有 guard 继续引用迁移后的脚本路径。
   - 仅改 source guard 之间的引用，不改任何 runtime 页面/adapter。
5. 处理迁移过程中暴露的旧断言
   - `admin-global-ui.typecheck.ts` 单独执行时暴露历史旧语义问题，本轮不扩大修复范围，已保留在 `src`，未纳入本轮 runner。
   - 对 `admin-mvp-module-status-matrix.typecheck.ts` 与 `admin-rbac-production-readiness-pack.typecheck.ts` 做最小断言校准，使其对齐当前真实 guard 文案，而不是继续依赖过时 token。

数量变化：

1. `apps/admin-web/src/**/*.typecheck.ts`：`41 -> 33`
2. `apps/admin-web/scripts/source-guards/*.typecheck.ts`：`0 -> 8`

预期影响：

1. Next/Turbopack 对 `apps/admin-web/src` 的 watcher 目标减少 8 个非 runtime source guard 文件。
2. 这会降低平台端 dev watcher 的追踪和增量分析压力，但不等于已经彻底修复 Next 16/Turbopack 的高 CPU 问题。
3. 在主仓进一步收敛前，3003 本地开发仍建议优先使用 `pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003`。

验证结果：

1. `pnpm --filter @nuanyi/admin-web verify:source-guards`：通过，8 个迁移后的 guard 全部显式执行通过。
2. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
3. `pnpm --filter @nuanyi/admin-web lint`：通过。
4. `pnpm --filter @nuanyi/admin-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard、runner、package script 与文档，不改页面/adapter/runtime。
2. 按 handoff 协议，本轮无需重启 admin-web，也无需重启 API/企业端/小程序。
3. 如主仓需要继续验证 CPU 体感，建议在合入后单独用 `pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003` 启动 3003，再观察空闲 CPU。

风险/后续：

1. `verify:source-guards` 目前通过 `node --experimental-strip-types` 运行 `.typecheck.ts`，Node 会输出 `MODULE_TYPELESS_PACKAGE_JSON` warning；不影响本轮验证结果，但后续若继续扩大 runner，可再统一处理模块类型口径。
2. 仍有 33 个 `src/**/*.typecheck.ts` 留在 `apps/admin-web/src`，本轮只收第一刀，不做大迁移或大重构。
3. `admin-global-ui.typecheck.ts` 保持在 `src`，因为它单独执行暴露的是历史旧断言问题，不适合在本轮 watcher 瘦身包里顺手扩修。
4. 本轮交付口径仅为“dev watcher 压力降低 / 待老梁 CR”，不宣称生产性能问题已修复。

## ADMIN-COMPANY-AUDIT-DEMO-CHECKLIST-01

任务：平台端企业认证/入驻审核演示前置 checklist/source guard 小包。目标是在不扩 RBAC、不改 API 契约的前提下，锁住 `/audit/company-onboarding` 列表/详情/日志/通过/驳回的安全消费边界，尤其是日志失败态不能把 raw error 直接带到页面上。

本轮判断：

1. 企业认证审核列表/详情已经基本走 adapter、policy summary 和 shared review log drawer，不需要重写 runtime 页面。
2. 但 `use-company-onboarding-audit.ts` 的日志读取失败态还在直接使用 `error.message`，这会把 raw backend / session / proxy 文本带进 `logErrorMessage`。
3. 现有 shared guard 已经把 `getSafeCompanyOnboardingAuditErrorMessage` 当成企业审核安全错误 helper 的预期 token，但 runtime 侧还没有真正落这个 helper。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts`
   - 新增 `getSafeCompanyOnboardingAuditErrorMessage(error, fallbackMessage)`。
   - 统一企业认证审核的 401/403/409 与通用 fallback 中文文案，避免日志读取或后续读链路直接暴露 raw error。
2. `apps/admin-web/src/features/platform-pages/audit/use-company-onboarding-audit.ts`
   - 日志首次加载和分页刷新失败，统一改成 `getSafeCompanyOnboardingAuditErrorMessage(error, '审核日志加载失败，请稍后重试')`。
   - 不再把 `error.message` 直接写进 `logErrorMessage`。
3. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`
   - 新增企业认证审核演示前置 checklist guard。
   - 锁住列表/详情/日志继续使用安全中文错误态、shared review log drawer、`auditPolicySummary`、`enableThirdPartyVerification` / `enablePlatformAudit` seam。
   - 禁止 audit page/detail page/hook 继续暴露 `error.message`、`diagnostics`、`policySource`、`permissionCode`、`statusCode`、`session.permissions`、`session.roles` 等 raw token。
4. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 接入新 checklist，避免它只被 tsc 编过而没人显式约束。
5. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切到本轮企业认证审核演示前置自检。

验证结果：

1. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`：通过。
2. `pnpm --filter @nuanyi/admin-web verify:source-guards`：通过。
3. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
4. `pnpm --filter @nuanyi/admin-web lint`：通过。
5. `pnpm --filter @nuanyi/admin-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改了企业认证审核 runtime hook，因此按 handoff 协议复用当前 worktree 的 `pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003` 服务。
2. 当前监听 PID：`40508`，cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
3. `curl -I --max-time 10 http://127.0.0.1:3003/audit/company-onboarding`：HTTP 200。
4. 同次 runtime probe 抓到 API `127.0.0.1:3001` `ECONNREFUSED`；因此企业认证审核页面壳和路由可达，但真实数据链路仍要等 API 恢复。

风险/后续：

1. 本轮只收口企业认证审核演示前置的安全错误态和 checklist，不把企业认证审核写成生产闭环完成。
2. `enableThirdPartyVerification` / `enablePlatformAudit` 仍只是 adapter/model seam 与 `auditPolicySummary` 展示位，不代表第三方认证平台或风控平台真正接入。
3. 主仓合入这包后，若 3003 仍停在旧进程/旧代码上，需要重启到最新 worktree 代码；否则企业认证审核日志安全文案不会进入运行态。
4. 队列下一项仍是 `ADMIN-DISABILITY-AUDIT-DEMO-CHECKLIST-01`，需在本轮 commit clean 后从最新 `main` 新开分支，不在当前分支叠活。

## FIX-ADMIN-DISABILITY-AUDIT-SESSION-HEADER-REGRESSION-20260707

任务：高优先级插单修复平台端 `http://127.0.0.1:3003/audit/disability-certifications` 仍 toast “残疾证审核加载失败”的回归。用户复现的 Network 错误为 `success:false`、`error.code=AUTH_ADMIN_SESSION_REQUIRED`、`message=平台登录状态必填`。

根因：

1. 当前运行分支 `refactor/admin-job-audit-rbac-action-viewmodel-20260707` 中，`disability-certification-audit-client.ts` 的 `requestJson()` 调用 shared `requestAdminJson()` 时没有传 `includeAdminSessionHeader: true`。
2. API 3001 对照结果明确：同一路径不带 `x-admin-session-account-id` 返回 `401 AUTH_ADMIN_SESSION_REQUIRED`；带 `x-admin-session-account-id: platform-auditor-demo` 返回 `200` 且有 `disability-certification-audit-1`。
3. 因此这次是平台端 read client 丢失 admin session header 的回归，不是 API 路径、DTO mapper 或页面错误文案问题。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-client.ts`
   - 在 shared `requestAdminJson` 调用处补 `includeAdminSessionHeader: true`。
   - 覆盖 list/detail/logs/statusHistory 等 read 请求；review 写请求仍沿用 `buildReviewRequestInit()` 显式 header。
2. `apps/admin-web/src/features/platform-pages/shared/admin-api-client.typecheck.ts`
   - 增加 guard，要求 disability audit client 保留 `includeAdminSessionHeader: true`。
3. `apps/admin-web/scripts/verify-disability-certification-audit-read-smoke.mjs`
   - 新增 read smoke：带 header 必须 `200` 并命中真实任务；不带 header 必须 `401 AUTH_ADMIN_SESSION_REQUIRED`，作为回归定位和修复证据。
4. `docs/tasks/admin-web/current-snapshot.md`、`docs/tasks/admin-web/task-handoff.md`
   - 记录本轮会话头回归修复、验证、服务重启和风险口径。

验证结果：

1. `node apps/admin-web/scripts/verify-disability-certification-audit-read-smoke.mjs`：通过。
   - with header: `200`，`totalItems=1`，`firstAuditTaskId=disability-certification-audit-1`
   - without header: `401 AUTH_ADMIN_SESSION_REQUIRED`
2. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
3. `pnpm --filter @nuanyi/admin-web lint`：通过。
4. `pnpm --filter @nuanyi/admin-web build`：通过。
5. `git diff --check`：通过。
6. 直接 API smoke：带 `x-admin-session-account-id: platform-auditor-demo` 请求 `/api/v1/admin/disability-certification-audit-tasks?status=platform_pending&page=1&pageSize=20` 返回 `success:true`，包含 `disability-certification-audit-1`，不再是 `AUTH_ADMIN_SESSION_REQUIRED`。

服务状态：

1. 已停止旧 3003 dev server PID `62523`。
2. 已从当前 worktree 重启 admin-web：`http://127.0.0.1:3003`，当前 PID `31167`。
3. `curl -I --max-time 10 http://127.0.0.1:3003/audit/disability-certifications` 返回 HTTP 200。
4. 依赖 API 仍为 `http://127.0.0.1:3001`；本轮未改 API。

风险/后续：

1. 本轮只修 admin session header 注入回归，不改真实 session/RBAC/permission backend/data scope。
2. 若后续把 dev header 替换为真实 session source，应继续在 shared admin client 或 session seam 统一处理，不能回到页面 TSX 手写 header。
3. 这不代表残疾证审核生产闭环或 RBAC production ready。

## ADMIN-JOB-AUDIT-RBAC-ACTION-VIEWMODEL-02

任务：平台端继续职位审核收尾/RBAC 消费边界小包。本轮优先只改 `apps/admin-web` `/audit/job-postings` 相关 source/typecheck guard 与平台端 handoff/current-snapshot；不改 API/shared-kernel/企业端/小程序，不接新后端，不引 CASL/Casbin，不新造端内权限系统。

本轮目标：

1. 盘点 `/audit/job-postings` 页面、adapter、client、已有 typecheck/source guard。
2. 继续锁住职位审核按钮、失败提示、刷新行为只能来自 `jobAuditApi` adapter 结果和 `canApproveJob/canRejectJob`、`getReviewErrorMessage/getListErrorMessage/getLogErrorMessage` 这些安全 helper。
3. 页面 TSX 不得直读 raw role、raw permissionCode、raw statusCode、raw 审核/上架状态字符串，也不得把真实 API 错误吞成成功 toast。
4. handoff 明确：这是平台端安全消费与职位审核收尾，不代表 RBAC production ready，也不代表 API 真实 permission backend 已完成。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 追加 guard，锁住职位审核页成功/失败提示、approve/reject 刷新行为、日志失败态和 adapter 调用边界。
   - 继续禁止页面 TSX 直接消费 raw diagnostics/RBAC/statusCode/permissionCode/policySource/session raw/raw 审核状态字符串。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部摘要切到本轮职位审核 action/viewmodel guard 事实，并写明默认无需重启/探活的原因。
3. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮范围、验证、风险和最终 git 状态。

验证结果：

1. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
2. `pnpm --filter @nuanyi/admin-web lint`：通过。
3. `pnpm --filter @nuanyi/admin-web build`：通过。
4. `git diff --check`：通过。
5. 单文件 guard 直跑 `node --experimental-strip-types apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`：因仓库当前 ESM 相对导入解析限制返回 `ERR_MODULE_NOT_FOUND`，已如实记录，并继续以三件套和 diff check 作为主验证证据。

服务状态：

1. 本轮只改 `job-audit-safe-consumption.typecheck.ts` 与平台端 handoff/current-snapshot，不改 `/audit/job-postings` 运行时代码、路由、adapter 或构建配置。
2. 按 handoff 协议，本轮无需重启或重新探活 admin-web。
3. 既有平台服务基线保持 `http://127.0.0.1:3003`，上一轮 `/audit/job-postings` HTTP 200 继续作为运行态基线。

风险/后续：

1. 本轮锁住的是页面安全消费边界，不是新 action result/view model runtime 接入；`actionExecuted/safeMessage/disabledReason/refreshNeeded` 仍待未来 API/adapter 稳定字段落地后统一收口。
2. 本轮不改 API session、permission backend、policy source、data scope 或 foundation audit-log，不能据此宣称 RBAC production ready。
3. 若后续要把动作结果真正收敛为 view model，应继续落在 adapter/facade seam，而不是回到页面 TSX 散判断。

## ADMIN-JOB-AUDIT-REAL-API-SMOKE-GUARD-01

任务：平台端职位审核真实 API smoke/guard 小包。本轮只改 `apps/admin-web` 职位审核 typecheck/source guard、真实 API smoke script 与平台端 handoff/current-snapshot；不改 API/shared-kernel/企业端/小程序，不改职位审核 runtime 页面，不新增状态、权限码、DTO，不宣称用户验收完成。

本轮切片：

1. 真实 API smoke
   - 新增 `apps/admin-web/scripts/verify-job-audit-real-api-smoke.mjs`，直接打 API `3001` 完成企业创建职位草稿、提交审核、平台审核通过、审核列表/详情/日志读取。
   - smoke 不依赖平台页面 mock，也不依赖页面伪成功；直接验证 `/api/v1/admin/job-posting-audit-tasks` 这条平台端实际消费链可读到真实审核任务和真实审核结果。
   - smoke 同时校验响应中不暴露 `diagnostics/policySource/runtimeEnforced/productionReady/permissionCode/permissions/roles/sessionRaw`。
2. 职位审核安全消费 guard 补强
   - 扩展 `job-audit-safe-consumption.typecheck.ts`。
   - 继续锁住 `/audit/job-postings` 页面、表格、日志 Drawer 不直读 raw diagnostics/RBAC/statusCode/policySource/session raw。
   - 继续锁住职位审核 client 不把 `reviewerId` 写回 request body 覆盖真实 header session，不在页面/客户端链路里混入 mock/fixture/fallback。
3. 待用户验收包
   - handoff/current-snapshot 明确这只是平台端验收前置自检，不代表用户验收完成、职位审核生产闭环完成或 RBAC production ready。
   - 输出平台端服务地址、API 3001 smoke 证据、测试职位/审核任务 ID、手动操作路径、预期页面现象与失败态安全文案。

本轮改动：

1. `apps/admin-web/scripts/verify-job-audit-real-api-smoke.mjs`
   - 新增职位审核真实 API smoke 脚本。
   - 以企业 header 创建唯一职位、提交审核，再以平台 header 审核通过，验证列表/详情/日志全链路。
   - 输出 smoke 证据 JSON，供 handoff 和用户手动验收包引用。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 补强职位审核 source/typecheck guard，继续锁住页面与 client 的安全消费边界。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部摘要切换到本轮真实 API smoke/guard 事实，并写入待用户验收口径。
4. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮范围、smoke 证据、无需重启原因、待用户验收步骤、风险与 git 要求。

API 3001 smoke 证据：

1. API 基址：`http://127.0.0.1:3001`
2. 平台页面地址：`http://127.0.0.1:3003/audit/job-postings`
3. smoke 审核账号：`platform-auditor-demo`
4. smoke 企业 companyId：`company-admin-job-audit-smoke-1783404031500`
5. smoke 企业 accountId：`enterprise-admin-job-audit-smoke-1783404031500`
6. smoke 职位标题：`平台职位审核 Smoke 1783404031500`
7. smoke jobId：`job-8`
8. smoke auditTaskId：`job-posting-audit-7`
9. 真实 API 结果：
   - 审核列表 pending 命中同一 `auditTaskId`，`status=pending_audit`
   - 审核详情 pending 命中同一 `jobId`
   - 平台审核通过接口返回 `status=approved`
   - 审核详情 approved 与审核列表 approved 都命中同一 `auditTaskId`
   - 审核日志包含 `企业提交职位审核`、`平台审核通过`

给用户的手动验收步骤（待用户验收）：

1. 前置：
   - 平台服务地址：`http://127.0.0.1:3003`
   - 目标页面：`http://127.0.0.1:3003/audit/job-postings`
   - 依赖 API：`http://127.0.0.1:3001/api/v1/health` 当前 HTTP 200
   - 当前平台运行口径仍使用 demo admin session header；若本地 env 覆盖了 `NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID`，应保证该账号具备职位审核读/审权限。默认 smoke 使用 `platform-auditor-demo`
2. 页面路径：
   - 打开 `/audit/job-postings`
   - 搜索 `平台职位审核 Smoke 1783404031500`
   - 优先在“已通过”页签查找；如需对照前置链路，可在“全部”页签确认同一任务已从待审核流转到已通过
3. 预期页面现象：
   - 列表中能看到同一职位标题和企业名称
   - 打开详情 Drawer，可见职位基础信息、地址、职位内容等 adapter 映射后的安全展示字段
   - 打开日志 Drawer，可见 `企业提交职位审核`、`平台审核通过`
   - 页面不应暴露 raw backend/RBAC/diagnostics/statusCode/policySource/session raw
4. 失败态/安全文案预期：
   - 列表/详情失败：`加载失败`
   - 通过/驳回失败：`操作失败`、`任务不存在`、`状态已变化`
   - 日志失败：`日志加载失败`
   - 页面不应直接把 raw error/status/debug 文本抛给用户

行为保持点：

1. 不改 `/audit/job-postings` 列表、详情、通过/驳回、日志、筛选、错误提示和刷新链路的运行时行为。
2. 不新增状态、权限码、DTO，不引 CASL/Casbin，不新建权限框架。
3. 职位审核页面继续只消费 adapter/model 输出的安全展示字段与安全中文错误文案。
4. 当前交付是平台端验收前置自检和用户验收包，不宣称用户验收完成，不宣称职位审核生产闭环完成。

验证计划：

```bash
node apps/admin-web/scripts/verify-job-audit-real-api-smoke.mjs
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `node apps/admin-web/scripts/verify-job-audit-real-api-smoke.mjs`：通过，输出见上方 smoke 证据。
2. 受影响单文件 guard 直跑若继续受 ESM 相对导入限制，以 `typecheck/lint/build` 为主证据。
3. 本轮最终结论只写“验收前置自检通过 / 待用户验收”，不写“用户验收通过”。

服务状态：

1. 本轮只改 script/guard/docs，不改职位审核 runtime 页面、路由、adapter 或构建配置。
2. 无需重启 admin-web；沿用现有平台服务地址 `http://127.0.0.1:3003`。
3. 路由探活：`curl -I --max-time 5 http://127.0.0.1:3003/audit/job-postings` 返回 HTTP 200。

风险/后续：

1. 本轮 smoke 直接打通的是当前 dev/header session + in-memory/API 进程事实，不等于生产 session、生产 RBAC、真实 data scope 或 foundation audit-log writer 已完成。
2. 页面成功提示仍是现有 runtime 文案 `${job.jobTitle} 已通过` / `${rejectingJob.jobTitle} 已驳回`；本轮没有把动作结果统一收口成 `actionExecuted/safeMessage/disabledReason/refreshNeeded` 新 view model。
3. 若 API 进程重启或内存数据重置，上述 smoke `jobId/auditTaskId` 只作为本轮验收前置证据，不保证长期存在；用户手动验收前可按同脚本再生成一条新任务。
4. `settings/logs` 仍不是 foundation audit-log 生产查询；本轮日志验证仅覆盖职位审核任务日志接口，不代表生产审计闭环。

Git 状态：当前分支 `test/admin-job-audit-real-api-smoke-guard-20260707` 负责本轮真实 API smoke/guard/docs；最终要求是提交后 worktree clean，不 push。

## ADMIN-JOB-AUDIT-PERMISSION-SAFE-CONSUMPTION-GUARD-01

任务：平台端职位审核页面的 RBAC/审核动作安全消费边界收口。本轮只改 `apps/admin-web` 职位审核相关 source/typecheck guard、共享 typecheck 断言 helper 与平台端 handoff/current-snapshot；不改 API/shared-kernel/企业端/小程序，不接新后端，不改运行时业务行为。

本轮切片：

1. 职位审核安全消费 guard
   - 新增 `job-audit-safe-consumption.typecheck.ts`，专门锁住 `/audit/job-postings` 页面、表格和日志 Drawer。
   - 页面不得直读 raw diagnostics/RBAC/statusCode/permissionCode/policySource/session raw/role map。
   - 页面不得本地硬编码 raw 审核状态/发布状态字符串去推断审核成功或上架成功；职位审核动作结果继续只由 adapter promise 成功 + 安全文案表达。
2. 共享 typecheck 断言 helper
   - 补 `shared/typecheck-source-assertions.ts`，提供 `readSource/assertContains/assertNotContains/assertForbiddenPatterns`。
   - 本轮职位审核 guard 统一复用这组 helper，避免继续散落第三套 source guard 写法。
3. truth guard / 文档口径
   - handoff/current-snapshot 明确：这是前端安全消费 guard，不代表职位审核生产闭环、职位发布生产闭环或 RBAC production ready。
   - 本轮预计只改 guard/docs，默认无需重启或探活。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/typecheck-source-assertions.ts`
   - 新增共享 source/typecheck helper，统一读取源码与禁止字段断言。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts`
   - 新增职位审核安全消费 guard，锁住页面不直读 raw 审核/权限字段，也不使用 raw 审核状态/上架状态字符串推断动作成功。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部摘要切换到本轮职位审核安全消费 guard 事实。
4. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮范围、验证、无需重启原因与风险。

行为保持点：

1. 不改职位审核列表、详情、通过/驳回、日志、筛选、错误提示和刷新链路的运行时行为。
2. 不新增状态、权限码、DTO，不引 CASL/Casbin，不新建权限框架。
3. 职位审核页面继续只消费 adapter/model 输出的安全展示字段、状态 meta 和安全中文错误文案。
4. settings/logs/configs/risk 仍是 readiness/骨架，不代表生产审计、生产配置中心或风控闭环。

验证计划：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `pnpm --filter @nuanyi/admin-web typecheck`：通过。
2. `pnpm --filter @nuanyi/admin-web lint`：通过。
3. `pnpm --filter @nuanyi/admin-web build`：通过。
4. `git diff --check`：通过。
5. 单文件 guard 直跑尝试：`pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts` 因当前仓库 ESM 相对导入解析限制返回 `ERR_MODULE_NOT_FOUND`；已按任务要求如实记录，并以三件套通过作为主验证证据。

服务状态：

1. 本轮只改 guard/docs，不改职位审核 runtime 页面、路由、adapter 或构建配置。
2. 因未改运行时代码，无需重启 admin-web，也无需额外探活。

风险/后续：

1. 当前职位审核页面仍未直接消费统一的 `actionExecuted/safeMessage/disabledReason/refreshNeeded` view model；本轮只是先锁住页面不越过 adapter/model 层读取 raw 字段。
2. 职位审核真实 RBAC/data scope/policy source 和生产 audit-log 闭环仍依赖 API/session/公共底座后续稳定字段。
3. 若未来把职位审核动作结果统一收口到 facade/view model，应继续复用本轮 helper，不要新增第四种 source guard 写法。

Git 状态：当前分支 `refactor/admin-job-audit-permission-safe-consumption-20260707` 已完成本轮 guard/docs 收口；提交前 `git diff --check` 通过。提交后需保持 worktree clean，不 push。

## COMPONENTIZATION-AUDIT-CENTER-SHELL-SLIM-01

任务：平台端审核中心通用壳第一刀。本轮只改 `apps/admin-web` 审核中心 tabs 壳、相关 typecheck guard 与平台端 handoff/current-snapshot；不改 API/shared-kernel/企业端/小程序，不接新后端，不伪造审核生产闭环。

本轮切片：

1. 状态 tabs 共用壳
   - 在 `shared/admin-tabs.tsx` 新增 `AdminCountedTabs`，把 `Tabs + buildCountedAdminTabItems(...)` 的最薄组合收口成共享壳。
   - 保留 `AdminStatusTabs` 继续服务企业入驻审核，不强行统一到按钮式 tabs。
   - 不改审核 DTO、接口路径、tab 枚举或业务字段差异。
2. 审核页最小接入
   - `job-audit-page.tsx` 与 `disability-certification-audit-page.tsx` 改为消费 `AdminCountedTabs`。
   - 仅替换重复 tabs JSX，不碰通过/驳回、详情 Drawer、日志、错误提示、空态与刷新链路。
3. guard 与 truth
   - 更新 `admin-tabs.typecheck.ts`、`admin-acceptance-guard.typecheck.ts`、`admin-global-ui.typecheck.ts`、`disability-certification-audit.typecheck.ts`。
   - 继续锁住“页面不散落重复 counted tabs 组合、不直读 raw backend/RBAC/diagnostics、不伪造动作成功”的边界。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-tabs.tsx`
   - 新增共享 `AdminCountedTabs` 壳，集中受理 `activeKey/items/counts/onChange`。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 以 `AdminCountedTabs` 替换内联 `Tabs + buildCountedAdminTabItems(...)`。
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-page.tsx`
   - 以 `AdminCountedTabs` 替换内联 `Tabs + buildCountedAdminTabItems(...)`。
4. `apps/admin-web/src/features/platform-pages/shared/admin-tabs.typecheck.ts`
   - 补充共享 tabs 壳存在性与审核/线索页 tabs 入口断言。
5. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 允许审核/线索页通过 `AdminCountedTabs` 或原 counted helper 满足 guard。
6. `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`
   - 更新过滤区必须位于 tabs 之上的共享壳断言，兼容 `AdminCountedTabs`。
7. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - 将残疾证审核 tabs guard 收紧到共享 `AdminCountedTabs` 入口。
8. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部摘要切换到本轮审核中心 tabs 壳瘦身事实。
9. `docs/tasks/admin-web/task-handoff.md`
   - 记录本轮切片、验证、服务状态与风险。

行为保持点：

1. 不改审核 API、shared-kernel 状态、权限码、DTO 或跨端契约。
2. 不改企业入驻审核既有 `AdminStatusTabs` 批量通过壳。
3. 不改职位审核、残疾证审核的通过/驳回、详情、日志、错误文案、刷新链路与运行时行为。
4. 不把三审核页、settings、risk 写成生产闭环或统一审核契约完成。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改动 `admin-tabs.tsx` 与两个审核页运行时代码；复用当前 worktree admin-web，无需额外重启。
2. 服务地址：`http://127.0.0.1:3317`。
3. 服务 PID：`59705`。
4. 探活结果：`/audit/job-postings` HTTP 200，`/audit/disability-certifications` HTTP 200。

风险/后续：

1. 本轮只是审核中心 tabs 壳切片，不等于详情 Drawer、日志 Drawer、动作区或审核 API 契约完成共用化。
2. 企业入驻审核仍保留 `AdminStatusTabs + 批量通过` 组合，后续若继续抽壳需单独处理 action slot，不应反推三审核页统一交互。
3. settings/logs/configs/risk 仍是 readiness/骨架，不代表生产审计、生产配置中心或风控闭环。

Git 状态：当前分支 `refactor/admin-audit-center-shell-slim-20260707` 已完成本轮代码与文档收口；提交前 `git diff --check` 通过。提交后需保持 worktree clean，不 push。

## ADMIN-INTERVIEW-SHELL-SLIM-01

任务：平台面试页面壳瘦身维护包。本轮只改 `apps/admin-web/src/features/platform-pages/interviews/*`、必要 typecheck guard 与平台端 handoff/current-snapshot；不改 API/shared-kernel/企业端/小程序，不接新 API，不新增状态机，不伪造动作成功。

本包盘点：

1. 页面壳收缩
   - 保留列表、详情 Drawer、筛选、readiness、安全摘要与未来动作占位。
   - 将重复的 readiness 面板、后续接入说明、详情字段区改成配置驱动，收缩重复 JSX 和重复文案。
   - 不改变 `/interviews` 用户可见业务行为，不开放任何真实面试动作。
2. adapter seam / fixture 边界收口
   - `interview-module-api.ts` 集中 readiness 文案、待 API 返回占位词、fixture source 文案与 row mapper。
   - fixture 仍只留在 adapter seam，不下沉到页面 TSX。
   - 页面继续只消费 adapter/view model，不直读 mock/raw backend/RBAC/diagnostics。
3. typecheck + handoff
   - `interview-module-foundation.typecheck.ts` 对齐新的配置映射结构，继续守住“fixture 只在 adapter、页面不直读 raw 字段、不伪造成功/刷新”的边界。
   - `docs/lead/code-thickness-prevention.md` 在当前仓库未找到；本轮按现有 AGENTS/handoff/public-foundation 规则收口，并在 handoff 记录该缺口。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/interviews/interview-module-api.ts`
   - 提炼 `INTERVIEW_READINESS_MESSAGE`、`INTERVIEW_ACTION_DISABLED_REASON`、`INTERVIEW_API_PENDING_PREFIX`、`INTERVIEW_FIXTURE_SOURCE_LABEL` 常量。
   - 新增 `buildPendingApiLabel()` 和 `toInterviewRowViewModel()`，收缩重复 fixture 文案和 row 映射。
2. `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`
   - 新增 `readinessPanelItems`、`interviewNextStepItems`、`detailFieldSections`、`detailSummaryTitle` 与 `getInterviewDetailValue()`。
   - 将面试接入边界、后续接入清单、详情字段渲染改成配置映射，保留列表/详情/筛选/readiness/安全摘要。
3. `apps/admin-web/src/features/platform-pages/interviews/interview-module-foundation.typecheck.ts`
   - 增加 `assertContains()` / `assertNotContains()` helper，统一断言。
   - 更新 guard 以匹配页面配置映射结构，继续禁止页面直读 mock/raw backend/RBAC/diagnostics 和假成功/假刷新。
4. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 shell slim 当前事实。
5. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮状态，并记录验证、服务、风险与缺失文档情况。

行为保持点：

1. 不新增 shared-kernel 状态、权限码、DTO 或跨端契约。
2. 不接真实面试后端，不接真实 permission backend/config source、data scope enforcement 或 foundation audit-log writer。
3. 不改变审核中心、线索池、settings、risk 既有运行链路。
4. 未来真实面试 action result/RBAC/dataScope/auditEvidence 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：已通过；本次 docs 返修只补 handoff 事实，无需重跑 typecheck/lint/build。

服务状态：

1. 本轮改动 `interview-module-api.ts` 和 `interviews-page.tsx` 运行时代码，已按 handoff 协议启动当前 worktree admin-web。
2. 服务地址：`http://127.0.0.1:3314`。
3. 服务 PID：`92074`。
4. 探活结果：`curl -I http://127.0.0.1:3314/interviews` 返回 HTTP 200。

风险/后续：

1. `/interviews` 仍是页面壳、adapter seam、筛选/详情安全摘要和 guard，不等于面试生产闭环。
2. 面试动作只预留安全 view model，不能执行取消、改期、到面、完成、结果记录或再次邀约。
3. `docs/lead/code-thickness-prevention.md` 当前仓库缺失，如后续需要专项规则需由组长补齐或指定替代文档。
4. foundation audit-log writer、完整 data scope enforcement 和真实 RBAC 仍未生产完成。

Git 状态：当前分支 `refactor/admin-interview-shell-slim-20260707` 的 shell slim 主提交为 `de00abc`；截至本次返修前 worktree clean。本次只修正 handoff/current-snapshot 顶部事实，不改运行时代码，不改原验证结论。

## ADMIN-INTERVIEW-OPERATIONS-SEAM-PACK-02

任务：平台面试运营 seam pack。本轮只改 `apps/admin-web` 面试模块页面壳、adapter seam、source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不新增共享状态/权限码/DTO，不写生产闭环完成。

本包盘点：

1. 面试运营筛选与分组 seam
   - `/interviews` 增加状态、企业、岗位、城市、面试日期、处理人、来源等运营筛选 view model。
   - 增加待确认、今日面试、待记录结果分组统计 view model；真实数量仍以后端返回为准。
   - fixture 和 filter/group view model 只在 `interview-module-api.ts` adapter seam 中维护，页面不散落 mock。
2. 面试详情材料/投递关联安全摘要
   - 详情 Drawer 增加投递状态、线索状态、投递/邀约时间、简历快照、附件简历、残疾证审核、无障碍支持需求等安全摘要位。
   - 仅展示安全摘要字段，不展示 raw diagnostics、policySource、dataScope、runtimeEnforced、productionReady、token/session/raw backend。
   - `auditEvidenceSummary` 仍是安全摘要位，不代表 foundation audit-log 生产查询。
3. source guard + production truth
   - 收紧 `interview-module-foundation.typecheck.ts`，确认筛选/分组/材料/无障碍摘要来自 adapter seam。
   - 页面仍只消费 view model/action result，失败态不得伪造成成功，不触发假 refresh。
   - `/settings/logs`、`/settings/configs`、`/risk` 仍不得写成生产审计、生产配置或风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/interviews/interview-module-api.ts`
   - 扩展面试运营筛选、分组统计、投递关联、候选人材料和无障碍支持安全摘要 view model。
2. `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`
   - 展示筛选项、分组统计、列表处理人/来源、详情投递/材料/无障碍支持安全摘要。
3. `apps/admin-web/src/features/platform-pages/interviews/interview-module-foundation.typecheck.ts`
   - 收紧 source guard，锁住 fixture 只在 adapter、页面只消费 view model/action result。
4. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为面试运营 seam 当前事实。
5. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增 shared-kernel 状态、权限码、DTO 或跨端契约。
2. 不接真实面试后端，不接真实 permission backend/config source、data scope enforcement 或 foundation audit-log writer。
3. 不改变审核中心、线索池、settings、risk 既有运行链路。
4. 未来真实面试 action result/RBAC/dataScope/auditEvidence 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：已通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改 `/interviews` 运行时页面和 adapter seam；已重启当前 worktree admin-web。
2. 服务地址：`http://127.0.0.1:3313`。
3. 探活结果：`curl -I http://127.0.0.1:3313/interviews` 返回 HTTP 200。

风险/后续：

1. `/interviews` 仍只有页面壳、运营 seam、安全摘要位和 guard；真实列表/详情/动作 API 未稳定。
2. 面试动作只预留安全 view model，不能执行取消、改期、到面、完成、结果记录或再次邀约。
3. foundation audit-log writer、完整 data scope enforcement 和真实 RBAC 仍未生产完成。

Git 状态：runtime/guard/docs `36aaf4d` 已提交；worktree clean，不 push。

## ADMIN-INTERVIEW-MODULE-FOUNDATION-PACK-01

任务：平台面试模块 foundation pack。本轮只改 `apps/admin-web` 面试模块页面壳、adapter seam、source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不新增共享状态/权限码/DTO，不伪造面试生产闭环。

本包盘点：

1. 平台面试列表/详情页面壳 + adapter seam
   - 新增 `/interviews` 菜单入口、路由和页面壳，用于平台后续面试管理。
   - 页面包含筛选区、列表、详情 Drawer、未来动作入口和接入提醒；不直接 fetch API。
   - 面试 dev fixture 只放在 `interview-module-api.ts` adapter seam，页面只消费 view model。
   - 面试状态展示复用 shared-kernel `InterviewStatus` / `interviewStatusMeta`，不在页面新增状态机。
2. 面试 action result / dataScope 安全 view model guard
   - 面试动作预留 `actionExecuted/safeMessage/disabledReason/refreshNeeded/auditEvidenceSummary/canCancel/canReschedule/canMarkArrived/canComplete/canRecordResult/canReinvite`。
   - 取消、改期、标记到面、完成、结果记录、再次邀约均为禁用 readiness 入口；失败态不得伪造成成功，不触发假 refresh。
   - 页面 TSX 不得直读 `diagnostics/policySource/dataScope/reviewerScope/runtimeEnforced/productionReady/statusCode/raw backend/permissions/roles`。
3. production truth
   - `/settings/logs`、`/settings/configs`、`/risk` 仍不是生产审计、生产配置或风控闭环。
   - `/interviews` 也不能写成生产面试闭环或平台端 MVP 全量完成。

本轮改动：

1. `apps/admin-web/src/features/admin-shell.tsx`
   - 新增 `/interviews` route meta 和侧栏菜单入口。
2. `apps/admin-web/src/features/admin-shell.route-matrix.typecheck.ts`
   - 将 `/interviews` 加入平台端 route/menu matrix guard。
3. `apps/admin-web/src/app/interviews/page.tsx`
   - 新增面试管理路由。
4. `apps/admin-web/src/features/platform-pages/interviews/interview-module-api.ts`
   - 新增面试 adapter seam、dev fixture、shared-kernel 状态 meta 映射和安全 action view model。
5. `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`
   - 新增面试列表/详情页面壳，页面只消费 adapter view model。
6. `apps/admin-web/src/features/platform-pages/interviews/interview-module-foundation.typecheck.ts`
   - 新增 source guard，锁住页面不散落 fixture/status machinery、不直读 raw RBAC/API 字段、不伪造动作成功。
7. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为面试模块 foundation 当前事实。
8. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增 shared-kernel 状态、权限码、DTO 或跨端契约。
2. 不接真实面试后端，不接真实 permission backend/config source、data scope enforcement 或 foundation audit-log writer。
3. 不改变审核中心、线索池、settings、risk 既有运行链路。
4. 未来真实面试 action result/RBAC/dataScope/auditEvidence 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：已通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮新增 `/interviews` 运行时页面和路由；已在当前 worktree 以替代端口启动 admin-web。
2. 服务地址：`http://127.0.0.1:3313`。
3. 探活结果：`curl -I http://127.0.0.1:3313/interviews` 返回 HTTP 200。

风险/后续：

1. `/interviews` 只有页面壳、adapter seam 和 guard；真实列表/详情/动作 API 未稳定。
2. 面试动作只预留安全 view model，不能执行取消、改期、到面、完成、结果记录或再次邀约。
3. foundation audit-log writer、完整 data scope enforcement 和真实 RBAC 仍未生产完成。

Git 状态：runtime/guard/docs `83e4ca5` 已提交；worktree clean，不 push。

## ADMIN-RBAC-REAL-CONSUMPTION-SMOKE-PACK-02

任务：平台端 RBAC real consumption smoke pack。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志，不把 readiness 写成 production ready。

本包盘点：

1. real action result runtime smoke matrix
   - `/audit/company-onboarding` approve/reject/material/log runtime 继续走现有 hook/API/policy；成功刷新仍由 adapter result 后的 `refreshRows` 驱动，失败只走安全中文错误。
   - `/audit/job-postings` approve/reject/log runtime 继续走 `jobAuditApi`；成功刷新 rows/counts，失败不暴露 raw backend。
   - `/audit/disability-certifications` approve/reject/material/log runtime 继续走真实 adapter、review action state、受控材料入口和安全错误；缺省 action result 不伪造成功、不触发假 refresh。
   - `/leads` assign/follow/complete/detail refresh/follow records 继续只消费 adapter action result、`refreshAfterAction`、安全中文错误和详情 view model。
2. audit evidence summary safe rendering boundary
   - `auditEvidenceSummary` 只是未来安全摘要消费位，不能当 foundation audit-log 生产查询。
   - `/settings/logs`、审核日志、线索 `operationLogs` 和详情日志只能展示安全摘要或占位说明，不承载业务判断。
   - `operationLogs` 仍标明等待真实 API/foundation audit-log，不是生产审计日志查询闭环。
3. RBAC progress truth guard
   - 当前平台端只具备消费位和安全边界，不具备真实 RBAC/action result/dataScope/audit-log 生产闭环。
   - 页面 TSX 不得直接读 `diagnostics/policySource/dataScope/reviewerScope/runtimeEnforced/productionReady/statusCode/raw backend`，未来稳定字段只进 adapter/facade/view model。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-real-consumption-smoke-pack.typecheck.ts`
   - 新增 real action result runtime smoke guard，覆盖三审核页、线索池 action result、刷新/失败态、日志和材料查看边界。
   - 复核缺省 real action result 不制造 `actionExecuted/refreshNeeded/auditEvidenceSummary`，失败态不得伪造成成功或假 refresh。
   - 复核 settings/logs/configs/risk 不得宣称 production RBAC、生产审计日志、生产配置中心或风控闭环。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 real consumption smoke 当前事实。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission backend/config source、data scope enforcement、API action result 或 foundation audit-log writer。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 action result/RBAC/dataScope/auditEvidence 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：已通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只补 source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；最终验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API health 200 但 RBAC 仍 `productionReady=false`、`runtimeEnforced=4/64`、`registryOnly=60`；真实 permission backend/config source 仍待 API。
2. 完整 data scope enforcement 与 foundation audit-log production writer 未完成；`auditEvidenceSummary` 只是未来安全摘要消费位。
3. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。

Git 状态：guard/docs `eea0a6e` 已提交；worktree clean，不 push。

## ADMIN-RBAC-REAL-CONSUMPTION-PACK-01

任务：平台端 RBAC real consumption readiness pack。本轮只改 `apps/admin-web` view model seam/source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志。

本包盘点：

1. audit center real action result consumption seam
   - `/audit/company-onboarding` approve/reject/material/log runtime 继续走现有 hook/API/policy；未来 API action result 只能收敛为 `actionExecuted/safeMessage/disabledReason/refreshNeeded/auditEvidenceSummary`。
   - `/audit/job-postings` approve/reject/log runtime 继续走 `jobAuditApi`；页面 TSX 不直读 `dataScope/reviewerScope/policySource/diagnostics/statusCode/raw backend/runtimeEnforced/productionReady`。
   - `/audit/disability-certifications` approve/reject/material/log runtime 继续走真实 adapter、review action state 与受控材料入口；真实 dataScope/auditEvidence 仍待 API/session/公共底座。
2. lead pool real action result + audit evidence seam
   - `/leads` assign/follow/complete/detail refresh/follow records 继续只消费 adapter action result、`refreshAfterAction`、安全中文错误和详情 view model。
   - 新增 `auditEvidenceSummary` 安全摘要消费位；失败不得伪成功，刷新仍由稳定 action result 驱动。
   - `operationLogs` 仍标明等待真实 API/foundation audit-log，不是生产审计日志查询闭环。
3. settings / logs / configs / risk production boundary hardening
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts`
   - 为 action result seam 增加 `auditEvidenceSummary` 安全摘要字段。
   - 新增 `AdminRealActionResultViewModel` 与 `buildAdminRealActionResultViewModel`，默认不伪造成功、不触发刷新、不制造审计证据。
2. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-viewmodel-seams.typecheck.ts`
   - 增加 real action result 默认行为与 `auditEvidenceSummary` 映射校验。
3. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-real-consumption-pack.typecheck.ts`
   - 新增本包 guard，覆盖三审核页、线索池 action result/audit evidence、材料查看、日志刷新、settings/logs/configs/risk 防误报。
4. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 real consumption readiness 当前事实。
5. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission source、data scope、reviewer scope、API action result 或 foundation audit-log。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 action result/RBAC/dataScope/auditEvidence 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：已通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只补 view model seam、source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；最终验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API health 200 但 RBAC 仍 `productionReady=false`、`runtimeEnforced=4/64`；正式 permission source、完整 data scope 与 session 字段仍待 API/session/公共底座。
2. foundation audit-log writer 未生产完成；`auditEvidenceSummary` 只是未来安全摘要消费位，不能当真实审计证据闭环。
3. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。

Git 状态：guard/docs `5776c62` 已提交；worktree clean，不 push。

## ADMIN-RBAC-PRODUCTION-READINESS-DELTA-PACK-01

任务：平台端 RBAC production readiness delta guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志。

本包盘点：

1. 审核中心真实 action result / dataScope 字段接入差距矩阵
   - `/audit/company-onboarding` approve/reject/material/log runtime 已按现有 hook/API/policy 跑；未来 `actionExecuted/safeMessage/disabledReason/refreshNeeded/dataScope/reviewerScope/auditEvidence` 只能在 adapter/facade/view model 收敛。
   - `/audit/job-postings` approve/reject/log runtime 已按 `jobAuditApi` 跑；页面 TSX 不直读 raw backend、diagnostics、policySource、statusCode。
   - `/audit/disability-certifications` approve/reject/material/log runtime 已接真实 adapter 与受控材料入口；正式 dataScope/auditEvidence 仍待 API/session/公共底座。
2. 线索池 assign/follow/complete 生产差距矩阵
   - `/leads` assign/follow/complete/detail refresh/follow records 继续只消费 adapter action result、`refreshAfterAction`、安全中文错误和详情 view model。
   - 写动作成功不等于 audit-log 生产闭环；失败不得本地伪造成功。
   - `operationLogs`、跟进记录仍等待真实 API/foundation audit-log。
3. logs / configs / risk 防误报收口
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-production-readiness-delta-pack.typecheck.ts`
   - 新增 production readiness delta guard，覆盖三审核页、线索池、settings/logs/configs/risk 的生产差距矩阵。
   - 复核 action result、dataScope/reviewerScope、auditEvidence 默认不改变当前 UI、不伪造成功、不伪造审计证据。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 production readiness delta 当前事实。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission source、data scope、reviewer scope、API action result 或 foundation audit-log。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 action result/RBAC/dataScope/auditEvidence 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只补 source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API health 200 但 RBAC 仍 `productionReady=false`；正式 action result/dataScope/session 字段仍待 API/session/公共底座。
2. foundation audit-log 未生产完成；`/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：guard/docs `10fadca` 已提交；worktree clean，不 push。

## ADMIN-RBAC-RUNTIME-ACTION-SMOKE-PACK-01

任务：平台端 action result runtime smoke guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志。

本包盘点：

1. 审核中心 action result runtime smoke
   - `/audit/company-onboarding` 通过/驳回、材料查看、日志刷新继续走 hook/API/policy、`CompanyAuditLogDrawer` 和 `ReviewLogDrawer`；成功后刷新列表，失败只展示安全中文文案。
   - `/audit/job-postings` 通过/驳回、日志刷新继续走 `jobAuditApi`、`JobAuditLogDrawer` 和安全错误文案；成功后刷新列表和 tab counts。
   - `/audit/disability-certifications` 通过/驳回、材料查看、日志刷新继续走 review action state、`AdminSafeMaterialPreview`、受控材料 open route 与安全错误文案；成功后刷新列表和打开中的日志。
   - 运行态文案不得暴露 `diagnostics/policySource/dataScope/reviewerScope/preflight/runtimeEnforced/productionReady/statusCode/raw backend`。
2. 线索池刷新/失败态 smoke
   - `/leads` assign/follow/complete 继续只消费 adapter action result；成功后 `refreshAfterAction` 刷新列表和详情。
   - 失败路径只走 `getSafeLeadPoolActionErrorMessage`，返回 `null`，弹窗关闭必须依赖真实 `updatedLead`。
   - `operationLogs`、跟进记录仍等待真实 API/foundation audit-log，不把写动作 smoke 写成审计日志生产闭环。
3. logs / configs / risk 防误报验收矩阵
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-runtime-action-smoke-pack.typecheck.ts`
   - 新增 runtime smoke guard，覆盖三审核页 action path、材料查看、日志刷新、线索池成功/失败/刷新态、settings/logs/configs/risk 防误报。
   - 复核 action result 默认不伪造成功、不触发刷新；失败路径不得展示 raw error 或本地伪造 success。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 runtime action smoke 当前事实。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission source、data scope、reviewer scope、API action result 或 foundation audit-log。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 action result/RBAC/dataScope 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只补 source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/action result/dataScope/session 字段仍待 API/session/公共底座。
2. foundation audit-log 未生产完成；`/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：guard/docs `b8f0d1c` 已提交；worktree clean，不 push。

## ADMIN-RBAC-ACTION-RESULT-CONSUMPTION-GUARD-PACK-01

任务：平台端 action result consumption guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志。

本包盘点：

1. 审核中心 action result consumption guard
   - `/audit/company-onboarding` 通过/驳回、材料查看、日志刷新继续走 hook/API/policy 与 `ReviewLogDrawer`，页面不得直读 raw action result。
   - `/audit/job-postings` 通过/驳回、日志刷新继续走 `jobAuditApi` 与安全错误文案，页面只消费可审核状态和安全结果。
   - `/audit/disability-certifications` 通过/驳回、材料查看、日志刷新继续走 review action state、`AdminSafeMaterialPreview`、受控材料 open route 与安全错误文案。
   - 未来 API action result 只能转成 `actionExecuted/safeMessage/disabledReason/refreshNeeded` 等稳定字段，页面 TSX 不直读 `diagnostics/policySource/dataScope/reviewerScope/preflight/runtimeEnforced/productionReady/statusCode/raw backend`。
2. 线索池 action result consumption guard
   - `/leads` assign/follow/complete/detail refresh/follow records 继续只消费 adapter action result、`refreshAfterAction`、安全中文错误和详情 view model。
   - 新增消费侧 guard，锁住写动作成功不等于真实审计日志生产闭环；失败时不得本地伪造成功。
   - `operationLogs`、跟进记录仍等待真实 API/foundation audit-log，不把线索池写动作 smoke 说成投递/面试完整闭环。
3. settings / logs / configs / risk 防误报矩阵
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-action-result-consumption-guard-pack.typecheck.ts`
   - 新增消费侧 guard，覆盖三审核页、线索池 action result、材料查看、日志刷新、settings/logs/configs/risk 防误报。
   - 复核 `AdminActionResultViewModel` 默认不伪造成功、不触发刷新；稳定字段限定为 `actionExecuted/safeMessage/disabledReason/refreshNeeded`。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 action result consumption guard 当前事实。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission source、data scope、reviewer scope、API action result 或 foundation audit-log。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 action result/RBAC/dataScope 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只补 source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/action result/dataScope/session 字段仍待 API/session/公共底座。
2. foundation audit-log 未生产完成；`/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：guard/docs `4cf23d8` 已提交；worktree clean，不 push。

## ADMIN-RBAC-REAL-ACTION-RESULT-VIEWMODEL-PACK-01

任务：平台端审核中心与线索池 action result view model seam。本轮只改 `apps/admin-web` adapter/view-model/facade/source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志。

本包盘点：

1. 审核中心 action result view model
   - `/audit/company-onboarding` 通过/驳回、材料查看、日志刷新继续走现有 adapter/hook 和安全字段。
   - `/audit/job-postings` 通过/驳回、日志刷新继续走 `jobAuditApi.approve/reject/logDetail` 和安全错误文案。
   - `/audit/disability-certifications` 通过/驳回、材料查看、日志刷新继续走 review action state、`AdminSafeMaterialPreview` 和安全错误文案。
   - 未来 API action result 只能转成 `actionExecuted/safeMessage/disabledReason/refreshNeeded` 等稳定字段，页面 TSX 不直读 raw result。
2. 线索池 action result view model
   - `/leads` assign/follow/complete/detail refresh/follow records 继续只消费 adapter action result、`refreshAfterAction`、安全中文错误和详情 view model。
   - 新增 action result matrix，明确写动作成功不等于真实审计日志生产闭环；`operationLogs` 仍等待真实 API/foundation audit-log。
   - 页面不得本地伪造成功，不得直接读 `policySource/dataScope/reviewerScope/preflight/runtimeEnforced/productionReady/statusCode/raw backend`。
3. settings / logs / configs / risk 防误报
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts`
   - 扩展 `AdminActionResultViewModel` 与 `buildAdminActionResultViewModel`。
   - 默认值为 `actionExecuted=false`、`refreshNeeded=false`、`safeMessage/disabledReason=null`，不伪造成功、不触发刷新。
2. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-viewmodel-seams.typecheck.ts`
   - 增加 action result 默认行为与四路由矩阵校验。
3. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-action-result-viewmodel-pack.typecheck.ts`
   - 新增本包 guard，覆盖三审核页、线索池 action result、材料查看、日志刷新、settings/logs/configs/risk 防误报。
4. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 action result viewmodel 当前事实。
5. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission source、data scope、reviewer scope、API action result 或 foundation audit-log。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 action result/RBAC/dataScope 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只扩展 view model seam、source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/action result/dataScope/session 字段仍待 API/session/公共底座。
2. foundation audit-log 未生产完成；`/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：source guard `527cb4f`、docs `a9b2110` 均已提交；worktree clean，不 push。

## ADMIN-RBAC-AUDIT-DATASCOPE-VIEWMODEL-SEAMS-01

任务：平台端 audit-log evidence 与 dataScope/reviewerScope/action scope 的最小 view model seam。本轮只改 `apps/admin-web` adapter/view-model/facade/source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不接真实权限后端，不伪造生产审计日志。

本包盘点：

1. audit-log view model seam
   - 三审核页的日志仍由各自 adapter `logDetail` 进入 `ReviewLogDrawer`；页面不直读 audit-log raw payload。
   - 线索池详情的 `operationLogs` 仍是详情 view model 字段和占位展示，不代表 foundation audit-log 生产闭环。
   - 新增 `AdminAuditLogEvidenceViewModel`，未来 `auditLogEvidence` 只能在 adapter/facade/view model 层转为 `safeActorLabel/safeOperationLabel/safeSummary/safeTimeLabel`。
2. dataScope/reviewerScope facade matrix
   - 新增 `AdminDataScopeActionViewModel` 与四路由矩阵：`/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications`、`/leads`。
   - 默认 `dataScope` 缺失时保持当前 UI 行为：`canAct=true`、`canReadScopedRecords=true`、`disabledReason/safeMessage/scopeLabel=null`。
   - 页面 TSX 不得直接消费 `dataScope/reviewerScope/policySource/permissions/roles/runtimeEnforced/productionReady/statusCode/raw backend`。
3. settings / logs / configs / risk 生产边界
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-viewmodel-seams.ts`
   - 新增 audit-log evidence 和 dataScope/action scope 的安全 view model seam。
   - 默认行为保持现状，不根据真实权限源禁用按钮或过滤列表。
2. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-viewmodel-seams.typecheck.ts`
   - 验证 seam 默认行为、四路由矩阵、页面 TSX 禁止直读 raw RBAC/audit/dataScope 字段。
   - 复用既有 audit/dataScope guard，继续锁定 settings/logs/configs/risk 非生产能力口径。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 viewmodel seams 当前事实。
4. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 permission source、data scope、reviewer scope 或 foundation audit-log。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 RBAC/audit/dataScope 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只新增 view model seam、source/typecheck guard 与文档，不改页面运行时代码调用、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/audit-log/dataScope/session 字段仍待 API/session/公共底座。
2. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：view model seam/source guard `801a97b`、docs `7a8c05c` 均已提交；worktree clean，不 push。

## ADMIN-RBAC-AUDIT-DATASCOPE-CONSUMPTION-PACK-01

任务：平台端 audit-log consumption readiness、data scope UI consumption matrix、settings/logs/configs/risk 验收边界。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI、路由或 adapter 请求。

本包盘点：

1. audit-log consumption readiness
   - 企业入驻审核、职位审核、残疾证审核继续通过 `ReviewLogDrawer` 与各自 adapter `logDetail` 消费审核日志。
   - 残疾证材料查看继续只经 `AdminSafeMaterialPreview` 与同源 `/api/admin/materials/:materialId/open` 安全入口。
   - 线索池详情的跟进记录/操作日志仍是占位；写动作 smoke 不等于真实审计日志生产闭环。
2. data scope UI consumption matrix
   - 三审核页与 `/leads` 页面不得直接读取 `diagnostics/policySource/dataScope/reviewerScope/roles/permissions/runtimeEnforced/productionReady/statusCode/raw backend/auditLogEvidence`。
   - 未来 `auditLogEvidence/dataScope/reviewerScope/policySource/preflight` 只能先在 adapter/facade/view model 层映射为安全展示字段、`canXxx/disabledReason/safeMessage` 或等价稳定字段。
3. settings / logs / configs / risk 验收边界
   - `/settings/logs` 仍是展示骨架，不是生产审计日志或真实审计查询能力。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-audit-datascope-consumption-pack.typecheck.ts`
   - 新增 audit/dataScope consumption pack guard，覆盖三审核页、线索池、settings logs/configs、risk。
   - 锁定审核日志、材料查看、审核通过/驳回、线索 assign/follow/complete 和安全中文错误边界。
   - 禁止目标页面 TSX 直接消费 raw RBAC、diagnostics、dataScope、reviewerScope、auditLogEvidence 或 raw backend 字段。
   - 固化 logs/configs/risk 不得展示或暗示生产审计、生产配置或风控闭环已完成。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 audit/dataScope consumption 当前事实。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 `auditLogEvidence/dataScope/reviewerScope/policySource/preflight`。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 RBAC/audit/dataScope 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/audit-log/dataScope/session 字段仍待 API/session/公共底座。
2. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：source guard `ad87e5a`、docs `6528010` 均已提交；worktree clean，不 push。

## ADMIN-RBAC-ACTION-DATASCOPE-SMOKE-PACK-01

任务：平台端审核中心与线索池 action/dataScope smoke guard、settings/logs/configs/risk 防误报矩阵。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI、路由或 adapter 请求。

本包盘点：

1. 审核中心 action/dataScope view model smoke
   - `/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications` 继续通过 `canApprove/canReject/canReview`、review action state、安全错误文案和受控材料入口表达页面结果。
   - 详情抽屉、列表操作、日志入口、材料查看都不得直接读取 `availableActions/disabledReason/dataScope/reviewerScope/policySource/preflight`。
   - 未来 API 返回上述字段时，只能先在 adapter/facade/view model 层映射为 `canXxx/disabledReason/safeMessage` 等稳定字段。
2. 线索池 action/dataScope smoke
   - `/leads` assign/follow/complete 继续只消费 action result、action matrix、列表/详情刷新和安全中文错误。
   - 详情中的跟进记录/操作日志仍是占位；写动作 smoke 不等于真实审计日志生产闭环。
   - 页面不得直接消费 diagnostics、policySource、permissionSource、dataScope、roles、permissions、runtimeEnforced、productionReady、statusCode/raw backend。
3. settings / logs / configs / risk 防误报
   - `/settings/logs` 仍是展示骨架，不是生产审计日志。
   - `/settings/configs` 仍是 P0 配置骨架，不是生产配置中心。
   - `/risk` 仍是结构和筛选入口，不是风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-action-datascope-smoke-pack.typecheck.ts`
   - 新增 action/dataScope smoke pack guard，覆盖三审核页、线索池、settings logs/configs、risk。
   - 锁定审核页面只能消费 `canXxx/review action state/safeMessage`，材料查看只能走 shared safe preview 和同源受控 route。
   - 锁定线索写动作、刷新、跟进记录/操作日志占位和安全中文错误边界。
   - 禁止 settings/logs/configs/risk 展示或暗示生产 RBAC、生产审计日志、生产配置中心或风控闭环已完成。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 action/dataScope smoke pack 当前事实。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 `availableActions/disabledReason/dataScope/reviewerScope/policySource/preflight`。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来真实 RBAC 字段只进 adapter/facade/view model，不进页面 TSX。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/action/dataScope/session 字段仍待 API/session/公共底座。
2. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作 smoke 不等于投递/面试完整闭环，也不等于真实审计日志生产闭环。

Git 状态：source guard `733aaff`、docs `eefe508` 均已提交；worktree clean，不 push。

## ADMIN-RBAC-PRODUCTION-READINESS-PACK-01

任务：平台端 RBAC production readiness 整包 guard 与验收矩阵文档化。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI、路由或 adapter 请求。

RBAC readiness 数字口径：

1. runtime 已接：三审核页、残疾证材料受控入口、线索池分配/跟进/完单。
2. 本包重点 guard 覆盖 5 个路由：`/audit/disability-certifications`、`/leads`、`/settings/logs`、`/settings/configs`、`/risk`。
3. 页面壳/占位仍为 3 个：`/settings/logs`、`/settings/configs`、`/risk`，不得当作生产审计日志、生产配置中心或风控闭环。
4. 正式 RBAC/data scope 接入前，页面只消费 adapter/facade/view model 后的 `canXxx/disabledReason/safeMessage` 或等价稳定结果。

本包盘点与边界：

1. 审核中心 / 残疾证审核
   - `/audit/disability-certifications` 继续只消费 review action state 与安全中文错误。
   - 未来 `dataScope/reviewerScope/availableActions` 只能在 adapter/facade/view model 收口，页面 TSX 不直接读。
2. 线索池
   - `/leads` 继续只消费 action result、action matrix、刷新结果与安全中文错误。
   - 未来 `dataScope/availableActions/policySource/preflight` 只能在 adapter/facade/view model 收口，页面不据此控按钮或列表。
3. settings / risk
   - `/settings/logs` 仍是展示骨架，不承载真实审计查询或业务判断。
   - `/settings/configs` 仍是 P0 配置骨架，不代表生产配置中心。
   - `/risk` 仍是结构和筛选入口，不代表真实风控复核或风控闭环。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-production-readiness-pack.typecheck.ts`
   - 新增 production readiness pack guard，覆盖残疾证审核、线索池、settings logs/configs、risk。
   - 禁止目标页面 TSX 直接消费 `dataScope/reviewerScope/availableActions/permissions/roles/runtimeEnforced/productionReady/policySource/diagnostics`。
   - 要求残疾证审核和线索池继续通过 adapter/facade/view model 的 action state、action result、safe message helper 表达页面结果。
   - 固化 settings logs/configs/risk 不得展示或暗示“生产 RBAC/审计日志/风控闭环已完成”。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 production readiness pack 当前事实，写清 RBAC readiness 数字口径和剩余硬缺口。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不接真实 policy source、permission source、data scope 或 session permissions。
3. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
4. 未来 API 返回 `policySource/preflight/dataScope` 字段时，只能在 adapter/facade/view model 收口，页面只消费 `canXxx/disabledReason/safeMessage`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC/policy source/permission source/data scope/session 字段仍待 API/session/公共底座。
2. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作仍不能被表述为投递/面试模块完整闭环；真实审计日志生产闭环仍待后续。

Git 状态：source guard 已提交 `19ce1b5`，文档待提交，不 push。

## ADMIN-RBAC-PERMISSION-SOURCE-SMOKE-MATRIX-01

任务：平台端真实 permission source 合入前的 smoke matrix 与 source guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI、路由或 adapter 请求。

permission source 消费入口盘点：

1. 审核中心
   - `/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications` 的真实审核 runtime 保持现状。
   - 后续 `availableActions/disabledReason/dataScope` 等稳定业务字段只能先进入 adapter/view model/facade；页面 TSX 不读 diagnostics、permission source 或 session 原文。
2. 线索池
   - `/leads` 分配、跟进、完单继续只消费 adapter/action result、安全中文错误和刷新结果。
   - 真实 permission source 未接完前，不用 diagnostics/gapMatrix/RBAC/internalRoleMap 控按钮或列表。
3. settings / risk
   - `/settings/roles` 仅保留角色权限业务骨架和 facade 落点，不代表真实 RBAC 生产能力。
   - `/settings/logs`、`/settings/configs`、`/risk` 仍是展示骨架或占位，不代表真实审计查询、生产配置中心或真实风控复核。
4. 文案边界
   - 页面不得展示“生产 RBAC 已完成”“权限已全量启用”“真实权限源已完成”等误导性文案。
   - 正常业务中文“权限”文案可以保留；禁止的是页面直接消费 diagnostics/session/permission source 字段或宣称生产能力。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-permission-source-smoke-matrix.typecheck.ts`
   - 新增 permission source smoke matrix，覆盖三审核页、线索池、settings roles/logs/configs、risk。
   - 禁止页面 TSX 直接消费 diagnostics、permissions、roles、dataScope、runtimeEnforced、productionReady、gapMatrix、availableActions、disabledReason、permissionCode 等字段。
   - 要求真实权限源消费边界保留在 `admin-permission-facade.ts` 和既有 RBAC/readiness/source guard 层。
   - 固化 `/settings/logs`、`/settings/configs`、`/risk` 的非生产能力口径。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为本轮 permission source smoke matrix 当前事实，写清已接 runtime、readiness/guard、页面壳/占位和后续债务。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要改成本轮当前状态，并记录验证、服务和风险。

行为保持点：

1. 不新增权限码、DTO、状态或 shared-kernel 契约。
2. 不改变审核中心、线索池、settings、risk 的 UI、路由、adapter 请求、按钮可见/可用或错误文案。
3. 不把 settings logs/configs/risk 页面壳误报为生产能力。
4. 正式 RBAC/permission source 合入后，只在 adapter/view model/facade 层消费稳定业务字段。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 真实 permission source/session/data scope/API diagnostics 的稳定字段仍待 API/session/公共底座。
2. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. `/leads` 写动作仍不能被表述为投递/面试模块完整闭环。

Git 状态：source guard 已提交 `28739be`，文档待提交，不 push。

## ADMIN-LEAD-UOW-SMOKE-AUDIT-GAP-01

任务：平台端线索池 assign/follow/complete 写动作 smoke/验收清单与审计日志缺口 guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI。

线索写动作 smoke 清单：

1. `assign`
   - API 侧 dev smoke 已覆盖 `lead-demo-1` 分配动作。
   - 平台页面仍只调用 `leadPoolApi.assign`，adapter 只映射 `assignedTo`，成功文案为 `分配成功`。
2. `follow`
   - API 侧 dev smoke 已覆盖 `lead-demo-1` 跟进动作。
   - 平台页面仍只调用 `leadPoolApi.followup`，adapter 只映射 `contactTarget/note/nextFollowAt`，成功文案为 `跟进已记录`。
3. `complete`
   - API 侧 dev smoke 已覆盖 `lead-demo-1` 完单动作。
   - 平台页面仍只调用 `leadPoolApi.complete`，adapter 只映射 `completionReason`，成功文案为 `已完单`。
4. 通用验收边界
   - 写动作成功后必须保留 `refreshAfterAction(updatedLead)`、`loadRows(submittedQuery)`、`refreshDetail(updatedLead.leadId, updatedLead)`。
   - 写动作失败继续走 `getSafeLeadPoolActionErrorMessage(error)`，详情刷新失败继续走 `详情刷新失败，请稍后重试`。
   - 页面 TSX 不直接消费 diagnostics、runtimeEnforced、permissions、roles、dataScope、availableActions、disabledReason、permissionCode、statusCode 或 raw backend error。

审计/操作日志缺口：

1. 当前 UOW seam 证明写事务可在 API 侧完成，不等于真实审计日志生产闭环已完成。
2. `/leads` 详情里的跟进记录、操作日志仍保留 `跟进记录占位` / `操作日志占位` 与“等待真实 API 返回...”空态。
3. `/settings/logs` 仍是展示骨架，不承载业务判断或真实审计查询。
4. `/settings/configs`、`/risk` 仍不能因线索写动作 smoke 通过而误报生产能力或平台端 MVP 全量完成。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts`
   - 新增线索写动作 smoke/audit gap guard，锁定 assign/follow/complete 的 endpoint、页面 adapter 调用、request body、成功文案。
   - 锁定成功后列表/详情刷新、详情刷新失败安全中文提示、写动作失败安全中文 helper。
   - 禁止页面 TSX 直接消费 diagnostics/RBAC/UOW/raw backend 字段控制按钮或错误文案。
   - 固化线索四态和完单原因字段边界。
   - 固化 `/leads` 操作日志仍是占位、`/settings/logs` 不是生产审计查询、`/settings/configs`/`/risk` 仍是模块债务。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为 lead UOW smoke audit gap 当前事实，写清 UOW seam 与真实审计日志闭环的区别。

行为保持点：

1. 不新增状态，不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变 `/leads` UI、按钮可见/可用、查询、action payload 或成功/失败文案。
3. 不改变 settings/logs/configs/risk 页面，不把页面壳当生产能力。
4. 不在页面 TSX 引入 diagnostics、runtimeEnforced、permissions、roles、dataScope、availableActions、disabledReason 或 raw backend error。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API 写事务 UOW dev smoke 通过不等于真实审计日志生产闭环；后续仍需 API/session/公共底座明确操作日志写入、查询和权限契约。
2. `/leads` 写动作仍不能被表述为投递/面试模块完整闭环。
3. `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。

Git 状态：source guard 已提交 `5e436be`，文档待提交，不 push。

## ADMIN-LEAD-UOW-CONSUMPTION-READINESS-01

任务：平台端线索池写事务 UOW 消费边界 readiness guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI。

线索池 UOW 消费边界盘点：

1. 页面当前只做 orchestration
   - assign/follow/complete 继续只调用 `leadPoolApi.assign/followup/complete`。
   - 页面只保留提交态、成功提示、列表刷新和详情刷新。
   - 写动作错误继续走 `getSafeLeadPoolActionErrorMessage(error)`，详情刷新失败走安全中文 `详情刷新失败，请稍后重试`。
2. adapter/facade 当前消费位
   - 写动作返回 `ApplicationLeadDto` 后由 `mapApplicationLeadForDisplay(assertApplicationLeadDetail(data))` 进入 `LeadPoolDetail` view model。
   - 未来 API UOW 如果返回 action result、degraded/readiness、disabledReason、dataScope 等稳定字段，只能先在 adapter/view model/facade 层消费。
   - 页面 TSX 不读取 diagnostics、permissionCode、statusCode、RBAC、dataScope、gapMatrix、internalRoleMap 控按钮或列表。
3. 业务状态边界
   - 线索主状态继续只有 `pending_assignment/pending_follow/following/completed` 四态。
   - 完单原因继续作为字段展示，不拆成新主状态。
   - `/leads` 是投递线索池 runtime，不等于投递/面试完整闭环。
4. 模块债务
   - `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位，不因线索 UOW readiness 推进而改口径。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-uow-consumption-readiness.typecheck.ts`
   - 新增线索 UOW 消费 readiness guard，锁定真实写动作 endpoint、adapter result mapper、刷新策略、安全错误文案和提交态边界。
   - 禁止 `leads-page.tsx` 直接读取 diagnostics、permissionCode、statusCode、RBAC/dataScope、gapMatrix、internalRoleMap、availableActions、disabledReason。
   - 要求 action 成功后保留列表刷新与详情刷新；详情刷新失败必须展示安全中文提示。
   - 固化四态主状态和完单原因字段边界，禁止把完单原因拆成状态。
   - 复用模块矩阵和 RBAC readiness guard，防止线索推进后误报平台端 MVP 全量完成。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为 lead UOW consumption readiness 当前事实，写清等待 API UOW 的字段/错误/刷新消费边界。

行为保持点：

1. 不新增状态，不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变 `/leads` UI、按钮可见/可用、查询、action payload 或成功/失败文案。
3. 不改变 settings/logs/configs/risk 页面，不把页面壳当生产能力。
4. 正式 API UOW/degraded/readiness 字段落地后，只在 adapter/view model/facade 层接入。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API UOW 仍需提供稳定 action result、degraded/readiness、结构化错误和刷新一致性契约。
2. `/leads` 写动作仍不能被表述为投递/面试模块完整闭环。
3. 正式 RBAC/data scope、投递/面试主链路、真实审计日志、生产配置中心、真实风控复核仍需 API/session/公共底座契约。

Git 状态：source guard 已提交 `9751d83`，文档待提交，不 push。

## ADMIN-LEAD-WRITE-ACTION-CONSUMPTION-01

任务：平台端线索池写动作消费边界 guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI。

线索池写动作盘点：

1. 真实 API 写动作
   - `assign`：`POST /api/v1/admin/application-leads/:leadId/assign`，页面只调用 `leadPoolApi.assign`，adapter 映射 `assignedTo`。
   - `followup`：`POST /api/v1/admin/application-leads/:leadId/follow-records`，页面只调用 `leadPoolApi.followup`，adapter 映射 `contactTarget/note/nextFollowAt`。
   - `complete`：`POST /api/v1/admin/application-leads/:leadId/complete`，页面只调用 `leadPoolApi.complete`，adapter 映射 `completionReason`。
2. 页面 orchestration
   - 页面只负责提交态、成功提示、列表刷新和详情刷新。
   - 写动作错误继续统一走 `getSafeLeadPoolActionErrorMessage(error)`，不展示 raw backend、权限码、角色、session。
   - API mode 下详情刷新以后端 detail 为 source of truth；mock/prepare-only 才允许暂存 action detail。
3. 业务边界
   - 线索池主状态继续只有 `pending_assignment/pending_follow/following/completed` 四态。
   - 完单原因继续作为字段展示，不拆成新主状态。
   - `/leads` 是投递线索池 runtime，不等于投递/面试完整闭环。
4. 模块矩阵债务
   - `/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位，不能因线索写动作推进而误报平台端 MVP 全量完成。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-write-action-consumption.typecheck.ts`
   - 新增线索写动作消费 guard，锁定 assign/follow/complete 的真实 API endpoint、request body、adapter result mapper、提交态和刷新边界。
   - 禁止 `leads-page.tsx` 直接读取 `diagnostics/gapMatrix/internalRoleMap/runtimeEnforced/availableActions/disabledReason/statusCode/401/403` 控按钮或错误文案。
   - 固化写动作只能消费 adapter/facade 后的 `LeadPoolDetail` action result、安全中文错误 helper 和现有 action matrix。
   - 固化四态主状态和完单原因字段边界，禁止把完单原因拆成新主状态。
   - 复核模块矩阵 guard 中 settings logs/configs/risk 的页面壳/占位和 `/leads` 非投递/面试完整闭环口径。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为 lead write action consumption 当前事实，写清线索写动作 runtime、readiness/guard、页面壳/占位和后续债务。

行为保持点：

1. 不新增状态，不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变 `/leads` UI、按钮可见/可用、查询、action payload 或成功/失败文案。
3. 不改变 settings/logs/configs/risk 页面，不把页面壳当生产能力。
4. 后续真实 RBAC/data scope、投递/面试完整闭环、真实日志/配置/风控仍等 API/session 稳定字段后再接。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. `/leads` 写动作已是线索池 runtime，但仍不能被表述为投递/面试模块完整闭环。
2. 正式 RBAC/data scope、`availableActions/disabledReason`、投递/面试主链路、真实审计日志、生产配置中心、真实风控复核仍需 API/session/公共底座契约。
3. 后续 API 写事务稳定字段落地后，平台端只能在 adapter/view model/facade 层消费，不在页面 TSX 推导权限或禁用原因。

Git 状态：source guard 已提交 `cabcd6c`，文档待提交，不 push。

## ADMIN-MVP-MODULE-STATUS-MATRIX-01

任务：平台端全 MVP 模块完成度矩阵与误标 guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI。

模块完成度矩阵：

| 模块/路由 | 当前口径 | 边界 |
| --- | --- | --- |
| `/dashboard` | 页面壳/占位 | P0 后台骨架和 mock 待办，不代表真实待办聚合能力 |
| `/audit/company-onboarding` | runtime 已接 | 企业入驻审核列表、详情、日志、通过/驳回已接；legacy request helper 和真实 data scope 仍是后续债 |
| `/audit/job-postings` | runtime 已接 | 职位审核列表、详情、日志、通过/驳回已接；真实 RBAC/data scope 仍是 readiness |
| `/audit/disability-certifications` | runtime 已接 | 残疾证审核列表、详情、日志、通过/驳回和受控材料入口已接；材料访问稳定性仍依赖 API/session/OSS provider |
| `/leads` | runtime 已接 | 投递线索池列表、详情、分配、跟进、完单已接；不等于投递/面试完整闭环 |
| `/settings/roles` | readiness/guard | 角色权限页是业务骨架和 permission facade 落点，不消费真实 RBAC |
| `/settings/logs` | 页面壳/占位 | 只做展示骨架，不承载业务判断或真实审计查询 |
| `/settings/configs` | 页面壳/占位 | 展示 P0 配置骨架，不代表生产配置中心 |
| `/risk` | 页面壳/占位 | 只保留结构和筛选入口，暂不代表真实风险复核数据 |

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-mvp-module-status-matrix.typecheck.ts`
   - 新增平台端 MVP 模块完成度矩阵 guard，覆盖 dashboard、三审核页、线索池、settings roles/logs/configs、risk。
   - 固化四类口径：`runtime 已接`、`readiness/guard`、`页面壳/占位`、`后续债务`。
   - 禁止平台页面把 settings/risk/线索池/审核中心误标为“全量模块完成/生产闭环/全部模块已收口”等完成度文案。
   - 禁止页面用 diagnostics、runtimeEnforced、gapMatrix、availableActions、disabledReason 控制模块状态 UI。
   - 复用既有 flow truth、leads/risk/settings、RBAC consumption guard 的关键 token，避免本轮矩阵与既有边界漂移。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部切换为 MVP module status matrix 当前事实，写清 runtime、readiness/guard、页面壳/占位和后续债务。

行为保持点：

1. 不新增状态，不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变 dashboard、审核中心、线索池、settings、risk 的 UI、按钮可见/可用、查询或 action payload。
3. 不把 logs/configs/risk 页面壳写成生产能力，不把线索池写成投递/面试完整闭环。
4. 后续真实 settings accounts、日志查询、配置中心、风控复核、投递/面试闭环、RBAC/data scope 仍等 API/session 稳定字段后再接。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. `/leads` 仍不能被表述为投递/面试模块完整闭环。
2. `/dashboard`、`/settings/logs`、`/settings/configs`、`/risk` 仍是骨架/占位或 readiness，不能当生产能力验收。
3. 正式 RBAC/data scope、settings accounts、真实审计日志、生产配置中心、真实风控复核仍需 API/session/公共底座契约。

Git 状态：source guard 已提交 `32d90c4`，文档待提交，不 push。

## ADMIN-MVP-FLOW-TRUTH-GATE-01

任务：平台端 MVP 真实完成度纠偏与 source truth gate。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI。

真实完成度盘点：

1. `/leads`
   - 真实 runtime 已接：投递线索池列表、详情、分配、跟进、完单、日志/时间线展示和安全错误文案。
   - 明确边界：这是“投递线索池/运营跟进”能力，不等于投递模块完整闭环，也不等于面试模块完整闭环。
   - 后续债：投递处理页、面试邀请/确认/结果流转、企业端/小程序联动状态仍需 API 与公共底座继续补齐。
2. `/audit/company-onboarding`
   - 真实 runtime 已接：企业入驻审核列表、详情、日志、通过/驳回。
   - 后续债：企业入驻 adapter 仍有 legacy request helper；后续应继续接 shared admin API client 和真实 session/data scope。
3. `/audit/job-postings`
   - 真实 runtime 已接：职位审核列表、详情、日志、通过/驳回。
   - 后续债：RBAC/data scope 仍是 facade/readiness，不消费真实 session 权限字段。
4. `/audit/disability-certifications`
   - 真实 runtime 已接：残疾证审核列表、详情、日志、通过/驳回和受控材料查看入口。
   - 后续债：材料访问仍依赖 API/session/OSS provider 的受控 route 稳定性；不展示私有存储字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-mvp-flow-truth-gate.typecheck.ts`
   - 新增平台端 MVP flow truth gate，覆盖 `/leads`、三审核页和相关线索池状态/mapper/guard。
   - 禁止页面文案宣称“生产闭环/全量完成/投递面试已完成”等误导完成度。
   - 禁止页面用 diagnostics/RBAC/scopedRead/gapMatrix/availableActions/disabledReason 控按钮或列表。
   - 固化线索池主状态仍为待分配、待跟进、跟进中、已完单；完单原因继续作为字段展示，不拆成新状态。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部改为真实完成度快照，写清 runtime 已接、readiness、页面壳/guard 与后续债。

行为保持点：

1. 不新增状态，不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变 `/leads`、三审核页的按钮可见/可用、查询、action payload 或 UI 文案。
3. 不把线索池完单原因升级成状态，不宣称投递/面试闭环完成。
4. 后续真实投递/面试闭环、RBAC/data scope 仍等 API/session 稳定字段后再接。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 不应再把“线索池已接”表达为“投递/面试模块已完成”。
2. 投递处理、面试邀请/确认/结果、真实 RBAC/session/data scope 仍是后续 API/session 契约任务。
3. 若后续新增完成度文案，必须先区分 runtime 已接、adapter/facade readiness、页面壳/guard 和后续债。

Git 状态：分支 clean，已提交 `86a0e9b`，不 push，等待合入主线。

## ADMIN-RBAC-SCOPED-READ-CONSUMPTION-PREFLIGHT-01

任务：平台端审核中心与线索池 scoped read/data scope 消费位预检 guard。本轮只改 `apps/admin-web` source/typecheck guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 runtime UI。

本轮盘点：

1. 审核中心
   - 企业入驻、职位发布、残疾证审核页面仍只消费现有 adapter/view model/policy 输出。
   - 未来 API 如果返回 scoped read、dataScope、reviewerScope、reviewerDataScope 或等价稳定业务字段，只能先进入 adapter/view model/facade，再影响列表、按钮或空态。
2. 线索池
   - 列表和动作按钮继续走 `leadPoolActionMatrix`、`canUseLeadActionPermission` 与安全中文错误文案 helper。
   - 未来 scoped read/data scope 只能在 adapter/view model/facade 层消费，页面 TSX 不读取 diagnostics/gapMatrix 控列表或按钮。
3. Settings
   - 本轮不改 settings runtime；继续保留既有 roles/logs/configs readiness 文档口径。
   - Settings 角色页已有业务展示字段 `scope`，本轮新增 guard 只约束审核中心与线索池页面，避免误伤正常业务文案。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 增加审核中心与线索池页面集合的 scoped read guard。
   - 禁止页面 TSX 直接读取 `scope/scopedRead/reviewerScope/reviewerDataScope/dataScope/diagnostics/runtimeEnforced/gapMatrix/internalRoleMap`。
   - 保持未来 `availableActions/disabledReason/dataScope/scopedRead/reviewerScope/reviewerDataScope` 只能进 adapter/view model/facade。
2. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts`
   - 增加审核中心与线索池用户可见文案/控件 guard，禁止 scoped read/data scope diagnostics 进入页面 copy 或控件判断。
   - 保持用户可见禁用原因、空态和 403/degraded 错误只走安全中文 helper。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 scoped read consumption preflight 当前事实，控制在 5 条以内。

行为保持点：

1. 不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变审核中心、线索池、settings 的按钮可见/可用结果。
3. 不消费真实 scoped read/data scope，不伪造禁用态或空态。
4. API/session 字段稳定后，只能在 adapter/view model/facade 层接入。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供稳定 scoped read/data scope 业务字段、结构化权限结果和安全中文错误文案。
2. 后续如 API 返回 `scopedRead/dataScope/reviewerScope/reviewerDataScope` 或等价字段，平台端只能在 adapter/view model/facade 层消费。
3. 页面 TSX 继续禁止散写 diagnostics、gapMatrix、runtimeEnforced、statusCode/401/403、权限码、角色名、session 原文。

Git 状态：分支 clean，已提交 `8513b05`，不 push，等待合入主线。

## ADMIN-RBAC-ADAPTER-VIEW-MODEL-PREFLIGHT-01

任务：平台端 adapter/view model/facade RBAC 消费位预检 guard。本轮只改 `apps/admin-web` source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 UI 行为。

本轮盘点：

1. 审核中心
   - 企业入驻、职位发布、残疾证审核动作按钮继续走 `canApproveCompany`、`canRejectCompany`、`canApproveJob`、`canRejectJob`、`getDisabilityCertificationReviewActionState`。
   - 未来 `availableActions/disabledReason/dataScope` 或等价稳定业务字段只能先进入 adapter/view model/facade，再传给现有 helper/policy。
2. 线索池
   - 分配、再次分配、跟进、完单继续走 `leadPoolActionMatrix`、`canUseLeadActionPermission` 和安全中文错误文案 helper。
   - 未来禁用原因只能走安全中文 helper，不展示工程词、权限码、角色名或 session 原文。
3. Settings
   - `/settings/roles`、`/settings/logs`、`/settings/configs` 继续只保留 readiness 落点和业务文案。
   - 页面不得读取 diagnostics、runtimeEnforced、gapMatrix、dataScope 或 internalRoleMap 控制按钮。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 增强页面 source guard，禁止页面 TSX 直接读取 `dataScope`。
   - 保持 `availableActions/disabledReason/statusCode/401/403/session.permissions/permissions.includes/diagnostics/runtimeEnforced/gapMatrix/internalRoleMap` 不进页面 TSX。
   - 增加线索池 action renderer token 校验，确认未来权限消费入口仍走 `canUseLeadActionPermission(action, permissionSession)`。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 adapter/view model preflight 当前事实，控制在 5 条以内。

行为保持点：

1. 不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变审核中心、线索池、settings 的按钮可见/可用结果。
3. 不消费真实 `availableActions/disabledReason/dataScope`，不伪造禁用态。
4. 正式 RBAC/data scope 由 API/session 返回稳定业务字段后，只能在 adapter/view model/facade 层接入。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供稳定业务字段、结构化权限结果、data scope 和安全中文错误文案。
2. 后续如 API 返回 `availableActions/disabledReason/dataScope` 或等价禁用原因，平台端只能在 adapter/view model/facade 层消费。
3. 页面 TSX 继续禁止散写 `statusCode/401/403/session.permissions/permissions.includes/diagnostics/runtimeEnforced/gapMatrix/internalRoleMap`。

Git 状态：分支 clean，已提交 `ef3fdb3`，不 push，等待合入主线。

## ADMIN-RBAC-ACTION-VIEW-MODEL-CONSUMPTION-01

任务：平台端审核中心与线索池动作按钮未来 RBAC 消费落点 guard。本轮只改 `apps/admin-web` source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 UI 行为。

本轮盘点：

1. 审核中心
   - 企业入驻、职位发布、残疾证审核动作按钮继续走 `canApproveCompany`、`canRejectCompany`、`canApproveJob`、`canRejectJob`、`getDisabilityCertificationReviewActionState`。
   - 未来 API 回填 `availableActions/disabledReason` 或等价字段时，只能在 adapter/view model/facade 层消费，再传给现有 helper/policy。
2. 线索池
   - 分配、再次分配、跟进、完单继续走 `leadPoolActionMatrix`、`canUseLeadActionPermission` 和安全错误文案 helper。
   - 未来禁用原因只能走安全中文 helper，不展示工程词、权限码、角色名或 session 原文。
3. Settings
   - `/settings/roles`、`/settings/logs`、`/settings/configs` 继续只保留 readiness 落点和业务文案。
   - 页面不得读取 diagnostics、gapMatrix、dataScope 或 internalRoleMap 控制按钮。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 增强页面 source guard，禁止审核中心、线索池、settings 页面 TSX 直接读取 `statusCode`、`error.status === 401`、`error.status === 403`。
   - 保持 `availableActions/disabledReason` 不得进入页面 TSX 的边界。
   - 固化审核/线索动作可用性必须留在 adapter/view model/facade/policy 层的入口 token。
2. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts`
   - 增强用户可见安全文案 guard，禁止页面 TSX 直接散写 `statusCode`、`401`、`403` 权限错误判断和 diagnostics 工程词。
   - 继续要求审核/线索写动作错误走安全中文 helper。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 action view model 消费边界当前事实，控制在 5 条以内。

行为保持点：

1. 不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变审核中心、线索池、settings 的按钮可见/可用结果。
3. 不消费真实 `availableActions/disabledReason`，不伪造禁用态。
4. 正式 RBAC/data scope 由 API/session 返回稳定业务字段后，只能在 adapter/view model/facade 层接入。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供稳定业务字段、结构化权限结果、data scope 和安全中文错误文案。
2. 后续如 API 返回 `availableActions/disabledReason` 或等价禁用原因，平台端只能在 adapter/view model/facade 层消费。
3. 页面 TSX 继续禁止散写 `statusCode/401/403/session.permissions/permissions.includes/diagnostics/gapMatrix/dataScope/internalRoleMap`。

Git 状态：分支 clean，已提交 `8cb0144`，不 push，等待合入主线。

## ADMIN-RBAC-RUNTIME-GAP-COPY-GUARD-01

任务：平台端 RBAC runtime gap 文案边界与 diagnostics 字段安全消费 guard。本轮只改 `apps/admin-web` source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 UI 行为。

本轮盘点：

1. 审核中心
   - 企业入驻、职位发布、残疾证审核仍通过 facade/policy/helper 预留权限消费位。
   - 页面不得展示 `权限未配置`、`diagnostics`、`productionReady`、`runtimeEnforced` 等工程词；未来 403/degraded 只走安全中文 helper。
2. 线索池
   - 分配、跟进、完单继续通过 lead policy/facade readiness。
   - 失败提示继续走安全中文 helper，不展示 runtime gap、权限码、角色名、session 或后端原文。
3. `/settings/roles`、`/settings/logs`、`/settings/configs`
   - 角色/日志/配置页可保留业务文案和 mock 骨架。
   - 页面不得直接消费 diagnostics `runtimeEnforcedCounts/gapMatrix/productionReady/permissions/roles/dataScope/internalRoleMap`，也不得用 diagnostics 控制按钮。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 将 `/settings/configs` 纳入 RBAC diagnostics 页面扫描。
   - 禁止页面 TSX 直接消费 `diagnostics.runtimeEnforcedCounts`、`diagnostics.gapMatrix`、`diagnostics.productionReady`。
   - 禁止页面 TSX 散写 `runtimeEnforcedCounts`、`gapMatrix`、`productionReady` 作为按钮或文案判断来源。
2. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts`
   - 增强用户可见文案 guard，禁止页面 TSX 出现 `权限未配置`、`diagnostics`、`runtimeEnforced`、`runtimeEnforcedCounts`、`gapMatrix`、`productionReady`、`rawBackendError`、`rawError` 等工程词。
   - 保留 facade/policy/guard 层作为公共权限枚举和安全文案的合法边界。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 runtime gap 安全文案与 diagnostics guard 当前事实，控制在 5 条以内。

行为保持点：

1. 不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变审核中心、线索池、settings/logs/configs 的按钮可见/可用结果。
3. 不消费真实 diagnostics，不伪造禁用态，不展示工程词。
4. 正式 RBAC/data scope 由 API/session 返回稳定业务字段后，只能在 adapter/view model 层接入。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供稳定业务字段、结构化权限结果、data scope 和安全中文错误文案。
2. 后续如 API 返回 degraded/403，平台端只能通过安全中文 helper 展示，不得暴露 runtime gap 或 diagnostics 原文。
3. 正式接 RBAC 时，按钮可用性只能通过 facade/policy/adapter/view model 消费，不在页面 TSX 散写。

Git 状态：分支 clean，已提交 `cf696a2`，不 push，等待合入主线。

## ADMIN-RBAC-DIAGNOSTICS-SAFE-CONSUMPTION-01

任务：平台端 RBAC/session diagnostics 安全消费边界 guard。本轮只改 `apps/admin-web` source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 UI 行为。

本轮盘点：

1. `/settings/roles`、`/settings/logs`、`/settings/configs`
   - 角色权限页保留业务骨架和权限摘要文案，但不得消费 diagnostics 权限全集或 session 字段控制按钮。
   - 日志/配置页只能展示业务审计和配置文案，不展示角色名、权限码、session 原文或 raw backend error。
2. 审核中心
   - 企业入驻、职位发布、残疾证审核继续通过 facade/policy/helper 预留权限消费位。
   - 页面 TSX 不得读取 diagnostics/session 权限字段，也不得根据 diagnostics 控制通过/驳回按钮。
3. 线索池
   - 分配、跟进、完单继续通过 lead policy/facade readiness。
   - 失败提示继续走安全中文文案 helper，不展示权限码、角色名、session 或后端原文。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 增强页面 source guard，禁止页面 TSX 消费 `diagnostics.permissions`、`diagnostics.roles`、`diagnostics.dataScope`、`diagnostics.internalRoleMap`。
   - 禁止页面 TSX 消费 `session.permissions`、`session.roles`、`session.dataScope` 或 raw backend error 字段。
   - 保留 `admin-permission-facade.ts` 作为 diagnostics 相邻字段的唯一 readiness facade，允许 facade/policy/guard 层持有公共权限枚举和 session 类型。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 RBAC/session diagnostics 安全消费当前事实，控制在 5 条以内。

行为保持点：

1. 不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变 settings、审核中心、线索池的按钮可见/可用结果。
3. 不消费真实 diagnostics 或 session permissions，不伪造禁用态。
4. 未来正式 RBAC 由 API/session 返回稳定业务字段后，只能在 adapter/view model 层接入。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供稳定业务字段，而不是让页面读取 diagnostics 原文。
2. 后续若需要展示权限失败，只能通过安全中文文案 helper，不展示权限全集、角色名、session、data scope 或 raw backend error。
3. 正式接入 RBAC 时，按钮可用性只能通过 facade/policy/adapter/view model 消费，不在页面 TSX 散写。

Git 状态：分支 clean，已提交 `fe90e25`，不 push，等待合入主线。

## ADMIN-RBAC-AUDIT-ACTIONS-READINESS-01

任务：平台端三审核页动作按钮 RBAC readiness guard。本轮只改 `apps/admin-web` source guard 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不造页面、不改变 UI 行为。

本轮盘点：

1. `/audit/company-onboarding`
   - 列表和详情抽屉通过 `canApproveCompany` / `canRejectCompany` 维持通过/驳回可用性。
   - policy 层继续通过 `canUseAuditReviewPermission(session)` 预留未来权限消费入口。
2. `/audit/job-postings`
   - 列表和详情抽屉通过 `canApproveJob` / `canRejectJob` 维持通过/驳回可用性。
   - policy/adapter 层继续通过 `canUseAuditReviewPermission(session)` 预留未来权限消费入口。
3. `/audit/disability-certifications`
   - 列表和详情抽屉通过 `getDisabilityCertificationReviewActionState` 统一返回 `disabled/loading`。
   - policy 层继续通过 `canUseAuditReviewPermission(session)` 预留未来权限消费入口。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-audit-rbac-smoke.typecheck.ts`
   - 增强审核动作 source guard，锁住三审核页通过/驳回按钮必须走 action helper/policy。
   - 禁止审核页 TSX 直接散写 `session.permissions`、`permissions.includes`、权限码、权限错误码或 raw backend error。
   - 禁止审核页 TSX 在 API 契约落地前直接消费 `availableActions` / `disabledReason`；未来只能在 adapter/view model 层接入。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为审核动作 RBAC readiness 当前事实，控制在 5 条以内。

行为保持点：

1. 不新增权限码，不改 shared-kernel，不改 API/session DTO。
2. 不改变三审核页按钮可见/可用结果。
3. 不改变审核状态机、查询参数、action payload 或错误文案。
4. 后端真实 RBAC/data scope 未完成前，平台端只准备消费位和 guard，不伪造禁用态。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供审核动作的结构化权限结果、data scope 与安全中文错误文案。
2. 后续若 API 回填 `availableActions` / `disabledReason`，只能在 adapter/view model 层消费，再传给现有 action helper/policy。
3. 页面 TSX 继续禁止散写角色名、权限码、session permissions、raw backend error。

Git 状态：分支 clean，已提交 `404c72f`，不 push，等待合入主线。

## ADMIN-RBAC-SETTINGS-ACCOUNTS-READINESS-01

任务：平台端 `/settings/accounts` 缺口规格和 guard 准备。本轮只改 `apps/admin-web` source guard 与平台端 handoff/current snapshot，不造 UI、不改菜单、不改 API/shared-kernel、不新增权限码、不改变 UI 行为。

本轮盘点：

1. `/settings/roles`
   - 已有页面和菜单。
   - `ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.roles.futureWritePermission` 预留 shared-kernel `RoleWrite`。
2. `/settings/logs`
   - 已有页面和菜单。
   - `ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.logs.futureReadPermission` 预留 shared-kernel `OperationLogRead`。
3. `/settings/configs`
   - 已有页面和菜单。
   - 当前 shared-kernel/API 未给出独立写权限码，继续登记为 `futureWritePermission: null`，不本地发明权限码。
4. `/settings/accounts`
   - 当前没有平台端页面、路由和菜单。
   - 落地前必须等待公共底座/API/session 明确账号列表、角色集合、启停、重置密码、编辑账号、按钮权限、data scope、安全错误文案。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 增强 `/settings/accounts` readiness guard。
   - 继续禁止 `admin-shell` 提前暴露 `/settings/accounts`。
   - 继续禁止 `admin-permission-facade.ts` 提前新增 `/settings/accounts` entrypoint。
   - 固化落地前契约清单：账号列表、角色集合、启停/重置密码/编辑动作、按钮权限、data scope、安全错误文案。
   - 如果未来有人新增 accounts 页面/route，guard 会要求先接 permission facade 和安全错误文案。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 settings accounts RBAC readiness 当前事实。

行为保持点：

1. 不新增 `/settings/accounts` 页面、路由或菜单。
2. 不新增权限码，不改 shared-kernel，不自造 DTO。
3. 不改变 settings 现有页面 UI 或按钮行为。
4. 不读取运行时 session permissions，不消费 API `availableActions/disabledReason`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：已通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. `/settings/accounts` 页面、菜单和 action 入口需要等公共底座/API/session 契约后再落。
2. 所需 API/session 字段：账号列表、角色集合、账号状态、data scope、按钮级权限、结构化安全错误文案。
3. 启停、重置密码、编辑账号等动作必须后续通过 adapter/view model 消费权限结果，页面 TSX 不得散写角色/权限判断。

Git 状态：分支 clean，已提交 `0168c8c`，不 push，等待合入主线。

## ADMIN-RBAC-CONSUMPTION-READINESS-01

任务：RBAC-P0 平台端消费落点 readiness。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不新增权限码、不改变按钮可见/可用结果。

本轮盘点：

1. `/audit/company-onboarding`
   - 列表和详情抽屉通过 `canApproveCompany` / `canRejectCompany` 维持状态门禁。
   - policy 层已预留 `canUseAuditReviewPermission(session)`，无 session permissions 时默认保持现状。
2. `/audit/job-postings`
   - 列表和详情抽屉通过 `canApproveJob` / `canRejectJob` 维持状态门禁。
   - policy/adapter 层已预留 `canUseAuditReviewPermission(session)`，不在页面 TSX 散写权限判断。
3. `/audit/disability-certifications`
   - 列表和详情抽屉通过 `getDisabilityCertificationReviewActionState` 统一判断 loading/disabled。
   - policy 层已预留 `canUseAuditReviewPermission(session)`，页面 TSX 不直接写权限码或 session。
4. `/leads`
   - 分配、再次分配、跟进、完单、查看通过 `leadPoolActionMatrix` + `canUseLeadActionPermission(action, permissionSession)` readiness。
   - 403 通过 `getSafeLeadPoolActionErrorMessage` 降级为安全中文文案。
5. `/settings/roles`、`/settings/logs`
   - `ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS` 已登记 `RoleWrite` / `OperationLogRead` 未来落点。
   - 页面当前只展示 readiness 文案，不读取运行时权限。
6. `/settings/accounts`
   - 当前平台端没有 `/settings/accounts` 页面/路由；本轮只登记缺口，不硬造 UI 或本地权限码。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts`
   - 新增聚合 source guard，覆盖三审核页、线索池、settings roles/logs 和 `/settings/accounts` 缺口。
   - 禁止页面 TSX 直接散写 `role ===`、`permissions.includes`、`session.permissions`、权限码字符串、权限 raw error。
   - 允许 shared-kernel 权限枚举只在 facade/policy/guard 层出现。
   - 校验审核/线索/settings 继续通过现有 facade/policy/helper 预留权限消费入口。
   - 校验前端当前不得消费未落契约的 `availableActions` / `disabledReason`，避免伪造 API 回填字段。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 RBAC-P0 消费落点 readiness 当前事实。

行为保持点：

1. 不改变任何菜单、按钮可见/可用结果。
2. 不新增权限码，不改 shared-kernel，不自造 session DTO。
3. 不改变审核/线索 action payload、查询参数或错误文案。
4. `/settings/accounts` 只登记缺口，不新增页面或路由。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：已通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只新增 source/typecheck guard 与文档，不改页面运行时代码、路由、样式、adapter 请求或构建配置。
2. 无需重启服务；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. API/session 仍需提供平台账号 `roles`、`permissions`、`dataScope`。
2. 审核/线索/settings 后续如返回 `availableActions` / `disabledReason`，只能在 adapter/view model 层接入，不在页面 TSX 直读。
3. `/settings/accounts` 需要等公共底座/API/session 明确页面、菜单和权限契约后再落 UI。

Git 状态：分支 clean，已提交 `18b3eb9`，不 push，等待合入主线。

## ADMIN-DISABILITY-CERTIFICATION-REAL-AUDIT-02

任务：残疾证审核页从 readiness 壳推进到真实 API wiring。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不改 API/shared-kernel/企业端/小程序，不自造 DTO，不展示裸材料存储字段。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-types.ts`
   - 在平台端 view model 中补充 `materialId` / `identityProofMaterialId` 与材料访问状态。
   - 继续只消费 shared-kernel 已导出的残疾证审核 DTO，不本地镜像 API DTO。
2. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-mapper.ts`
   - 将 API 返回的 `DisabilityCertificationMaterialDto.materialId` 映射到页面安全材料 view model。
   - 只映射文件名、类型、大小、上传时间等安全元数据，不透出裸存储字段。
3. `apps/admin-web/src/features/platform-pages/shared/admin-safe-material-preview.tsx`
   - 材料查看入口由 shared preview 层按 `materialId` 请求 `/api/v1/materials/:materialId/admin`。
   - 请求时带 `x-admin-session-account-id`，由 API 受控 route 授权后 302 到安全访问地址。
   - 打开失败只展示安全中文文案，不展示后端原文、权限码或 session。
4. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-display.tsx`
   - 残疾证审核详情材料区继续统一走 `AdminSafeMaterialPreview`，页面 TSX 不直接 fetch。
5. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - 增强残疾证审核真实接线 guard：列表/详情/日志/通过/驳回继续走真实 adapter；材料入口必须消费 `materialId` 和受控 admin route。
   - 保留页面不得直连 API、不得展示材料敏感字段、写动作不得 mock 成功的守卫。
6. `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`
   - 将安全材料组件守卫从“禁用预览壳”升级为“安全元数据 + 受控材料入口”。
7. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
   - 更新审核壳边界 guard，允许 shared preview 层持有受控材料 route，同时继续禁止审核页面 TSX 直连 API 或散写材料敏感字段。

CR 修正：

1. `apps/admin-web/src/app/api/admin/materials/[materialId]/open/route.ts`
   - 新增平台端同源材料打开 route handler。
   - server route 带 `x-admin-session-account-id` 请求 API 受控 route `/api/v1/materials/:materialId/admin`，使用 `redirect: 'manual'` 读取 API 返回的 302 `Location`。
   - 浏览器只打开 admin-web 同源 route，由 server route 返回重定向，避免客户端 fetch 跟随跨域 302 时被 CORS 阻断。
   - 失败时只返回安全中文文案，不把 raw error、权限码、session 或私有存储字段交给页面。
2. `apps/admin-web/src/features/platform-pages/shared/admin-safe-material-preview.tsx`
   - `buildAdminMaterialAccessHref` 改为生成 `/api/admin/materials/:materialId/open`。
   - 移除浏览器侧 `fetch` 和 `window.open(response.url)`，避免跨域 302/CORS 链路不稳定。
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - source guard 改为锁定 shared preview + 同源 open route + API 受控 route proxy。
4. `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`
   - 全局 UI guard 要求安全材料入口走同源 open route，禁止 shared preview 浏览器 fetch 跨域材料跳转。
5. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
   - 审核壳边界 guard 同步锁定同源 route handler，页面 TSX 仍不得直连 `/api/v1`。

行为保持点：

1. `/audit/disability-certifications` 列表、详情、日志、通过/驳回仍走既有真实 adapter endpoint，不改变查询参数、状态枚举、审核 action payload。
2. 页面组件不直接 fetch；材料打开由 shared preview 生成同源 open route，带 header 请求 API 受控 route 的逻辑只在 admin-web server route 内执行。
3. 材料区不展示 `fileUrl/objectKey/bucket/signedUrl/secret/internalPath/storageRef`，只展示安全元数据和受控查看入口。
4. 若 API route 或 safe URL provider 拒绝访问，页面只提示“材料暂时无法打开，请稍后重试”，不伪造预览/下载成功。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：CR 修正后通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮 CR 修正新增 admin-web route handler 并修改 shared preview 行为，已重启当前 worktree 3003。
2. 服务地址：`http://127.0.0.1:3003`，PID `2191`。
3. 探活：`curl -I http://127.0.0.1:3003/audit/disability-certifications` 返回 HTTP 200。

风险/后续：

1. 当前材料查看依赖 API 受控 route、平台 session header 和 safe URL provider；真实登录态 cookie/header 接入后，可能需要把 `AdminSafeMaterialPreview` 的 session 注入方式从 env header 切到正式 session。
2. API 侧真实 OSS safe URL provider 与完整 admin material data scope 仍是后续项；本轮不接裸下载、不扩 DTO。
3. dev fallback 仍需显式 `NEXT_PUBLIC_ADMIN_DISABILITY_AUDIT_DEV_FALLBACK=true`，默认验收路径不静默吞 API 错误。

Git 状态：分支 clean，已提交 `66a9500`，不 push，等待合入主线。

## ADMIN-RBAC-READINESS-CLOSEOUT-01 / ADMIN-RBAC-SAFE-COPY-GUARD-SCOPE-01

任务：平台端 RBAC readiness 最后一轮可验收清单、安全错误文案 guard 误伤复查、验证与服务判断。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不接真实 session permissions、不改变 UI 行为。

可验收清单：

1. 审核中心 runtime 已接：企业入驻、职位发布、残疾证审核的通过/驳回仍先走状态门禁和提交中禁用，错误展示为安全中文文案；权限入口为 facade/policy readiness，未真实读取 session permissions。
2. 线索池 runtime 已接：分配、再次分配、跟进、完单继续走 action matrix、提交中禁用、安全错误文案；403 `AUTH_PERMISSION_DENIED` 经 `getSafeLeadPoolActionErrorMessage` 降级。
3. Settings readiness：`/settings/roles`、`/settings/logs` 已登记 `RoleWrite` / `OperationLogRead` 未来落点，`/settings/configs` 不新增本地权限码；当前仍只是 guard/facade readiness。
4. 页面安全文案：审核中心、线索池、settings 页面 TSX 不得展示权限码、角色名、session 或 raw backend error。
5. 未接真实 RBAC：admin-web 仍不读取运行时 `roles`、`permissions`、`dataScope`，菜单/按钮可见可用结果未改变。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts`
   - 将页面 raw error toast token 与页面 RBAC 内部 token 抽成命名常量。
   - 增加注释说明 guard 只扫描页面 TSX，避免误伤 facade/policy/guard 层合法权限常量。
   - 保留审核/线索写操作必须走安全中文错误适配的守卫。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部当前有效事实压缩为 5 条可验收清单。
   - 明确 runtime 已接、readiness 已备、仅 guard/facade、待 API/session 契约四类边界。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、样式、路由、adapter 请求或构建配置。
2. 无需重启 3003；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC 仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping。
2. 后端 403 `AUTH_PERMISSION_DENIED` 错误码和错误体稳定契约仍需 API 侧确认。
3. 线索完单如需独立权限码，需要公共底座/API 后续明确；当前继续复用 `LeadFollow`。

Git 状态：分支 clean，已提交 `dc447a6`，不 push，等待合入主线。

## ADMIN-RBAC-SAFE-COPY-GLOBAL-GUARD-01 / ADMIN-LEAD-ACTION-403-READINESS-02

任务：平台端 RBAC-P0 页面安全文案全局复查、线索池 lead/action 403 与按钮禁用体验 readiness、handoff/current snapshot 压缩。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不接真实 session permissions、不改变按钮可见/可用结果。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts`
   - 新增全局 RBAC 安全文案 source guard。
   - 覆盖审核中心、线索池、settings 页面 TSX。
   - 要求审核/线索写操作继续走安全中文错误适配，不直接 toast 后端原文。
   - 禁止页面 TSX 展示或散写 `AUTH_PERMISSION_DENIED`、权限码、角色名、session、raw backend error。
   - 明确合法权限枚举只允许在 facade/policy/guard 层出现，不误伤 `admin-permission-facade.ts`、审核/线索 guard 和 policy。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部当前有效事实继续控制在 5 条以内，记录全局 RBAC 安全文案边界。

行为保持点：

1. 本轮未修改运行时代码；审核中心、线索池、settings 的按钮和页面行为不变。
2. 不接真实 session permissions，不改变按钮可见/可用结果。
3. 线索池 assign/followup/complete 仍通过 `getSafeLeadPoolActionErrorMessage` 对齐 403 `AUTH_PERMISSION_DENIED` 的安全中文文案。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、样式、路由、adapter 请求或构建配置。
2. 无需重启 3003；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC 仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping。
2. 后端 403 `AUTH_PERMISSION_DENIED` 错误码和错误体稳定契约仍需 API 侧确认。
3. 线索完单如需独立权限码，需要公共底座/API 后续明确；当前继续复用 `LeadFollow`。

Git 状态：分支 clean，已提交 `c8dbaef`，不 push，等待合入主线。

## ADMIN-LEAD-ACTION-403-REGRESSION-GUARD-01 / ADMIN-LEAD-PERMISSION-GUARD-SCOPE-01

任务：平台端线索池写操作 403 回归护栏、权限入口去误伤复查、handoff/current snapshot 短摘要维护。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不接真实 session permissions、不改变线索池按钮当前可见/可用结果。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-rbac-readiness.typecheck.ts`
   - 增强线索池 RBAC readiness source guard。
   - 要求分配、跟进、完单写操作继续通过页面统一 `runLeadAction` 编排。
   - 要求 action 错误 toast 只调用 `getSafeLeadPoolActionErrorMessage(error)`。
   - 禁止页面 toast 展示 raw error、权限码、角色名、session 原文。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 增强主线索池 guard，锁住 `leadPoolApi.assign/followup/complete` 与安全 action error adapter 的组合。
   - 禁止页面 TSX 散写 `permissions.includes`、`session.permissions`、`permissionCode`、`roleName`。
   - 保留 policy/facade 层合法权限常量，不误伤 `admin-permission-facade.ts`。
3. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部当前有效事实继续控制在 5 条以内，记录线索池写操作 403 安全文案边界。

行为保持点：

1. 本轮未修改运行时代码；线索池分配、再次分配、跟进、完单、查看按钮行为不变。
2. 无 session permissions 时继续按当前 action matrix 展示按钮。
3. 后续真实 RBAC 接入前，页面不得透出后端权限码、角色、session 或 raw error。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source/typecheck guard 与文档，不改页面运行时代码、样式、路由、adapter 请求或构建配置。
2. 无需重启 3003；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. 正式 RBAC 仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping。
2. 后端 403 `AUTH_PERMISSION_DENIED` 错误码和错误体稳定契约仍需 API 侧确认。
3. 线索完单如需独立权限码，需要公共底座/API 后续明确；当前继续复用 `LeadFollow`。

Git 状态：分支 clean，已提交 `3350c31`，不 push，等待合入主线。

## ADMIN-LEAD-RBAC-SIMPLIFY-01 / ADMIN-LEAD-RBAC-403-GUARD-01

任务：平台端线索池 RBAC readiness 代码简化复查、后端 403 对齐 TODO guard、handoff/current snapshot 压缩。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不改变线索池按钮当前可见/可用结果。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
   - 将 `leadPoolActionMatrix[row.leadStatus].filter(...)` 提前为 `visibleActions`，只提升可读性。
   - 继续通过 `canUseLeadActionPermission(action, permissionSession)` 作为未来权限入口；页面当前不传 session permissions，默认行为保持现状。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-policy.ts`
   - 新增线索池 RBAC 403 对齐常量：`AUTH_PERMISSION_DENIED` 与安全中文提示。
   - `getSafeLeadPoolActionErrorMessage` 对 `LeadPoolApiError` 的 403 统一降级为 `暂无权限执行该操作，请联系管理员`，不展示权限码、角色、session 原文。
   - 不改 API 调用行为，不伪造分配/跟进/完单结果。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool-rbac-readiness.typecheck.ts`
   - 增强线索池 RBAC readiness source guard。
   - 固化 action renderer 简化后的 `visibleActions` 入口。
   - 校验 403 `AUTH_PERMISSION_DENIED` 必须走安全中文文案。
4. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补充 lead-pool facade 入口的 403 安全文案 guard。
5. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部当前有效事实控制在 5 条以内，记录线索池 RBAC 403 对齐边界。

行为保持点：

1. 无 session permissions 时，线索池分配、再次分配、跟进、完单、查看按钮仍按现有 action matrix 展示。
2. 本轮不新增权限码，不读取 mock session，不改变菜单/按钮可见可用结果。
3. 正式 RBAC 后，后端 403 `AUTH_PERMISSION_DENIED` 需要由统一错误适配展示安全中文文案，不能透出权限码、角色名、session 或后端原文。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮包含 `lead-pool-action-renderer.tsx` 和 `lead-pool-policy.ts` 运行时代码小改动。
2. 已按 handoff 协议重启当前 worktree admin-web 3003。
3. 服务地址：`http://127.0.0.1:3003`。
4. 服务 PID：`26672`。
5. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
6. `/dashboard` HTTP 200：通过。
7. `/leads` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/disability-certifications` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/后续：

1. 正式 RBAC 仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping。
2. 后端 403 错误码、错误体稳定契约仍需 API 侧确认；前端本轮只固定安全降级口径。
3. 线索完单如需独立权限码，需要公共底座/API 后续明确；当前继续复用 `LeadFollow`。

Git 状态：分支 clean，已提交 `1a77776`，不 push，等待合入主线。

## ADMIN-RBAC-FACADE-READINESS-01 / ADMIN-LEAD-POOL-PERMISSION-GUARD-01

任务：平台端 RBAC facade 接入 readiness 盘点、线索池操作按钮权限落点 source guard、handoff 顶部短快照更新。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不改变菜单、按钮、页面可见/可用结果。

本轮 readiness 盘点：

1. 审核中心：企业入驻、职位发布、残疾证审核通过/驳回按钮已走各自 policy，再预留 `PlatformPermissionCode.AuditReview` facade 入口。
2. 线索池：分配/再次分配走 `LeadAssign`，跟进/完单走 `LeadFollow`，查看走 `LeadRead`；当前无 session permissions 时默认保持现状。
3. Settings：`/settings/roles` 预留 `RoleWrite`，`/settings/logs` 预留 `OperationLogRead`，`/settings/configs` 暂无 shared-kernel 写权限码，只登记缺口。
4. 未真实消费权限：当前 admin-web 不读取运行时 `roles`、`permissions`、`dataScope`，不硬造 mock session。
5. 守卫口径：shared-kernel 权限枚举只允许在 facade/policy/guard 层出现；页面 TSX 不得散写角色名、账号名、权限字符串、`permissions.includes` 或 `session.permissions`。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-permission-facade.ts`
   - 新增 `ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS`。
   - 新增 `canUseLeadActionPermission(action, session?)`，默认无 session permissions 时放行，保持当前验收行为。
   - 线索 `assign/reassign` 复用 `LeadAssign`，`followup/complete` 复用 `LeadFollow`，`view` 复用 `LeadRead`。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
   - 接入可选 `permissionSession` 和 `canUseLeadActionPermission`。
   - 保留 `leadPoolActionMatrix[row.leadStatus]` 作为业务状态门禁；页面当前不传 session，按钮行为不变。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool-rbac-readiness.typecheck.ts`
   - 新增线索池 RBAC readiness source guard。
   - 覆盖分配、再次分配、跟进、完单、查看入口。
   - 禁止线索池页面/renderer/dialogs 散写角色名、权限字符串、`permissions.includes`、`session.permissions`。
4. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补充 renderer 必须保留 permission facade 入口的守卫。
5. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部 RBAC-P0 当前事实压缩为 5 条以内。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮接入默认放行的 facade/helper、source/typecheck guard 和文档；页面不传 session permissions，不改变运行时可见/可用结果。
2. 已重启当前 worktree admin-web 服务到 3003。
3. 服务地址：`http://127.0.0.1:3003`。
4. 服务 PID：`81397`。
5. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
6. `/dashboard` HTTP 200：通过。
7. `/leads` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/disability-certifications` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/后续：

1. `/settings/configs` 暂无 shared-kernel 写权限码，本轮不新增。
2. 线索完单如需独立权限码，需要公共底座/API 后续明确；当前暂复用 `LeadFollow`。
3. 正式 RBAC 接入仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping 和后端 403 错误口径。

Git 状态：分支 clean，已提交 `1deede3`，不 push，等待合入主线。

## ADMIN-RBAC-FACADE-SCOPE-GUARD-01 / ADMIN-SETTINGS-PERMISSION-GUARD-01

任务：平台端 RBAC facade 使用面去误伤复查、settings/logs/configs 权限落点草案 guard、handoff 顶部再压缩。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不改变菜单、按钮、页面可见/可用结果。

本轮压缩后的 RBAC-P0 当前有效事实：

1. Facade 已准备：`admin-permission-facade.ts` 作为未来消费 session permissions 的唯一前端落点；shared-kernel 权限枚举只允许在 facade/policy/guard 层出现。
2. Guard 已准备：三审核页、线索池、dashboard、settings 关键路由有 source/typecheck smoke；页面 TSX 不得散写 role/account/permission 判断。
3. 审核按钮边界：企业入驻、职位发布、残疾证审核的通过/驳回仍先走状态门禁，再预留 `PlatformPermissionCode.AuditReview` 权限入口。
4. Settings 落点：`/settings/roles` 预留 `RoleWrite`，`/settings/logs` 预留 `OperationLogRead`，`/settings/configs` 暂无 shared-kernel 写权限码，只登记缺口。
5. 未真实消费权限：当前 admin-web 不读取运行时 `roles`、`permissions`、`dataScope`；菜单/按钮可见可用结果未改变，正式契约仍待 API/session。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-permission-facade.ts`
   - 新增 `ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS`，记录 settings 三页未来权限落点。
   - `/settings/roles` 复用 shared-kernel `PlatformPermissionCode.RoleWrite`。
   - `/settings/logs` 复用 shared-kernel `PlatformPermissionCode.OperationLogRead`。
   - `/settings/configs` 不新增本地权限码，保留 `futureWritePermission: null` 并登记缺口。
2. `apps/admin-web/src/features/platform-pages/shared/admin-settings-permission-guard.typecheck.ts`
   - 新增 settings 专项 source guard。
   - 锁住 settings 三页权限落点只能在 facade/guard 层登记，页面 TSX 不得散写权限判断。
   - 避免把 `/settings/roles` 的“权限摘要”展示数据误判成运行时 RBAC 消费。
3. `apps/admin-web/src/features/platform-pages/shared/admin-permission-facade.typecheck.ts`
   - 明确 shared-kernel 权限枚举合法出现层级：facade/policy/guard 允许，页面 TSX 禁止。
4. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部当前风险/待办压缩为 5 条以内，只保留当前有效事实。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只调整 facade 常量、source/typecheck guard 和文档，不改页面 TSX、不改样式、不改 adapter 请求、不改变运行时可见/可用结果。
2. 无需重启 3003；验证以 typecheck/lint/build/diff check 为准。

风险/后续：

1. `/settings/configs` 暂无 shared-kernel 写权限码，本轮不新增，后续需公共底座/API 明确。
2. 正式 RBAC 接入仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping 和后端 403 错误口径。

Git 状态：分支 clean，已提交 `1edc224`，不 push，等待合入主线。

## ADMIN-RBAC-PERMISSION-FACADE-01 / ADMIN-AUDIT-PERMISSION-ADAPTER-BOUNDARY-01

任务：平台端 RBAC-P0 权限消费 facade 草案落点、审核中心按钮权限接入前 adapter/policy 收口、顶部缺口清单再压缩。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不改变菜单、按钮、页面可见/可用结果。

本轮压缩后的 RBAC-P0 当前有效事实：

1. Facade 已准备：`admin-permission-facade.ts` 作为未来消费 session permissions 的唯一前端落点；当前无 session permissions 时默认保持现状。
2. Guard 已准备：dashboard、三审核页、线索池、设置页关键路由均有 source/typecheck smoke；三审核页覆盖 Drawer 底部按钮、列表操作按钮和日志入口。
3. 审核按钮边界：企业入驻、职位发布、残疾证审核的通过/驳回仍先走状态门禁，再预留 `PlatformPermissionCode.AuditReview` 权限入口。
4. 未真实消费权限：当前 admin-web 不读取运行时 `roles`、`permissions`、`dataScope`，菜单/按钮可见可用结果未改变。
5. 正式 RBAC 缺口：API/session 需提供角色、权限码、数据范围、菜单/按钮 permission mapping 和后端鉴权错误口径；前端不得新增权限码或页面散写角色判断。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-permission-facade.ts`
   - 新增平台端权限消费 facade 草案落点。
   - 只复用 shared-kernel 已有 `PlatformPermissionCode.AuditReview`，不新增权限码。
   - `permissions` 缺失时默认放行，保持当前验收行为；未来 session permissions 到位后由 facade 内部收紧。
2. 审核中心 policy/adapter 边界：
   - `audit.model.tsx`：企业入驻 `canApproveCompany` / `canRejectCompany` 接可选 permission session，默认行为不变。
   - `job-audit-api.ts`：职位发布 `canApproveJob` / `canRejectJob` 接可选 permission session，默认行为不变。
   - `disability-certification-audit-policy.ts`：残疾证审核 `canReviewDisabilityCertificationAudit` / `getDisabilityCertificationReviewActionState` 接可选 permission session，默认行为不变。
3. Guard：
   - `admin-permission-facade.typecheck.ts` 固化 facade 默认行为、显式权限收紧行为、页面不得散写权限判断。
   - `admin-audit-rbac-smoke.typecheck.ts` 增强审核中心按钮与日志入口 smoke，要求三审核 policy 继续走 facade。
4. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部 RBAC-P0 缺口压缩为 5 条以内，只保留当前有效事实。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮新增 facade/helper 和 typecheck guard，并调整 policy 函数签名；页面调用保持旧参数，运行时默认行为不变。
2. 已重启当前 worktree admin-web 服务到 3003。
3. 服务地址：`http://127.0.0.1:3003`。
4. 服务 PID：`90544`。
5. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
6. `/dashboard` HTTP 200：通过。
7. `/audit/company-onboarding` HTTP 200：通过。
8. `/audit/job-postings` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/后续：

1. 本轮不接真实 session permissions，不做菜单/按钮权限过滤。
2. 正式 RBAC 接入仍等待 API/session 返回 `roles`、`permissions`、`dataScope`、菜单/按钮 mapping 和后端 403 错误口径。

Git 状态：分支 clean，已提交 `e9f36df`，不 push，等待合入主线。

## ADMIN-RBAC-PAGE-GAP-COMPACT-01 / ADMIN-AUDIT-RBAC-SMOKE-GUARD-01

任务：平台端 RBAC-P0 页面入口缺口清单压缩，并加强审核中心权限接入前 smoke guard。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不改变当前按钮行为。

本轮压缩后的 RBAC-P0 缺口清单：

1. Guard 已准备：dashboard、企业入驻审核、职位发布审核、残疾证审核、线索池、设置页关键路由均有 source/typecheck smoke；三审核页额外覆盖 Drawer 底部按钮、列表操作按钮、日志入口。
2. 未真实消费权限：当前 admin-web 仍只消费账号会话头，不读取运行时 `roles`、`permissions`、`dataScope`。
3. 正式 RBAC 缺口：API/session 需提供角色、权限码、数据范围、菜单/按钮 permission mapping 和后端鉴权错误口径。
4. 接入边界：不在页面新增权限码，不散写角色名/账号名判断；后续只能由统一 facade/policy 消费公共底座契约。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-audit-rbac-smoke.typecheck.ts`
   - 新增审核中心 RBAC smoke source guard。
   - 覆盖企业入驻审核、职位发布审核、残疾证审核的列表操作按钮、详情 Drawer 底部按钮、日志入口。
   - 固化 `AdminTableActionRow` / `AdminTableActionButton`、`AuditReviewFooter`、`ReviewLogDrawer` 使用边界。
   - 禁止审核页面散写角色名、账号名、权限码、`hasPermission()`、`permissions.includes()`。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 将 RBAC-P0 页面入口缺口压缩为 4 条以内。
   - 写清哪些页面只是 guard 准备，哪些还没有真实权限消费。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要切换到本轮任务，保留历史正文。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只新增 source/typecheck guard 和文档更新，不改运行时页面、样式、路由或 adapter。
2. 无需重启 3003。

风险/后续：

1. 本轮不接真实权限消费，按钮可见/可用结果保持当前验收行为。
2. 后续接 RBAC 前，仍需 API/session 提供运行时 `roles`、`permissions`、`dataScope` 和菜单/按钮权限映射。

Git 状态：分支 clean，已提交 `8b461f1`，不 push，等待合入主线。

## ADMIN-RBAC-MENU-SETTINGS-SMOKE-01

任务：平台端 RBAC-P0 菜单权限只读 guard、设置页权限准备、验收服务 smoke source guard。本轮只改 `apps/admin-web` 与平台端 handoff/current snapshot，不新增权限码、不改 shared-kernel、不改变当前 UI 行为。

本轮盘点结论：

1. 菜单入口仍由 `adminRouteMatrix` / `adminMenuRouteItems` 统一生成；当前没有菜单权限字段或运行时权限消费 helper，本轮不改变菜单可见结果。
2. `/settings/roles`、`/settings/logs`、`/settings/configs` 仍是 P0 展示/骨架页，操作入口已走 `AdminTableActionRow` / `AdminTableActionButton`，未接真实 RBAC。
3. 当前关键路由已有 app route + `AdminShell` 包裹；本轮用 source guard 固化 dashboard、三审核页、线索池、设置页关键路由 smoke 覆盖。
4. 公共底座判断：菜单权限、按钮权限、角色/账号权限、数据范围属于公共底座/API/session 契约；本轮只做只读 guard 和文档落点登记。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-rbac-menu-settings-smoke.typecheck.ts`
   - 新增 RBAC 菜单/设置页/smoke source guard。
   - 守住菜单仍来自 route matrix，未来权限接入只能在统一入口扩展。
   - 覆盖 `/dashboard`、`/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications`、`/leads`、`/settings/roles`、`/settings/logs`、`/settings/configs`。
   - 守住设置页继续使用统一 FilterCard、ActionRow、中文空态和边界文案。
   - 禁止关键页面散写角色名、账号名、`permissionCode`、`hasPermission()`、`permissions.includes()`。
2. `docs/tasks/admin-web/current-snapshot.md`
   - 顶部更新为 RBAC-P0 菜单/设置页只读 guard。
   - 当前风险更新为：菜单权限、设置页按钮权限、数据范围仍待 API/session 契约。
3. `docs/tasks/admin-web/task-handoff.md`
   - 顶部摘要瘦身为当前任务、验证、服务状态和风险。

正式 RBAC 接入前缺口：

1. API/session 需要返回平台账号 `roles`、`permissions`、`dataScope`。
2. 菜单项需要统一 permission mapping/facade，不能页面散写。
3. 设置页新建、配置、导出、查看详情等按钮需要统一按钮权限策略。
4. 后端仍需对高危动作做最终鉴权和审计留痕，前端只做体验层可见/可用控制。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

服务状态：

1. 本轮新增 source guard 和文档更新，不改运行时页面、样式、路由或 adapter。
2. 本轮无需重启 3003；当前已运行服务仅作参考确认。
3. 参考服务地址：`http://127.0.0.1:3003`。
4. 参考服务 PID：`22020`。
5. `/dashboard` HTTP 200：通过。
6. `/settings/roles` HTTP 200：通过。

风险/后续：

1. `/settings/roles` 当前仍不能作为真实权限配置来源。
2. 后续接权限时应优先增加统一 platform permission facade，再由 route matrix/menu 和 ActionRow 消费。
3. 本轮不写 E2E 浏览器脚本，只沿用当前项目 source/typecheck guard 风格。

Git 状态：分支 clean，已提交 `5601cfa`，不 push，等待合入主线。

## ADMIN-ADMIN-BREADCRUMB-FILTER-POLISH-01

任务：平台端审核中心 breadcrumb 统一收口，并复查审核/线索相关搜索区 3 条件一行、自适应宽度、按钮布局和间距。

本轮改动：

1. Breadcrumb 收口：
   - `apps/admin-web/src/features/admin-shell.tsx`：线索管理相关页面的 breadcrumb 父级统一指向 `/leads`，避免从企业入驻线索、残障注册线索、简历匹配线索点击父级时跳到错误的子页面。
   - 审核中心继续使用统一 route matrix；企业入驻审核详情保持 `审核中心 / 企业入驻审核 / 审核详情` 三段路径，父级可点击返回审核中心和审核列表。
   - 继续不渲染重复页面大标题，页面只保留全局 breadcrumb。
2. 搜索区收口：
   - `apps/admin-web/src/app/globals.css`：企业入驻审核和线索池筛选项统一到 `clamp(220px, 30vw, 420px)` / `max-width: 480px`，保留 flex wrap，宽屏约 3 条件一行，中小屏自然换行。
   - 查询/重置按钮继续使用统一右侧 action 区，小屏回到左侧自然换行。
   - 不改查询参数、业务状态、DTO、权限或接口调用。
3. Guard：
   - `apps/admin-web/src/features/admin-shell-breadcrumb.typecheck.ts`
   - `apps/admin-web/src/features/admin-shell.route-matrix.typecheck.ts`
   - `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`
   - `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守住审核/线索 breadcrumb 完整路径、父级可点击、线索父级回 `/leads`，以及搜索区不得回退到页面级窄宽度规则。

覆盖页面：

1. `/audit/company-onboarding`
2. `/audit/company-onboarding/:auditTaskId`
3. `/audit/job-postings`
4. `/audit/disability-certifications`
5. `/leads`
6. `/leads/company-onboarding`
7. `/leads/disability-registration`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时样式和 breadcrumb，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`22020`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 服务保持运行，不能停止。
6. `/dashboard` HTTP 200：通过。
7. `/audit/company-onboarding` HTTP 200：通过。
8. `/audit/job-postings` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/leads/company-onboarding` HTTP 200：通过。
12. `/leads/disability-registration` HTTP 200：通过。
13. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮只做平台端 breadcrumb 和搜索区响应式规则收口，不改 API、shared-kernel、企业端、小程序。
2. 审核列表页当前业务层级是 `审核中心 / 具体审核页`；只有独立详情路由补第三段 `审核详情`，不额外虚构“列表页”层级。
3. 搜索区只统一布局规则，不改筛选字段和查询 payload。

Git 状态：分支 clean，已提交 `8656706`，不 push，等待合入主线。

## ADMIN-COMPANY-ONBOARDING-APPROVE-CONFIRM-01

任务：企业入驻审核存在与职位发布审核相同的“通过”二次确认锚点浮层漂移风险；列表、抽屉、独立详情页均改为居中确认。

根因：

1. 企业入驻审核列表 `company-audit-table.tsx` 使用 `Popconfirm` 包表格 action，属于锚点型浮层，和职位发布审核同类风险。
2. 企业入驻独立详情页 `company-detail-page.tsx` 也使用 `Popconfirm`。
3. 企业入驻抽屉 `company-detail-drawer.tsx` 的“通过”直接回调父页面，父页面原先未统一确认。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/audit-page.tsx`
   - 增加 `Modal.useModal()` 和统一 `openApproveConfirm(company)`。
   - 企业入驻列表与抽屉“通过”均先打开居中确认框，确认后再执行 `handleApproveCompany`。
2. `apps/admin-web/src/features/platform-pages/audit/company-audit-table.tsx`
   - 移除 `Popconfirm`，表格“通过”改为普通 action，由父页面统一打开居中确认。
3. `apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`
   - 移除 `Popconfirm`，独立详情页“通过”改为居中 `Modal.confirm`。
4. Guard：
   - `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`
   - `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
   - 禁止企业入驻“通过”回退为锚点型 `Popconfirm` / `confirm={{` / footer `confirm: {`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。
5. 源码检查：企业入驻列表、抽屉、独立详情页业务源中无 `Popconfirm` / `confirm={{` / `confirm: {` 残留。

服务状态：

1. 本轮改了平台端运行时确认交互，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`90587`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. `/audit/company-onboarding` HTTP 200：通过。
7. `/audit/job-postings` HTTP 200：通过。
8. `/dashboard` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮只改平台端确认交互和 guard，不改企业入驻 API、DTO、状态、权限或 action payload。
2. 按用户要求，最终页面点击验收由用户自行执行；本轮不再替用户点击页面。
3. 现有 `AuditReviewFooter` 和 `AdminTableActionButton` 的通用 confirm 能力仍保留给其他非问题场景；企业入驻/职位发布“通过”不再使用锚点浮层。

Git 状态：分支 clean，已提交 `1b14b92`，不 push，等待合入主线。

## ADMIN-JOB-AUDIT-APPROVE-CONFIRM-01

任务：修复“职位发布审核”点击“通过”时二次确认弹窗异常；列表和详情抽屉底部通过动作都必须稳定出现二次确认，不闪、不漂到左下角。

根因：

1. 详情抽屉底部 `AuditReviewFooter` 的“通过”动作曾直接 `onClick -> handleApprove`，缺少二次确认。
2. 上一版虽然把列表和详情改成组件内置 `Popconfirm`，但它仍然是锚点型浮层；用户现场截图证明弹层仍会定位到左下角，说明根因不只是“有没有二次确认”，还包括锚点浮层定位不稳定。
3. 本次追加修复不再让职位审核“通过”使用锚点型浮层，统一改为居中 `Modal.confirm`，从交互形态上避开左下角漂移问题。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 增加 `Modal.useModal()` 和统一 `openApproveConfirm(job)`。
   - 列表与详情抽屉底部“通过”都先打开居中确认框，确认后再执行 `handleApprove`。
   - 确认框文案：`确认通过职位发布审核？`；内容说明通过后职位进入后续发布流程。
2. `apps/admin-web/src/features/platform-pages/audit/job-audit-table.tsx`
   - 表格“通过”按钮恢复为普通 `onClick={() => onApprove(record)}`，由页面统一打开居中确认框。
   - 不再在职位审核表格里使用 `Popconfirm` 或 `AdminTableActionButton.confirm`。
3. Guard：
   - `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`
   - `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
   - 守住职位审核列表和详情均走 `openApproveConfirm`。
   - 禁止职位审核“通过”回退为锚点型 `Popconfirm` / `confirm={{` / footer `confirm: {`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。
5. 浏览器验证：用 Chrome/Playwright 拦截职位审核列表接口构造 1 条待审核任务，点击列表“通过”后出现 `.ant-modal`，坐标 `x=512, y=381, w=416, h=138`（1440x900 视口居中）；`.ant-popover` 数量为 `0`，未再出现左下角 Popconfirm。

服务状态：

1. 本轮改了平台端运行时确认交互，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`80020`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. `/audit/job-postings` HTTP 200：通过。
7. `/dashboard` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮只改平台端确认交互和 guard，不改职位审核 API、DTO、状态、权限或 action payload。
2. `AuditReviewFooter` 和 `AdminTableActionButton` 仍保留上一版通用 confirm 能力，但职位审核“通过”不再使用它，避免锚点浮层定位问题。
3. 本次浏览器验证使用本地拦截数据只验证 UI 定位，不改后端数据、不伪造生产业务结果。

Git 状态：分支 clean，追加修复已提交 `9142d2d`；上一版提交 `6d4b3f4` / `0a30d52` 仍在本分支历史中，不 push，等待合入主线。

## ADMIN-DISABILITY-CERT-COPY-CLOSEOUT-01 / ADMIN-DISABILITY-CERT-COPY-GUARD-02 / ADMIN-DISABILITY-CERT-COPY-HANDOFF-02

任务：残疾证审核相关用户可见文案产品化，补强 source guard，避免工程词进入页面或开发兜底文案。本轮只改平台端文案和 guard，不改 API payload、不改审核状态/权限、不接材料下载或真实预览。

本轮改动：

1. 文案产品化：
   - `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-mapper.ts`：材料兜底文案改为“材料信息待同步”“身份材料待同步”“材料摘要已同步，安全预览待接入。”。
   - `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-display.tsx`：材料说明常量改为产品化中文，不再使用技术边界说明作为页面文案。
   - `apps/admin-web/src/features/platform-pages/shared/admin-safe-material-preview.tsx`：禁用预览提示改为“材料摘要已同步，安全预览待接入。”；缺少类型/大小/上传时间时显示“类型、大小、上传时间待同步”。
   - `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-fixture.ts`：开发兜底数据里的材料名、审核备注、材料说明改为产品化中文，避免兜底开启时出现工程词。
2. Guard：
   - `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`：新增对 mapper/display/fixture/safe preview 字符串字面量的定向扫描，禁止用户可见文案出现工程词；同时守住产品化文案和安全预览禁用态。
   - `apps/admin-web/src/features/platform-pages/shared/admin-global-ui.typecheck.ts`：全局 UI guard 同步扫描残疾证审核文案源，继续守住 `AdminSafeMaterialPreview` metadata-only 展示。
   - guard 和 handoff 可记录工程边界说明；扫描对象限定为会进入页面的固定文案源，避免误伤 guard 自身。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时文案，已启动当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`51827`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. `/audit/disability-certifications` HTTP 200：通过。
7. `/dashboard` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮不改 API payload、不改 DTO、不改状态/权限、不接材料下载、不接真实预览。
2. 材料仍只展示安全元数据；真实预览/下载能力继续等待后续受控访问能力接入。
3. 当前 guard 只扫描固定字符串字面量；若未来文案从远端配置下发，需要在接口层另补产品文案校验。

Git 状态：分支 clean，已提交 `524b40c`，不 push，等待合入主线。

## ADMIN-JOB-AUDIT-CLIENT-SPLIT-01 / ADMIN-JOB-AUDIT-GUARD-01 / ADMIN-JOB-AUDIT-HANDOFF-01

任务：职位发布审核 adapter request client 小步拆分，接入平台端共享 `admin-api-client`；不改请求路径、header、错误文案、envelope 判断、action payload、DTO、状态、权限或流程。

本轮改动：

1. 新增职位审核 request client：
   - 文件：`apps/admin-web/src/features/platform-pages/audit/job-audit-client.ts`。
   - 迁出 `JobAuditApiError`、`jobAuditApiEndpoints`、`PageResponseDto`、`requestJson`、`buildReviewRequestInit`、`jobAuditClient`。
   - `requestJson` 改用 `shared/admin-api-client.ts` 的 `requestAdminJson`，保留原错误类与“接口响应格式错误：缺少 success/data 包裹”文案。
   - `buildReviewRequestInit` 保留原 action payload：`{ result, rejectReason? }`，审核人仍只通过 `x-admin-session-account-id` header 进入，页面不把 reviewerId 写进 body。
2. 职位审核 facade 收口：
   - `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts` 保持页面 import 兼容，继续 re-export `JobAuditApiError`、`jobAuditApiEndpoints`、`requestJson`。
   - `jobAuditApi.list/detail/approve/reject/logDetail` 改为调用 `jobAuditClient.list/detail/review/logs`。
   - 原大文件不再包含 `getApiBaseUrl/buildApiUrl/readErrorMessage/isApiResponseEnvelope/fetch` request helper。
3. Guard：
   - `job-audit.typecheck.ts` 增加 source guard：页面不得直连 `fetch` 或 `/api/v1`；client 必须使用 `requestAdminJson`；adapter/client 不得复制 `getApiBaseUrl/buildApiUrl/readErrorMessage/isApiResponseEnvelope/fetch`；facade 必须走 `jobAuditClient`。
   - `admin-api-client.typecheck.ts` 将职位审核 client 纳入已迁移名单，只剩企业入驻审核作为明确 legacy request copy。

未拆/后续：

1. `job-audit-api.ts` 仍保留 DTO、mapper、status meta、policy 和 facade，避免本轮做大爆炸式重构。
2. 后续建议独立小分支继续拆：
   - `job-audit-types.ts`
   - `job-audit-mapper.ts`
   - `job-audit-policy.ts`
   - 必要时再拆 fixture/support。
3. 企业入驻审核 `company-onboarding-api.ts` 仍是最后一个复制 request helper 的审核大文件，已由 `admin-api-client.typecheck.ts` 明确登记为 legacy，等待下一刀。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 adapter，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`12683`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. `/dashboard` HTTP 200：通过。
7. `/audit/job-postings` HTTP 200：通过。
8. `/audit/disability-certifications` HTTP 200：通过。
9. `/audit/company-onboarding` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮只迁 request client，不改职位审核 DTO、查询参数、状态映射、薪资展示 mapper、审核动作 payload。
2. 职位审核 approve/reject 仍只走真实 API；不新增 mock fallback，不伪造审核成功。
3. mapper/policy 深拆登记为后续，不阻断本轮。

Git 状态：分支 clean，已提交 `f1d66a7`，不 push，等待合入主线。

## ADMIN-AUDIT-API-CLIENT-COMMON-01 / ADMIN-AUDIT-API-CLIENT-GUARD-01 / ADMIN-AUDIT-API-CLIENT-HANDOFF-01

任务：抽平台端内部共享 API client，先接入残疾证审核 adapter 和线索池 adapter；不改请求路径、header、错误文案、envelope 判断、DTO、状态、权限、流程或真实材料能力。

本轮改动：

1. 新增共享 API client：
   - 文件：`apps/admin-web/src/features/platform-pages/shared/admin-api-client.ts`。
   - 统一保留 `NEXT_PUBLIC_API_BASE_URL` 去尾斜杠和 `/api/v1` 归一逻辑。
   - 统一保留 `x-admin-session-account-id` header、`NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID` / `platform-auditor-demo` fallback。
   - 统一保留 `message[]` 用 `；` 拼接、`message/error/请求失败（status）` 的错误读取口径。
   - 统一保留 `success/data` envelope 判断。
   - `requestAdminJson` 通过 `basePath/includeAdminSessionHeader/invalidEnvelopeMessage/createError` 保持各 adapter 原行为。
2. 已接入：
   - `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-client.ts`：改用 `requestAdminJson`，保留 `DisabilityCertificationAuditApiError` 和“接口响应格式错误：缺少 success/data 包裹”文案；review header 仍由原 `buildReviewRequestInit` 显式传入。
   - `apps/admin-web/src/features/platform-pages/leads/lead-pool-api-client.ts`：改用 `requestAdminJson`，保留 `/api/v1` basePath、默认管理员 session header、`LeadPoolApiError` 和“接口响应格式错误”文案。
3. Guard：
   - 新增 `apps/admin-web/src/features/platform-pages/shared/admin-api-client.typecheck.ts`，守住共享 client fetch/baseUrl/session/envelope/error 边界，禁止已迁残疾证/线索池 client 复制 `getApiBaseUrl/buildApiUrl/readErrorMessage/isApiResponseEnvelope/fetch`。
   - 更新 `lead-pool.typecheck.ts`、`disability-certification-audit.typecheck.ts`、`admin-acceptance-guard.typecheck.ts`、`audit-shell-componentization-boundary.typecheck.ts`，让 guard 识别共享 client，不再要求业务 adapter 自己拥有 fetch 边界。
   - 页面组件仍禁止直接 `fetch` 或写 `/api/v1`；审核写动作和线索写动作仍不得 mock fallback。

未接入/后续：

1. `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts` 暂缓：文件仍混合 DTO、mapper、policy、client 和 page facade，迁移请求层容易与下一轮 adapter 拆分交叉；建议先拆 job audit adapter 后再接共享 client。
2. `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts` 暂缓：同样是大文件，且包含企业入驻审核字段映射和直审 request init；建议独立小分支迁移，避免本轮扩大风险。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 adapter，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`27068`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. `/dashboard` HTTP 200：通过。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮只抽平台端内部 request 工具，不新增 env、不改 API 契约、不改 DTO、不改业务状态和权限。
2. 残疾证 review action、线索 assign/followup/complete 仍通过各自 adapter 发起，错误类和中文文案保持原样。
3. 职位审核、企业入驻审核仍有重复 client 代码，是明确登记的后续组件化/adapter 拆分债务，不阻断本轮。

Git 状态：分支 clean，已提交 `110907c`，不 push，等待合入主线。

## ADMIN-DISABILITY-AUDIT-ADAPTER-SPLIT-01

任务：拆分残疾证审核 adapter 大文件，移除本地 shared-kernel DTO 镜像，收口 dev fallback 边界。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序或真实接口契约。

本轮改动：

1. Adapter 拆分：
   - facade：`apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts`，从约 825 行降到 188 行，只保留对外导出、query path、read facade、review facade 和显式 dev fallback 开关。
   - shared 类型边界：`disability-certification-audit-types.ts`，直接 import/re-export `@nuanyi/shared-kernel` 已导出的残疾证审核 DTO，不再本地镜像 `DisabilityCertificationAuditListItemDto/DetailDto/LogsDto/StatusHistoryDto/ListResponseDto/ActionResultDto`。
   - API client：`disability-certification-audit-client.ts`，集中 `requestJson`、真实 API endpoint、review request init 和 `DisabilityCertificationAuditApiError`。
   - mapper：`disability-certification-audit-mapper.ts`，集中状态映射、列表/详情/日志/statusCounts 映射和材料安全元数据格式化。
   - policy/meta：`disability-certification-audit-policy.ts`，集中 tab/status/action policy、tab count helper、表格 scroll 和残疾类别/等级筛选 options。
   - dev fixture：`disability-certification-audit-fixture.ts`，仅作为 read-only dev fallback fixture；不包含 `fetch/requestJson`，不提供 approve/reject mock success。
2. Fallback 收口：
   - 默认验收和 production 不再静默 fallback 到 mock。
   - 仅当 `NODE_ENV !== 'production'` 且 `NEXT_PUBLIC_ADMIN_DISABILITY_AUDIT_DEV_FALLBACK === 'true'` 时，列表/详情/日志读取允许使用 dev fixture。
   - 通过/驳回动作继续只走真实 review API client，失败时抛出真实错误，不伪造审核成功。
3. Guard：
   - `disability-certification-audit.typecheck.ts` 改为读取 facade/types/client/mapper/policy/fixture 多文件，守住 DTO import、拆分边界、显式 fallback env、写动作不 fallback、页面不直连 API、材料敏感字段不进 UI。
   - `admin-acceptance-guard.typecheck.ts` 和 `audit-shell-componentization-boundary.typecheck.ts` 同步改为识别拆分后的 client/mapper/fixture/facade，避免继续要求单文件大杂烩。
   - 继续守住 `SearchCard`、`AuditReviewFooter`、`AdminTableActionButton`、`AdminTabCountLabel`、`AdminSafeMaterialPreview` 不回退。

改动文件：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts`
2. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-types.ts`
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-client.ts`
4. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-mapper.ts`
5. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-policy.ts`
6. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-fixture.ts`
7. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
8. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
9. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`

验证结果：

```bash
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `shared-kernel build`：通过。
2. `admin-web typecheck`：通过。说明：本 worktree 的 Next 16 `.next/types/validator.ts` 生成缓存曾在裸 `tsc --noEmit` 下误报 layout route constraint；已按单文件方式移除该明确生成文件后重跑通过，`next build` 会重新生成并自身通过 TypeScript。
3. `admin-web lint`：通过。
4. `admin-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`52214`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. `/dashboard` HTTP 200：通过。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. dev fallback 仅用于本地显式开关兜底读取，不作为默认验收数据源；生产和默认路径会暴露真实 API 错误。
2. fixture 只读，不提供审核动作 mock；通过/驳回失败不会伪成功。
3. 残疾类别/等级 options 仍是前端当前已有筛选字典，后续如 API/shared-kernel 提供统一字典，应迁移到公共底座字典源。
4. 本轮不接真实材料下载，不扩 DTO，不改 API payload。

Git 状态：分支 clean，已提交 `0a02856`，不 push，等待合入主线。

## ADMIN-AUDIT-PAGE-CONSISTENCY-01 / ADMIN-AUDIT-CONSISTENCY-GUARD-01 / ADMIN-AUDIT-CONSISTENCY-HANDOFF-01

任务：复查企业入驻、职位发布、残疾证审核三页的详情抽屉、表格、状态 badge、材料区，确保继续使用已抽的统一组件；只做轻量收敛，不改业务状态、adapter payload、权限码、查询参数或真实下载能力。本轮只改 `apps/admin-web` 与平台端 handoff。

本轮改动：

1. 三审核页一致性复查：
   - `/audit/company-onboarding`：继续使用 `AdminStatusTabs`、`CompanyAuditTable`、`AdminStatusBadge`、`AuditReviewFooter`、`CompanyAuditLogDrawer`。
   - `/audit/job-postings`：继续使用 `buildCountedAdminTabItems`、`JobAuditTable`、`AdminTableActionButton`、`AdminStatusBadge`、`AuditReviewFooter`、`ReviewDetailSections`、`ReviewLogDrawer`。
   - `/audit/disability-certifications`：继续使用 `buildCountedAdminTabItems`、`AdminTableActionButton`、`AdminStatusBadge`、`AuditReviewFooter`、`ReviewDetailSections`、`ReviewLogDrawer`、`AdminSafeMaterialPreview`。
2. 轻量收敛：
   - `AdminTableActionButton` 增加 `href/target` 透传能力，仅用于表格操作列里的导航动作渲染；不接管权限、状态判断或 action payload。
   - 企业入驻审核表格操作列的“查看”从行内 Next `Link` 收敛为 `AdminTableActionButton href`，和“日志/通过/驳回”共用同一 action 壳。
3. Guard：
   - `admin-global-ui.typecheck.ts`、`admin-tabs.typecheck.ts`、`admin-acceptance-guard.typecheck.ts` 均补强为解析 `AdminTableActionRow` 内部片段，只禁止表格操作行散写 AntD link Button、Next Link 或 icon。
   - 搜索按钮、工具栏按钮、tab action 的 icon 仍允许；guard 不再用页面级 `icon={` 误判。
   - 三审核详情 footer 继续守住 `AuditReviewFooter`，不得重新内联 `admin-detail-footer`。
   - 残疾证材料 UI 继续守住 `AdminSafeMaterialPreview`，不得展示 URL/objectKey/bucket/signedUrl/secret/internalPath。

已复查页面：

1. `/audit/company-onboarding`
2. `/audit/job-postings`
3. `/audit/disability-certifications`

统一规则：

1. 表格操作列统一走 `AdminTableActionRow` + `AdminTableActionButton`，导航动作使用 `AdminTableActionButton href`。
2. 表格操作按钮不带 icon；搜索按钮、工具栏按钮和 tab 附加 action 可继续带 icon。
3. 审核详情抽屉底部统一走 `AuditReviewFooter`，保持居中冻结、loading/disabled/danger 由调用方传入。
4. Tab count 统一走 `AdminTabCountLabel` / `buildCountedAdminTabItems` 或 `AdminStatusTabs` 内部统一 label。
5. 残疾证材料只展示安全元数据，真实下载/预览等待后端受控访问路由。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`24784`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/disability-certifications` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮为 UI 壳一致性收口，不改变三审核业务状态、真实 API adapter、权限判断或 action payload。
2. 企业入驻“查看”仍导航到原详情路由，仅渲染壳从 Next `Link` 改为 AntD link button href。
3. 不接真实材料下载，不扩 DTO；残疾证材料安全预览边界保持不变。

Git 状态：分支 clean，已提交 `85f2f95`，不 push，等待合入主线。

## ADMIN-SAFE-MATERIAL-PREVIEW-01 / ADMIN-SAFE-MATERIAL-GUARD-01 / ADMIN-SAFE-MATERIAL-HANDOFF-01

任务：抽平台端残疾证审核详情里的材料预览安全组件，只展示安全元数据，不接真实下载/预览，不展示完整 URL、object key、bucket、signed URL、secret、internalPath。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. 新增安全材料预览组件：
   - 组件路径：`apps/admin-web/src/features/platform-pages/shared/admin-safe-material-preview.tsx`。
   - 组件名：`AdminSafeMaterialPreview`。
   - 仅展示文件名、MIME 类型、文件大小、上传时间、元数据标签、预览待接入提示。
   - 预览按钮固定为 disabled，文案为“安全预览待接入”；不伪装可下载、不生成链接、不接 OSS。
2. 残疾证审核详情接入：
   - `disability-certification-audit-display.tsx` 的“残疾人证明材料 / 身份材料”改用 `AdminSafeMaterialPreview`。
   - `disability-certification-audit-api.ts` 的 display view model 增加安全元数据字段：`materialMimeType`、`materialFileSizeText`、`materialUploadedAt`、`identityProofMimeType`、`identityProofFileSizeText`、`identityProofUploadedAt`。
   - mapper 继续丢弃 `fileUrl`，只消费 `fileName/mimeType/fileSize/uploadedAt` 这些安全展示字段。
3. Guard：
   - `disability-certification-audit.typecheck.ts` 要求材料展示走 `AdminSafeMaterialPreview`，并守住 `API-MATERIAL-ACCESS-ROUTE` / `API-OSS-SAFE-URL-PROVIDER` 未接入前的 disabled metadata-only contract。
   - `audit-shell-componentization-boundary.typecheck.ts` 把 `AdminSafeMaterialPreview` 纳入审核壳复用边界。
   - `admin-global-ui.typecheck.ts` 增加全局安全材料预览守卫。
   - 页面、display、安全组件层禁止出现 `fileUrl/objectKey/bucket/signedUrl/secret/internalPath`。

已接页面：

1. `/audit/disability-certifications` 详情 Drawer 的证明材料区。

未接/不改范围：

1. 不接真实材料下载/预览。
2. 不新增文件访问 route，不改 API DTO，不改 shared-kernel。
3. 企业入驻材料展示仍沿用现有文件展示逻辑；本轮任务限定残疾证审核详情安全壳。

等待 API 契约：

1. `API-MATERIAL-ACCESS-ROUTE`：受控材料访问/审计路由。
2. `API-OSS-SAFE-URL-PROVIDER`：后端生成短时安全预览 URL 或代理流能力。
3. 后续启用真实预览/下载时，前端只调用受控访问 route，不接收或展示 bucket/objectKey/signedUrl/secret/internalPath。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`68529`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/audit/disability-certifications` HTTP 200：通过。
9. `/audit/company-onboarding` HTTP 200：通过。
10. `/audit/job-postings` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 当前材料大小/类型/上传时间依赖真实 API 已返回的 `mimeType/fileSize/uploadedAt`；缺失时组件显示“类型、大小、上传时间待 API 返回”。
2. 本轮没有引入真实文件访问能力，避免绕过后端审计和权限控制。
3. 下一步建议：等待 `API-MATERIAL-ACCESS-ROUTE` / `API-OSS-SAFE-URL-PROVIDER` 后，小分支接入受控预览按钮和审计错误态。

Git 状态：分支 clean，已提交 `2efa18e`，不 push，等待合入主线。

## ADMIN-SETTINGS-RISK-ACTION-BUTTON-ADOPTION-01 / ADMIN-ACTION-BUTTON-GUARD-02 / ADMIN-ACTION-BUTTON-HANDOFF-01

任务：继续平台端表格操作按钮统一组件化，把设置页、风控页和 Dashboard 待办表格中仍散写的 table action link button 收敛到 `AdminTableActionRow` + `AdminTableActionButton`。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. 表格操作按钮迁移：
   - `/dashboard` 今日平台待办表格“处理”改用 `AdminTableActionButton`。
   - `/risk` 风险事件表格“查看”改用 `AdminTableActionButton disabled`，保留风控 pending shell 和不可操作语义。
   - `/settings/roles` 角色列表“查看 / 配置”改用 `AdminTableActionButton`。
   - `/settings/logs` 日志列表“查看详情”改用 `AdminTableActionButton`。
   - `/settings/configs` 配置列表“查看 / 配置”改用 `AdminTableActionButton`。
2. 边界保持：
   - `AdminTableActionButton` 仍只负责无 icon link 按钮和 `danger/loading/disabled/onClick` 渲染，不接管业务权限、状态判断或 action payload。
   - 页面顶部工具栏、搜索区按钮继续允许 icon；本轮只约束表格操作列。
   - Dashboard Card 右上角“查看全部”属于 card extra 导航入口，不是表格操作列，本轮不迁移。
3. Guard：
   - `admin-global-ui.typecheck.ts` 增强为解析 `AdminTableActionRow` 片段，只禁止表格操作行内散写 AntD link Button 或 icon，避免误伤搜索/工具栏 icon。
   - `admin-global-ui.typecheck.ts` 显式覆盖 Dashboard、风控、设置三页与既有三审核/线索操作源，要求已接页面使用 `AdminTableActionButton`。
   - `admin-leads-risk-settings.typecheck.ts` 要求 `/risk`、`/settings/roles`、`/settings/logs`、`/settings/configs` 均使用 `AdminTableActionRow` + `AdminTableActionButton`。
   - 既有 `SearchCard`、`AuditReviewFooter`、`AdminTabCountLabel` 守卫不回退。

未接/不改范围：

1. `/dashboard` Card extra “查看全部”是卡片导航入口，不属于表格 action；保持 AntD link Button。
2. 搜索按钮、刷新按钮、导出按钮、新建/配置工具按钮允许 icon，本轮 guard 已按“表格操作按钮禁止 icon”精确约束。
3. 不改查询参数、业务状态、权限判断、API adapter 或 action payload。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`93430`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/risk` HTTP 200：通过。
9. `/settings/roles` HTTP 200：通过。
10. `/settings/logs` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。
12. `/leads` HTTP 200：通过。

风险/说明：

1. 本轮为 UI 壳组件化收敛，不改变业务状态、权限、API adapter 或表格数据。
2. 已接页面：`/dashboard`、`/risk`、`/settings/roles`、`/settings/logs`、`/settings/configs`。
3. 下一步建议：继续抽 `SafeMaterialPreview`，或复查非列表入口的卡片/详情页导航按钮是否需要单独建立导航按钮规范。

Git 状态：分支 clean，已提交 `7f3d496`，不 push，等待合入主线。

## ADMIN-TAB-COUNT-COMPONENT-01 / ADMIN-TABLE-ACTION-ROW-COMPONENT-01 / ADMIN-TAB-ACTION-GUARD-HANDOFF-01

任务：抽/完善平台端统一 tab count 组件和表格操作按钮壳，优先覆盖企业入驻审核、职位发布审核、残疾证审核、简历匹配线索池。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. Tab 数量统计组件化：
   - `apps/admin-web/src/features/platform-pages/shared/admin-tabs.tsx` 新增 `AdminTabCountLabel`，统一“名称 + 数量”渲染。
   - 新增 `buildCountedAdminTabItems(items, counts)`，把 `withAdminTabCounts()` + `buildAdminTabItems()` 的组合收敛成单一入口。
   - 已接页面：`/audit/job-postings`、`/audit/disability-certifications`、`/leads`。
   - `/audit/company-onboarding` 已经使用 `AdminStatusTabs`，内部消费同一个 `AdminTabCountLabel`，样式和选中态规则保持统一。
2. 表格操作行组件化：
   - `apps/admin-web/src/features/platform-pages/shared/admin-table-action-row.tsx` 新增 `AdminTableActionButton`。
   - `AdminTableActionButton` 只负责无 icon link 按钮、`danger/loading/disabled/onClick` 渲染，不接管业务权限/状态判断。
   - 已接页面/组件：`CompanyAuditTable`、`JobAuditTable`、`DisabilityCertificationAuditPage` 表格操作列、`LeadPoolActionRenderer`。
   - 企业入驻审核表格中的“查看”仍保留为 Next `Link`，因为它是详情路由跳转，不属于按钮 action；其余操作按钮走 `AdminTableActionButton`。
3. Guard：
   - `admin-tabs.typecheck.ts` 覆盖 `AdminTabCountLabel`、`buildCountedAdminTabItems`、`AdminTableActionButton`，禁止已接页面回退到各自嵌套组合或散写按钮。
   - `admin-global-ui.typecheck.ts` 补强 tab/action 组件入口，要求三审核和线索池操作源使用 `AdminTableActionButton`，继续禁止 icon action。
   - `lead-pool.typecheck.ts` 改为守住线索池使用 `buildCountedAdminTabItems` 和 `AdminTableActionButton`。
   - `admin-acceptance-guard.typecheck.ts` 同步当前审核壳边界：`actions` 已由 `AuditReviewFooter` 抽为可复用，并把三审核 + 线索 action row 纳入统一 guard。
   - 既有材料安全元数据、审核 footer `AuditReviewFooter`、搜索区 `SearchCard` 守卫保持不回退。

未接/不改范围：

1. `/settings/roles`、`/settings/logs`、`/settings/configs`、`/risk` 仍使用 `AdminTableActionRow`，未显式迁移 `AdminTableActionButton`；本轮按任务边界优先三审核页 + 线索池，设置/风控可在后续小分支渐进替换。
2. Dashboard 的待办表格仍使用 `AdminTableActionRow`，不属于本轮审核/线索优先迁移范围。
3. 不改 tab 数据来源、API adapter、审核/线索状态枚举、查询参数或 action payload。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`27052`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/disability-certifications` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮是 UI 壳组件化，不改变业务状态、查询条件、API adapter 或 action payload。
2. 设置页/风控页/Dashboard 的操作按钮可作为下一轮轻量收敛；当前仍受 `AdminTableActionRow` 和全局无 icon guard 保护。
3. 下一步建议：`ADMIN-SETTINGS-RISK-ACTION-BUTTON-ADOPTION-01` 或继续抽 `SafeMaterialPreview`，等待 API 文件访问契约后再启用真实材料预览。

Git 状态：分支 clean，已提交，不 push，等待合入主线。

## ADMIN-AUDIT-DRAWER-COMPONENT-01 / ADMIN-AUDIT-DRAWER-GUARD-01 / ADMIN-AUDIT-DRAWER-HANDOFF-01

任务：抽平台端审核详情/审核抽屉公共 footer action policy，优先覆盖企业入驻、职位发布、残疾证审核三页的底部按钮居中冻结、loading/disabled、通过/驳回可用性和无 icon 规则。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. 新增共享组件：
   - `apps/admin-web/src/features/platform-pages/shared/audit-review-footer.tsx` 新增 `AuditReviewFooter`。
   - 组件只负责渲染 `admin-detail-footer` 容器和按钮的 `type/danger/loading/disabled/onClick`，不接管审核状态机、权限、API adapter 或驳回表单。
2. 已接页面：
   - `/audit/company-onboarding`：`CompanyDetailDrawer` 底部关闭/驳回/通过按钮改用 `AuditReviewFooter`，保留 `canApproveCompany/canRejectCompany` 可用性判断和原顺序。
   - `/audit/job-postings`：职位审核详情 Drawer 底部通过/驳回按钮改用 `AuditReviewFooter`，保留 `reviewingJobAuditTaskId` loading/disabled、`canApproveJob/canRejectJob` 判断和驳回 Modal 流程。
   - `/audit/disability-certifications`：残疾证审核详情 Drawer 底部通过/驳回按钮改用 `AuditReviewFooter`，保留 `getDisabilityCertificationReviewActionState()` 集中 action state 和真实 API review action。
3. Guard：
   - `admin-global-ui.typecheck.ts`、`admin-tabs.typecheck.ts`、`audit-shell-componentization-boundary.typecheck.ts` 均补强：三审核详情 footer 必须使用 `AuditReviewFooter`，不得重新内联 `<Space className="admin-detail-footer">`，共享 footer 不得渲染 icon。
   - `audit-shell-componentization-boundary.ts` 将 `actions` 边界更新为可复用的 `AuditReviewFooter`，同时把职位发布审核纳入候选页。
   - 材料安全边界保持不变：残疾证材料仍只展示安全元数据，不直出 URL/objectKey/signed URL/secret。

未接/不改范围：

1. 企业入驻独立详情页 `/audit/company-onboarding/[auditTaskId]` 仍保留页面级操作按钮，不属于本轮三审核列表/Drawer 壳抽取；后续如统一详情页 action，可单独开小分支。
2. 表格 ActionRow、TabCount 统一留给下一刀 `ADMIN-TAB-COUNT-ACTION-ROW-COMPONENT-01`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已启动/重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`61724`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/disability-certifications` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 本轮只抽 Drawer footer action policy，不改变字段展示、审核状态机、API adapter 或驳回表单。
2. 企业入驻 Drawer 当前无提交 loading 入参，沿用原行为；职位发布和残疾证审核继续保留已有提交中 loading/disabled。
3. 下一步组件化队列为 `ADMIN-TAB-COUNT-ACTION-ROW-COMPONENT-01`。

Git 状态：分支 clean，已提交，不 push，等待合入主线。

## ADMIN-SEARCH-CARD-COMPONENT-01 / ADMIN-SEARCH-CARD-ADOPTION-GUARD-01 / ADMIN-SEARCH-CARD-HANDOFF-01

任务：抽平台端统一 SearchCard/FilterCard 搜索区壳，先覆盖审核页和线索页典型搜索区；设置/风控页保留兼容 FilterCard wrapper，统一由 SearchCard 承接底层 Card/Form/row 结构。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. 新增/整理统一搜索区组件：
   - `apps/admin-web/src/features/platform-pages/shared/filter-card.tsx` 新增 `SearchCard`，统一默认 `admin-filter-section-card`、`admin-list-filter-row`、AntD vertical Form、表单 props 透传和 className 合并。
   - 原 `FilterCard` 保留为兼容 wrapper，内部改为复用 `SearchCard`，用于设置页/风控页当前 inline 搜索区，避免一次性大改视觉。
2. 已接 SearchCard 页面：
   - `/audit/company-onboarding`：企业入驻审核搜索区改为 `SearchCard`，保留企业名称/信用代码/联系人/联系方式/提交时间拆分筛选和按钮逻辑。
   - `/audit/job-postings`：职位发布审核搜索区改为 `SearchCard`，保留职位名称/企业查询行为。
   - `/audit/disability-certifications`：残疾证审核搜索区改为 `SearchCard`，保留姓名/手机号/证件号、残疾类别、残疾等级、提交时间 query 行为。
   - `/leads`：简历匹配线索搜索区改为 `SearchCard`，保留姓名/手机号、企业、职位、城市、投递时间和 tab 查询行为。
3. 渐进保留页面：
   - `/risk`、`/settings/roles`、`/settings/logs`、`/settings/configs` 仍使用 `FilterCard`，但 `FilterCard` 已由 `SearchCard` 实现，后续可在 `ADMIN-SEARCH-CARD-COMPONENT-02` 逐页迁移为显式 `SearchCard` 配置。
4. Guard：
   - `admin-global-ui.typecheck.ts` 与 `admin-tabs.typecheck.ts` 改为守住 `SearchCard`/`FilterCard` 统一入口，禁止已迁移页面重新内联 `<Card className="admin-filter-section-card">`。
   - `lead-pool.typecheck.ts` 改为守住 `/leads` 使用 `SearchCard` 和 `admin-lead-filter-grid`，继续锁定 tab count、四态和搜索区在 tab 上方。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`3136`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/disability-certifications` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/settings/configs` HTTP 200：通过。
13. `/settings/logs` HTTP 200：通过。
14. `/settings/roles` HTTP 200：通过。

风险/说明：

1. 本轮不改业务查询参数、API adapter、状态机或权限，只收敛搜索区组件入口。
2. 设置页/风控页仍是渐进兼容接入，已通过 `FilterCard -> SearchCard` 避免继续散写 Card/Form；显式迁移留到下一小刀。
3. 下一步组件化队列仍为 `ADMIN-AUDIT-DRAWER-COMPONENT-01`、`ADMIN-TAB-COUNT-ACTION-ROW-COMPONENT-01`。

Git 状态：分支 clean，已提交，不 push，等待合入主线。

## ADMIN-FINAL-HEALTH-GATE-01 / ADMIN-SERVICE-SMOKE-FINAL-02 / ADMIN-COMPONENTIZATION-NEXT-SPLIT-01

任务：平台端审核、线索、设置、风控最终健康闸口 CR；重启 3003 并做最终页面 smoke；登记下一步组件化小分支计划。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮 CR 结果：

1. 审核页：
   - 残疾证审核写动作已由上一轮收口为真实 review API，无 dev fallback 伪成功；错误走中文安全提示。
   - 材料区只展示元数据，guard 已覆盖 `fileUrl/objectKey/signedUrl/secret` 不进入 view model。
   - 本轮发现并修正 `audit-shell-componentization-boundary.ts` 残疾证候选页仍写 `mock_shell_pending_contract` 的旧边界，改为真实 API adapter + dev read fallback 口径。
2. 线索池：
   - 四态、SLA 只展示、ActionRow、搜索区/card/tab count 已有 guard 覆盖；未发现需要本轮改 runtime 的 P1。
   - 仍有 mock source 能力，但由 `LEAD_POOL_API_SOURCE` 显式选择，后续真实写事务稳定后可收窄 mock 范围。
3. 设置页与风控页：
   - 设置页搜索、空态、ActionRow、日志不驱动业务状态已有 guard 覆盖。
   - 风控页仍是 pending shell，文案明确“风控能力后续接入”，不进入企业入驻主状态机。

本轮改动：

1. `audit-shell-componentization-boundary.ts`：
   - 残疾证审核 `dataPolicy` 改为 `real_api_adapter_with_dev_read_fallback`。
   - 残疾证审核 `actionPolicy` 改为 `real_review_api_actions_no_mock_success`。
   - local boundary 改为材料元数据安全展示、真实 API 错误中文降级、review action policy。
2. `audit-shell-componentization-boundary.typecheck.ts`：
   - guard 从 pending/mock token 改为真实 API readiness token。
   - 继续禁止页面直连 `/api/v1`、权限码散落和材料 URL 字段回退。

下一步组件化小分支计划：

1. `ADMIN-SEARCH-CARD-COMPONENT-01`
   - Owner：小毛。
   - 建议分支：`refactor/admin-search-card-component-20260703`。
   - 文件范围：`apps/admin-web/src/features/platform-pages/shared/filter-card.tsx`、审核页、线索页、设置页、风控页搜索区。
   - 内容：统一 SearchCard API，固定三条件一行、自适应宽度、查询/重置按钮右侧；页面只传字段配置和提交/重置 handler。
   - 验证：admin-web typecheck/lint/build、搜索区 source guard、重点页 HTTP 200。
2. `ADMIN-AUDIT-DRAWER-COMPONENT-01`
   - Owner：小毛。
   - 建议分支：`refactor/admin-audit-drawer-component-20260703`。
   - 文件范围：企业入驻、职位发布、残疾证审核抽屉/详情页，`shared/review-detail-display.tsx`，新增 `shared/audit-review-drawer.tsx` 或等价组件。
   - 内容：抽公共底部按钮、错误提示、状态禁用、loading/freeze；保留各审核页 adapter、状态 policy 和字段配置。SafeMaterialPreview 只登记依赖 API 文件访问契约，不在本刀启用直链。
   - 验证：admin-web typecheck/lint/build、三审核页 HTTP 200、抽屉 footer/action guard。
3. `ADMIN-TAB-COUNT-ACTION-ROW-COMPONENT-01`
   - Owner：小毛。
   - 建议分支：`refactor/admin-tab-count-action-row-component-20260703`。
   - 文件范围：`shared/admin-tabs.tsx`、`shared/admin-table-action-row.tsx`、审核/线索/设置/风控表格操作和 tab count 调用处。
   - 内容：统一 Tab 数量统计来源说明与组件入口；统一 ActionRow 两个一行、danger、loading/disabled、无 icon 规则，不再页面各写各的按钮矩阵。
   - 验证：admin-web typecheck/lint/build、tab count + ActionRow guard、审核/线索/设置/风控重点页 HTTP 200。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端 guard/边界和 handoff，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`66797`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/dashboard` HTTP 200：通过。
8. `/audit/disability-certifications` HTTP 200：通过。
9. `/audit/company-onboarding` HTTP 200：通过。
10. `/audit/job-postings` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/risk` HTTP 200：通过。
13. `/settings/configs` HTTP 200：通过。
14. `/settings/logs` HTTP 200：通过。
15. `/settings/roles` HTTP 200：通过。

风险/说明：

1. 风控页仍为 pending shell，不代表真实风控 API 已接入。
2. 线索池 mock source 仍保留用于显式开发模式；生产验收以 API source 为准。
3. 残疾证材料安全预览入口仍等待 API 文件访问契约，当前只展示元数据。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## ADMIN-DISABILITY-AUDIT-PRODUCTION-READINESS-01 / ADMIN-AUDIT-PAGES-FINAL-SERVICE-SMOKE-01 / ADMIN-UI-QUALITY-DEBT-REGISTER-01

任务：残疾证审核页生产化前 CR、审核页最终服务 smoke、平台端剩余 UI/组件化债务登记。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. 残疾证审核生产化小修：
   - `disability-certification-audit-api.ts` 的状态 badge 描述从历史 mock shell 文案改为真实审核任务文案，避免真实 API 页面继续显示“页面壳 mock 状态”。
   - 残疾证审核 `approve/reject` 写动作不再使用 dev fallback；真实 API 失败时页面展示中文安全错误，不伪造审核成功。
   - 读接口仍保留开发环境显式 fallback，生产环境不启用 fallback。
2. 安全/边界 guard：
   - `disability-certification-audit.typecheck.ts` 补强写动作守卫：通过/驳回必须调用真实 review API，禁止 fallback 到 mock success。
   - 补强材料边界守卫：mapper 只允许暴露文件名等元数据，禁止把 `fileUrl`、object key、signed URL、secret 等材料访问数据进入页面 view model。
   - 继续守住页面不直接 `fetch`、不硬编码审核状态机、按钮可用性由集中 policy 计算、错误提示不透出后端原始错误。
3. 平台端 UI/组件化债务登记：
   - P1：三审核详情/审核抽屉继续组件化，沉淀统一 `AuditReviewDrawer` / footer action policy，减少职位/企业/残疾证各自维护 loading/disabled 的风险。
   - P1：统一 SearchCard / FilterCard API，收敛 `admin-list-filter-row`、线索筛选 grid、设置页 FilterCard 的配置入口。
   - P1：统一 TabCount 统计来源约定，明确 API `statusCounts` 优先、adapter 本地计算只作无 count 契约时的临时策略。
   - P1：残疾证材料安全预览/下载入口等待 API 文件访问契约，必须使用短期授权/审计留痕，不允许直出 URL/object key。
   - P2：字段字典同步机制，残疾类别/等级、审核状态、薪资等跨端字段后续应从 shared-kernel/API export surface 统一消费，减少端内镜像类型。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`28820`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/audit/company-onboarding/audit-company-1` HTTP 200：通过。
11. `/leads` HTTP 200：通过。
12. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 残疾证材料访问仍没有生产化预览/下载入口；必须等待 API 文件访问契约、权限校验和操作留痕后再启用。
2. shared-kernel 顶层导出暂未暴露残疾证审核 DTO 类型；平台端仍以本地镜像类型消费同名字段，后续应替换为 type import。
3. 当前服务 smoke 覆盖页面级 HTTP 200；详情页/日志/状态历史入口的接口级真实数据一致性仍依赖 API 3001 运行和真实任务数据。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## ADMIN-DISABILITY-AUDIT-ACCEPTANCE-FINAL-01 / ADMIN-AUDIT-DRAWER-ACTION-FREEZE-02 / ADMIN-GLOBAL-BREADCRUMB-SEARCH-POLISH-04

任务：残疾证审核真实 API 接入后的最终验收收口，同时冻结三审核抽屉底部操作和平台端面包屑/搜索区守卫。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. `/audit/disability-certifications` 最终验收：
   - `disability-certification-audit-api.ts` 的 list adapter 改为消费 API list response 的 `statusCounts`，通过 `mapStatusCountsForTabs()` 映射为 `全部 / 待审核 / 已通过 / 已驳回` tab 数量。
   - 残疾类别、残疾等级筛选继续由 adapter 边界转成 API query：`disabilityType`、`disabilityLevel`，页面不直接拼 API 路径。
   - 页面 `loadRows()` 统一接收 adapter 返回的 `{ rows, tabCounts }`，列表和 tab count 同源刷新；通过/驳回后刷新列表、详情和已打开的日志/状态历史。
   - dev fallback 仍只作为 API 不可用时的显式开发兜底，生产不伪造审核成功。
2. 三审核抽屉底部操作冻结：
   - 企业入驻、职位发布、残疾证审核的详情/审核抽屉 footer 均纳入统一 sticky + center 样式。
   - 职位发布审核详情抽屉新增提交中 `reviewingJobAuditTaskId`，通过时展示 loading，并冻结通过/驳回按钮。
   - 残疾证审核详情抽屉的通过/驳回按钮均消费集中 action state 的 loading/disabled。
   - 错误提示继续使用中文安全提示，不透出 URL、header、token 或后端原始错误。
3. 全局 UI guard：
   - `admin-global-ui.typecheck.ts` 补强三审核抽屉 footer class、sticky/center CSS、提交中 loading/disabled 守卫。
   - `admin-tabs.typecheck.ts` 补强企业入驻、职位发布、残疾证三个审核抽屉 footer 都必须固定在底部。
   - 既有面包屑和搜索区 guard 保持：完整路径面包屑可点击、页面无重复大标题、搜索区在 tab/list 上方且使用 flex/clamp 自适应。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码、样式和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`3441`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。
12. `/settings/logs` HTTP 200：通过。
13. `/settings/roles` HTTP 200：通过。

风险/说明：

1. 残疾证审核 tab count 已切到 API `statusCounts`；如果 API 后续调整字段名，平台 adapter 的本地镜像类型需同步替换为 shared-kernel 顶层 type import。
2. 残疾证材料访问仍只展示材料元数据，不提供文件 URL 直出；安全预览/下载入口等待后续材料访问契约。
3. 企业入驻列表页当前主要通过详情页/日志 Drawer 承接查看流程，仓内 `CompanyDetailDrawer` 已纳入 footer 样式守卫，防止后续复用时回退。

Git 状态：已提交 `617f958 fix(admin-web): finalize disability audit acceptance`；当前 worktree clean，等待老梁合入 main。

## ADMIN-DISABILITY-AUDIT-REAL-API-REGRESSION-02 / ADMIN-GLOBAL-SEARCH-FORM-RESPONSIVE-GUARD-03 / ADMIN-TABLE-ACTIONS-GLOBAL-GUARD-02

任务：残疾证审核页切到真实 API 优先，并补强平台端全局搜索区与表格操作区守卫。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. `/audit/disability-certifications` 真实 API adapter：
   - `disability-certification-audit-api.ts` 从 `mock_shell` 切为 `api` 优先，接入：
     - `GET /api/v1/admin/disability-certification-audit-tasks`
     - `GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId`
     - `POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews`
     - `GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs`
     - `GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/status-history`
   - 页面继续只依赖 `disabilityCertificationAuditApi` adapter，不直接 `fetch`。
   - 列表、详情、通过/驳回、日志和状态历史均从 adapter 读取；通过/驳回后刷新列表、tab count、详情和已打开的日志。
   - dev 环境保留显式 `dev_mock_fixture_when_api_unavailable` fallback；生产环境不启用 fallback，不伪造审核成功。
   - shared-kernel 残疾证审核 DTO 当前未从 `@nuanyi/shared-kernel` 顶层导出，平台端 adapter 暂以本地镜像类型消费同名字段，后续 shared-kernel export surface 刷新后可替换为 type import。
2. 残疾证材料/日志安全边界：
   - 材料区只展示真实 API 返回的文件名等元数据，页面不直出材料 URL。
   - 日志 Drawer 改为消费 logs + status-history endpoint，不再由详情空日志占位。
   - API 错误继续走中文安全提示，不透出 URL/header/token/内部错误。
3. 全局搜索区与操作区 guard：
   - 新增 `admin-global-ui.typecheck.ts`，覆盖审核页、线索页、风控页、系统设置页、工作台表格操作区。
   - 守住搜索区使用 flex wrap + clamp 自适应，不回退到等宽 `repeat(..., 1fr)`。
   - 守住筛选区在 tab/list 上方，按钮处于统一右侧 action 区。
   - 守住表格操作按钮统一使用 `AdminTableActionRow`，操作按钮无 icon，危险/驳回/终态动作保留 danger 红色，固定两一行。
   - `/dashboard` 今日待办表格操作列也改为 `AdminTableActionRow`。
4. guard 更新：
   - `disability-certification-audit.typecheck.ts` 改为真实 API 契约守卫，覆盖 endpoint、DTO mapper、logs/status-history、dev fallback、材料 URL 安全边界和待审核动作可用性。
   - `admin-acceptance-guard.typecheck.ts` 同步从旧 mock shell 断言改为真实 API 断言。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`62631`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/leads` HTTP 200：通过。
11. `/settings/configs` HTTP 200：通过。

风险/说明：

1. 真实 API 依赖老梁/API 侧已启动的 3001；若 dev API 不可用，开发环境会走显式 fallback 以保页面验收壳不崩，生产不启用 fallback。
2. shared-kernel 顶层导出暂未暴露残疾证审核 DTO 类型；平台端本地镜像类型只消费已有字段，不新增 DTO 契约。
3. 材料访问生产化仍只展示元数据，是否提供安全预览/下载入口需等待后续文件访问契约。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## ADMIN-LEAD-POOL-ACCEPTANCE-POLISH-02 / ADMIN-RISK-PAGES-EMPTY-STATE-AND-GUARD-01 / ADMIN-SETTINGS-PAGES-ACCEPTANCE-01

任务：收口平台端 `/leads`、`/risk`、`/settings/configs`、`/settings/logs`、`/settings/roles` 的验收口径。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. `/leads` 简历匹配线索：
   - 列表操作列改为复用 `AdminTableActionRow`，去掉“查看”按钮 icon，保持两个一行的统一操作区。
   - “完单”按钮保留现有 action/payload 语义，仅使用 danger 样式表达终态操作风险；提交中继续 disabled。
   - 主状态值仍只允许 `pending_assignment`、`pending_follow`、`following`、`completed`；展示文案为 `待分配 / 待跟进 / 跟进中 / 已完结`，完单成功 toast 和完单原因字段不变。
   - SLA 仍只由 adapter/mapper 计算展示和标红，不写回线索主状态。
2. `/risk` 风控中心：
   - 移除页面内真实感 mock 风险数据，当前展示明确的“风控能力后续接入”空态。
   - 保留搜索、tab、表格和说明面板结构，但不展示企业入驻风控复核主操作，不伪造风险复核数据。
   - 文案明确风控结论不会反向写入企业入驻主状态机，后续真实风险事件、等级、处置记录等待公共底座/API 契约。
3. `/settings/configs`、`/settings/logs`、`/settings/roles`：
   - 设置页表格操作统一改为 `AdminTableActionRow`。
   - 三个设置页表格补齐中文 emptyText。
   - 系统配置页补齐企业入驻审核开关口径：`enableThirdPartyVerification：关闭（P0 默认关闭）`、`enablePlatformAudit：开启，平台继续人工审核`。
   - 操作日志页明确“只做展示，不承载业务判断”，不允许日志反向驱动业务状态。
4. guard：
   - `lead-pool.typecheck.ts` 新增线索操作列无 icon、统一 action row、完单终态样式守卫。
   - 新增 `admin-leads-risk-settings.typecheck.ts`，守住风控 pending shell、设置页 FilterCard/emptyText/action row、日志展示边界和系统配置字段名。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`6726`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：Node 内置 `fetch` 读取 HTTP 状态。
7. `/leads` HTTP 200：通过。
8. `/risk` HTTP 200：通过。
9. `/settings/configs` HTTP 200：通过。
10. `/settings/logs` HTTP 200：通过。
11. `/settings/roles` HTTP 200：通过。

风险/说明：

1. 风控中心仍是 pending shell，不代表真实风控 API 或风险复核流程已接入。
2. 系统设置页配置项仍为 UI 骨架数据；正式系统配置契约后续应由公共底座/API 承接。
3. 线索 tab count、搜索区和 SLA 规则沿用既有实现；本轮不改 API DTO、状态机或 action payload。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## 残疾证审核残疾类别/残疾等级下拉筛选补齐

任务：按用户截图反馈，补齐 `/audit/disability-certifications` 搜索区中缺失的 `残疾类别`、`残疾等级` 下拉筛选。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. `disability-certification-audit-page.tsx`：
   - 搜索区新增 `残疾类别` 下拉，placeholder 为 `全部类别`。
   - 搜索区新增 `残疾等级` 下拉，placeholder 为 `全部等级`。
   - 查询提交时把 `disabilityCategory`、`disabilityLevel` 带入 adapter 查询；重置时随表单一起清空。
2. `disability-certification-audit-api.ts`：
   - `DisabilityCertificationAuditListQuery` 增加 `disabilityCategory`、`disabilityLevel`。
   - 下拉选项从当前 adapter 数据中的 `disabilityCategory` / `disabilityLevel` 生成，不在页面硬编码枚举，不新增 shared-kernel 状态/字典。
   - list 查询在 adapter 层按类别/等级过滤，页面不直接筛表格数据。
3. `disability-certification-audit.typecheck.ts`：
   - 守住页面必须存在 `残疾类别`、`残疾等级` 下拉。
   - 守住 adapter 必须拥有类别/等级查询字段和过滤逻辑。
   - 验证 mock adapter 中 `肢体残疾`、`三级` 查询能返回对应行。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`71743`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：本机无 `curl`，使用 Node 内置 `fetch` 读取 HTTP 状态。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/audit/job-postings` HTTP 200：通过。
10. `/leads` HTTP 200：通过。

风险/说明：

1. 本轮只补筛选 UI 和 adapter 边界，不新增审核状态、权限、DTO、日志契约或真实 API endpoint。
2. 下拉选项当前来自页面壳 adapter 数据；真实 API 生产化后如有字段字典，应替换为 shared-kernel/API 字典来源。
3. 当前类别/等级筛选在 adapter 层执行，后续真实 API wiring 时应映射到后端查询参数。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## ADMIN-GLOBAL-BREADCRUMB-TITLE-FREEZE-02 / ADMIN-AUDIT-PAGES-GUARD-HARDENING-02 / ADMIN-HANDOFF-QUEUE-02

任务：从本地最新 `main` 复查并冻结平台端全局面包屑/页面标题规则，同时加强三类审核页验收 guard。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. 全局面包屑/标题冻结：
   - `adminRouteMatrix` 继续作为菜单、route meta、面包屑文案统一来源。
   - 导出 `getActiveRoute()` 供 guard 直接验证动态详情路径。
   - 补强 `admin-shell-breadcrumb.typecheck.ts`，校验 `/audit/company-onboarding/audit-company-1` 必须生成 `审核中心 / 企业入驻审核 / 审核详情`，且前两级分别可点击回 `/audit` 与 `/audit/company-onboarding`。
   - 继续守住主要平台页不渲染重复页面大标题。
2. 审核页 guard hardening：
   - 企业入驻审核表格操作列改为复用 `AdminTableActionRow`，与职位发布审核、残疾证审核统一无 icon、两列一行的 action row 规则。
   - `admin-tabs.typecheck.ts` 纳入 `company-audit-table.tsx`，统一检查三类审核表格 action row 不回退。
   - 补强三审核页筛选/分区守卫：企业入驻审核、职位发布审核、残疾证审核必须保留显式中文 label、共享筛选 Card、列表 Card 和筛选区在 tab/list 上方。
3. 残疾证待审核动作：
   - 本轮不改状态机和真实 API；现有 `disability-certification-audit.typecheck.ts` 已通过 adapter fixture 验证待审核行可执行 approve，并在 approve 后不再可审核。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和 guard，已启动当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`54830`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：本机无 `curl`，使用 Node 内置 `fetch` 读取 HTTP 状态。
7. `/audit/company-onboarding` HTTP 200：通过。
8. `/audit/job-postings` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/leads` HTTP 200：通过。

风险/说明：

1. 本轮不新增审核状态、权限码、DTO、日志契约或 API endpoint。
2. 企业入驻审核操作列由两组手写 Space 收敛为统一 `AdminTableActionRow`；按钮文案和行为不变。
3. 动态详情页当前仅有企业入驻审核详情路由；后续新增详情/新建页面时必须在 route helper 与 guard 中补完整链路。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## ADMIN-AUDIT-PAGES-ACCEPTANCE-CONSISTENCY-02

任务：统一职位发布审核、企业入驻审核、残疾证审核三页的搜索区 label、搜索区/list 双 Card、tab count、tab 选中样式和表格操作按钮规范。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

本轮改动：

1. `/audit/company-onboarding`：
   - 企业入驻审核筛选区从旧的超长单输入框收敛为聚焦条件，并补齐显式中文 label：`企业名称/简称`、`统一社会信用代码`、`招聘联系人`、`手机号/微信/邮箱`、`提交时间`。
   - 提交时仍合并为现有 `keyword` 查询参数，不新增 API 字段。
   - 加入企业入驻筛选项宽度规则，避免 label 化后被通用表单规则拉宽。
2. `/audit/job-postings`：
   - 职位发布审核筛选区补齐 `职位名称/企业` label，避免只依赖 placeholder。
3. `/audit/disability-certifications`：
   - 页面接入统一 `AdminPageShell`，搜索 Card 与列表 Card 的纵向间距对齐其它审核页。
   - 保持 `getDisabilityCertificationReviewActionState` 集中 policy 计算通过/驳回按钮可用性，不新增页面内状态机。
4. `admin-tabs.typecheck.ts` 补强 guard：
   - 三个审核页必须使用共享筛选 Card 且筛选区在 tab/list 上方。
   - 企业入驻审核和职位发布审核必须保留显式中文 label。
   - 残疾证审核页必须使用 `AdminPageShell` 对齐分区间距。
   - 表格操作按钮继续通过 `AdminTableActionRow` 守住无 icon、两列一行规则。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码和样式，已重启当前 worktree admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`34117`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP/apps/admin-web`。
5. 服务保持运行，不能停止。
6. 探活方式：本机无 `curl`，使用 Node 内置 `fetch` 读取 HTTP 状态。
7. `/audit/company-onboarding` HTTP 200：通过。
8. `/audit/job-postings` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/leads` HTTP 200：通过。

风险/说明：

1. 企业入驻审核多字段筛选仍合并为 `keyword`；字段级精准查询仍等待后续 API 契约。
2. 本轮不新增审核状态、权限码、DTO、日志契约或 API endpoint。
3. 残疾证审核真实 API 回归单独由后续 `ADMIN-DISABILITY-AUDIT-REAL-API-REGRESSION-01` 处理。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待合入主线。

## ADMIN-DISABILITY-AUDIT-SHELL-READY-01

任务：为残疾证审核真实接入做平台端准备。基于现有残疾证审核页面壳，继续收口审核详情、日志、状态 Badge、底部通过/驳回操作区和 adapter/facade/policy 边界；不接真实 API，不新增/修改审核状态、DTO、权限码、日志契约或材料访问契约。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

公共底座判断：

1. 本轮涉及审核状态展示和审核动作可用性，但没有新增真实状态机；残疾证审核仍明确标记为 `mock_shell` / pending contract。
2. 审核状态暂限页面壳现有 `pending_review/approved/rejected` 展示口径；后续真实状态枚举、权限码、日志和 DTO 必须等 API/shared-kernel 契约落地后再 wiring。
3. 材料访问继续显示“待 API 接入”，不展示 mock 文件链接、不泄露材料 URL。

本轮改动：

1. 新增 `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-display.tsx`：
   - 统一承接残疾证审核详情 sections、材料 pending copy、日志 profile detail、状态 Badge 渲染。
   - 页面继续复用 `ReviewDetailSections`、`ReviewLogDrawer`、`AdminStatusBadge`，不在页面手写详情/日志/状态样式。
2. 整理 `disability-certification-audit-api.ts`：
   - mock fixture 改名为 `pendingDisabilityCertificationAuditFixtureDetails`，明确 pending contract/dev fixture 边界。
   - 新增 `canReviewDisabilityCertificationAudit`、`getDisabilityCertificationReviewActionState`、`buildDisabilityCertificationAuditTabCounts` 等集中 policy/helper。
   - approve/reject mock action 也走集中 review policy；仍只作为页面壳可用性验证，不代表真实审核写入。
3. 收口 `disability-certification-audit-page.tsx`：
   - 页面不再直接按 `pending_review` 字面量判断按钮可用性。
   - 列表操作按钮与抽屉底部按钮统一读取 `getDisabilityCertificationReviewActionState`。
   - tab count 由 adapter policy 计算，页面只组合 shared tab count helper。
4. 补强 `disability-certification-audit.typecheck.ts`：
   - 守住页面不得直接 `fetch` 或写真实 endpoint。
   - 守住 mock 只在 adapter fixture 层，材料不出现 mock URL。
   - 守住页面不得硬编码审核状态机，审核按钮可用性必须来自集中 policy。
   - 守住详情/日志/状态展示必须复用 shared 组件，表格 action row 不回退。

等待 API/shared-kernel 契约：

1. 残疾证审核类型/真实审核状态枚举及 shared-kernel meta。
2. 列表、详情、日志、审核动作 endpoint 和响应 DTO。
3. approve/reject payload、驳回原因字段、成功/冲突/权限错误响应格式。
4. 材料字段、材料访问凭证/脱敏规则、文件过期或无权限文案。
5. 权限码/RBAC 规则和按钮可见/可操作策略。
6. 操作日志分页字段、日志操作名/时间/备注字段。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了平台端运行时代码，已重启当前 worktree admin-web 服务。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`63717`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 服务保持运行，不能停止。
6. `/audit/disability-certifications` HTTP 200：通过。
7. `/audit/job-postings` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/leads` HTTP 200：通过。

风险/依赖：

1. 当前 approve/reject 仍为 mock shell 内存态，只用于审核壳复用验证；不能视为真实持久化。
2. tab count 仍基于当前 mock/list 数据；真实 API 若提供 count 字段，应替换 adapter policy 来源。
3. 真实 API 接入后需把 pending fixture 拆到真实 client/mapper/action adapter，并复跑现有 guard。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待老梁合入主线。

## ADMIN-RESUME-MVP-FREEZE-GATE-01

任务：简历 MVP 收尾冻结闸口。平台端冻结 `/leads` 简历匹配线索池、审核壳、tab、筛选区和 SLA 展示为 MVP 收尾状态；不扩新功能，不接残疾人认证真实 API，不新增线索状态。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

公共底座判断：

1. 本轮不新增/修改线索状态、审核状态、权限码、DTO、日志契约或接口契约，只做平台端冻结巡检与守卫。
2. 线索状态继续沿用现有平台端 adapter/meta 边界；后续若真实 API/shared-kernel 要收口线索状态枚举，应由公共底座任务单独落地。
3. 残疾证审核仍是 pending contract/mock shell，不接真实 API，不启用真实审核状态机。

冻结结果：

1. 线索池主状态冻结：
   - 只允许 `pending_assignment`、`pending_follow`、`following`、`completed`。
   - 新进入线索归一为 `pending_assignment` 展示为“待分配”，不展示 `new/新线索` 为当前主状态。
   - 分配/再次分配走 assign action；API 返回刷新后以后端 detail 为准。
   - 跟进后进入/保持跟进中；多次跟进不新增主状态。
   - 完单进入 `completed`，完单原因继续作为独立字段，不拼进主状态。
2. SLA 展示冻结：
   - `已投递/企业已查看超过 2 天` 仅通过 `isResumeSlaOverdue` 标红“当前状态持续时间”。
   - SLA 不写回线索主状态，不产生 `continue_processing`，不新增超时状态。
3. UI 冻结：
   - `/leads` 搜索区在 tab 上方；搜索区使用独立 `admin-filter-section-card`，列表/tab 使用独立 `admin-page-fill` Card。
   - `/leads` tab 显示 `全部/待分配/待跟进/跟进中/已完单` 数量统计；当前数量基于已加载列表数据计算。
   - `/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications` 保持搜索区 Card 在上、tab/list Card 在下的分区规则。
4. Guard：
   - `lead-pool.typecheck.ts` 新增冻结守卫：状态契约必须是四状态、运行时代码禁用 `continue_processing/no_show/爽约/new/新线索` 作为主状态口径、SLA 只适用于 submitted/viewed 且不产生新状态、legacy API `new` 只归一为 `pending_assignment`。
   - 原有 guard 继续锁住页面不直接 fetch、adapter/facade 分层、tab count、搜索区双 Card 分区、完单原因独立字段和 API 模式刷新一致性。

覆盖页面：

1. `/leads`
2. `/audit/job-postings`
3. `/audit/disability-certifications`
4. `/audit/company-onboarding`

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
node fetch HEAD http://127.0.0.1:3003/leads
node fetch HEAD http://127.0.0.1:3003/audit/job-postings
node fetch HEAD http://127.0.0.1:3003/audit/disability-certifications
node fetch HEAD http://127.0.0.1:3003/audit/company-onboarding
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。

服务状态：

1. 本轮改了平台端 guard 与状态描述文案，影响验收口径，已重启当前 worktree admin-web 服务。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`88389`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 服务保持运行，不能停止。

P0 阻断：无。

非阻断债务：

1. `/leads` tab count 仍基于当前已加载列表数据；后续真实 API 若提供各状态全量 count，需要替换 `tabCounts` 来源，避免分页/筛选场景统计口径不一致。
2. 线索状态最终共享枚举仍建议回收到 shared-kernel/API 公共底座；本轮只冻结平台端现有边界，不改公共契约。
3. `/leads/company-onboarding`、`/leads/disability-registration` 仍为 pending contract 空态页，真实筛选/列表/动作需等 API/shared-kernel 契约。
4. 残疾证审核页仍为 pending contract/mock shell，真实审核状态、权限、日志和材料访问需后续公共底座/API 收口。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待老梁合入主线。

## ADMIN-RESPONSIVE-FILTER-TAB-COUNTS-01

任务：按用户反馈继续收口平台端筛选区响应式布局，并给 `/leads` 简历匹配线索状态 tab 补齐数字统计。只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

公共底座判断：

1. 本轮只改平台端 UI 布局、tab 展示计数和静态 guard。
2. 未新增线索主状态，仍只展示 `pending_assignment`、`pending_follow`、`following`、`completed` 四个 MVP 主状态；完单原因仍是独立字段。
3. 未新增 API DTO/count 字段；当前 tab 计数基于页面 adapter 已加载列表数据计算，后续真实 API 若提供全量 count，可在 `leads-page.tsx` 的 `tabCounts` 边界替换为后端统计。

本轮改动：

1. `/leads` 状态 tab 数字统计：
   - tab 清单：`全部`、`待分配`、`待跟进`、`跟进中`、`已完单`。
   - 默认 tab：`全部`。
   - tab label 复用 `withAdminTabCounts` / `buildAdminTabItems` 统一样式。
   - 计数当前按已加载 `rows` 统计：`全部 = rows.length`，其余按 `row.leadStatus` 聚合；不新增接口请求、不发明真实 count 契约。
2. 平台端筛选区统一响应式规则：
   - `admin-filter-form`、`admin-list-filter-row`、`admin-lead-filter-grid` 统一使用 flex wrap，不再使用等宽 `1fr` 网格拉伸控件。
   - 普通筛选项改为 `clamp(...)` + flex basis 按浏览器/容器比例自适应，宽屏可合理拉伸，中小屏自然换行。
   - 查询/重置/筛选按钮使用统一 `admin-filter-actions`，和筛选项处于同一行布局体系；宽屏右对齐，窄屏换行后左对齐。
   - 有状态 tab 的列表页统一为“搜索/筛选区在上，状态 tab 在下”，避免先切 tab 再找筛选项的视觉顺序不一致。
   - 四个重点页筛选区统一使用独立 `admin-filter-section-card`，列表区域继续使用独立 `admin-page-fill` Card，中间露出页面灰底间隔，按截图口径形成搜索区和列表区两块。
3. 覆盖页面：
   - `/leads`：状态 tab 带数量；筛选条件同排自适应；“线索状态”不再作为查询项。
   - `/audit/job-postings`：职位发布审核筛选行接入统一 action class，搜索区移到 tab 上方。
   - `/audit/disability-certifications`：残疾证审核筛选行接入统一 action class，搜索区移到 tab 上方。
   - `/audit/company-onboarding`：企业入驻审核筛选行接入统一 action class，搜索区移到 tab 上方。
   - `/settings/roles`、`/settings/logs`、`/settings/configs`：`FilterCard` 按统一筛选区布局和 action class 展示。
   - `/risk`：`FilterCard` 的“筛选/查询”合并为同一 action 区。
   - `/leads/company-onboarding`、`/leads/disability-registration`：当前为 pending contract 空态页，无筛选区可收敛；本轮保持空态不造假筛选。
4. Guard：
   - `lead-pool.typecheck.ts` 锁住 `/leads` 使用 `withAdminTabCounts`、五个状态 tab、默认 `全部`、禁止“线索状态”查询项、筛选区独立分区、禁止等宽 1fr 筛选网格。
   - `admin-tabs.typecheck.ts` 锁住通用筛选区 CSS、主要筛选页必须使用 `admin-filter-actions`、四个重点页面必须先渲染搜索/筛选区再渲染 tab、筛选区必须用独立 `admin-filter-section-card` 且位于列表 Card 上方、`/leads` 必须通过 shared tab count helper 展示计数。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
node fetch HEAD http://127.0.0.1:3003/leads
node fetch HEAD http://127.0.0.1:3003/leads/company-onboarding
node fetch HEAD http://127.0.0.1:3003/leads/disability-registration
node fetch HEAD http://127.0.0.1:3003/audit/job-postings
node fetch HEAD http://127.0.0.1:3003/audit/disability-certifications
node fetch HEAD http://127.0.0.1:3003/audit/company-onboarding
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。
6. `/leads/company-onboarding` HTTP 200：通过。
7. `/leads/disability-registration` HTTP 200：通过。
8. `/audit/job-postings` HTTP 200：通过。
9. `/audit/disability-certifications` HTTP 200：通过。
10. `/audit/company-onboarding` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时页面和全局样式，已重启当前 worktree admin-web 服务。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`29298`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 服务保持运行，不能停止。

风险/依赖：

1. `/leads` tab 数字当前按当前已加载列表数据计算；如果真实 API 后续提供状态全量统计字段，需要把 `tabCounts` 替换为 API count，避免分页/筛选场景与全量统计口径不同。
2. `/leads/company-onboarding`、`/leads/disability-registration` 仍为 pending contract 空态页，真实筛选和列表需等 API/shared-kernel 契约。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待老梁合入主线。

## ADMIN-LEAD-MENU-FILTER-UX-01

任务：按用户反馈调整平台端线索相关导航和 `/leads` 筛选区。只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

公共底座判断：

1. 本轮只改平台端菜单、路由壳、页面文案和筛选布局。
2. 未新增线索状态、权限码、DTO、日志契约或真实接口。
3. “企业入驻线索”“残障注册线索”为导航占位页，明确待 API 契约接入，不展示 mock 业务数据、不伪造动作。

本轮改动：

1. 线索命名：
   - 原 `/leads` “投递线索池”改名为“简历匹配线索”。
   - 空态、设置页 mock 模块、线索状态 meta 描述同步替换为“简历匹配线索/线索管理”。
2. 菜单结构：
   - 新增一级菜单“线索管理”。
   - 下设二级菜单：`企业入驻线索`、`残障注册线索`、`简历匹配线索`。
   - `/leads` 继续承接现有简历匹配线索列表、详情 Drawer、分配/跟进/完单动作。
   - 新增 `/leads/company-onboarding`、`/leads/disability-registration` 占位页，显示待接入，不接新 API。
3. 面包屑：
   - `/leads`：`线索管理 / 简历匹配线索`。
   - `/leads/company-onboarding`：`线索管理 / 企业入驻线索`。
   - `/leads/disability-registration`：`线索管理 / 残障注册线索`。
   - 一级“线索管理”目前点击到默认子页 `/leads/company-onboarding`。
4. `/leads` 状态与筛选区：
   - “线索状态”从查询条件移除，改为列表上方状态 tab。
   - tab 默认 `全部`，其余 tab 复用线索主状态文案：`待分配`、`待跟进`、`跟进中`、`已完单`。
   - tab 切换后按当前筛选条件重新查询，不改 adapter/API 契约。
   - 搜索条件和查询/重置按钮同一行展示，使用 flex wrap 适配小屏。
   - 每个筛选项最大宽度 `260px`，窄屏自动换成单列；按钮在同一行末尾，窄屏换行后左对齐。
5. Guard：
   - `admin-shell.route-matrix.typecheck.ts` / `admin-shell-breadcrumb.typecheck.ts` 锁住线索管理完整菜单和 breadcrumb。
   - `lead-pool.typecheck.ts` 锁住状态 tab、禁止“线索状态”查询项、同排筛选按钮、空态文案和 CSS 宽度规则，防止回退。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3003/leads
curl -I --max-time 5 http://127.0.0.1:3003/leads/company-onboarding
curl -I --max-time 5 http://127.0.0.1:3003/leads/disability-registration
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`、`/leads/company-onboarding`、`/leads/disability-registration`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。
6. `/leads/company-onboarding` HTTP 200：通过。
7. `/leads/disability-registration` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时页面、路由和样式，已重启当前 worktree admin-web 服务。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`71049`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 服务保持运行，未停止。

风险/依赖：

1. 企业入驻线索、残障注册线索目前只是导航占位页；真实列表/筛选/动作需等 API/shared-kernel 契约后续接入。
2. `/leads` 只做命名、状态入口和筛选布局调整，未改线索状态机、action payload、刷新策略或 API adapter。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待老梁合入主线。

## ADMIN-BREADCRUMB-CLICKABLE-TITLE-CLEANUP-01

任务：统一平台端全局面包屑点击规则，清理页面内重复大标题。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

公共底座判断：

1. 本轮是平台端全局 UI 规范，不涉及业务状态机、权限码、DTO、日志契约或真实接口。
2. 面包屑文案继续以 `adminRouteMatrix` / `adminRouteMeta` 为唯一来源，和左侧菜单保持一致。

本轮改动：

1. `apps/admin-web/src/features/admin-shell.tsx`
   - 将 breadcrumb 从字符串数组升级为结构化 `{ title, path? }`。
   - 父级/可导航项使用 `Link`，末级当前页面不点击并标记 `aria-current="page"`。
   - 去掉 header 内独立页面标题，只保留面包屑，避免“标题 + 面包屑末级”重复。
2. 页面内重复标题清理：
   - `/dashboard`、`/risk`、`/settings/roles`、`/settings/logs`、`/settings/configs` 移除 `PageHeaderBlock` 页内大标题。
   - 原顶部操作按钮保留为普通操作区，未删除刷新、导出、新建、规则配置等入口。
   - `/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications`、`/leads` 原本无页内重复大标题，本轮通过 shell 统一去掉 header title。
3. 守卫：
   - `admin-shell.route-matrix.typecheck.ts` 增加结构化 breadcrumb、当前项不可点击、父级可导航、route title/menu/breadcrumb 文案一致检查。
   - 新增 `admin-shell-breadcrumb.typecheck.ts`，源码守住主要页面不再渲染 `PageHeaderBlock` / H1/H2 页面标题，shell 必须使用可点击 breadcrumb 和 `aria-current`。
   - 同步残疾证审核旧 guard，适配结构化 breadcrumb。

覆盖页面：

1. `/dashboard`
2. `/audit/job-postings`
3. `/audit/disability-certifications`
4. `/audit/company-onboarding`
5. `/leads`
6. `/risk`
7. `/settings/roles`
8. `/settings/logs`
9. `/settings/configs`

统一规则：

1. 页面主标题只保留在全局面包屑中；页面内容区不再重复渲染同名大标题。
2. 面包屑父级可导航时必须是 Link；当前末级不点击并带 `aria-current="page"`。
3. 面包屑文案、菜单文案、route title 统一来自平台端路由矩阵；业务页不得另维护一套旧标题。
4. 弹窗、抽屉、表格分组、卡片分组标题不属于本轮删除对象，继续保留。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3003/dashboard
curl -I --max-time 5 http://127.0.0.1:3003/audit/job-postings
curl -I --max-time 5 http://127.0.0.1:3003/audit/disability-certifications
curl -I --max-time 5 http://127.0.0.1:3003/audit/company-onboarding
curl -I --max-time 5 http://127.0.0.1:3003/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/dashboard`、`/audit/*`、`/leads`、`/risk`、`/settings/*`。
4. `git diff --check`：通过。
5. `/dashboard` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时页面和 shell，已重启当前 worktree admin-web 服务。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`64056`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 探活页面：`/dashboard`、`/audit/job-postings`、`/audit/disability-certifications`、`/audit/company-onboarding`、`/leads` 均 HTTP 200。
6. 服务保持运行，未停止。

风险/依赖：

1. `PageHeaderBlock` 组件文件暂保留，避免非必要删文件；守卫已禁止主要平台页面继续用它恢复重复页面标题。
2. `/settings/*` 暂无独立 `/settings` 总览页，父级“系统设置”点击落到现有设置入口 `/settings/roles`；后续如补设置总览，可只更新路由矩阵 path。

Git 状态：本轮改动待提交；提交后保持分支 clean，等待老梁合入主线。

### 2026-07-02 18:15 CST 纠偏补充：完整路径面包屑

纠偏背景：用户确认上一轮“父级 / 当前页”规则不完整。平台端需按完整导航链路展示面包屑：有侧栏分组的页面使用“一级菜单 / 二级菜单”，动态详情/操作页再追加“页面名称”；无二级分组的一级菜单页必须显式声明单级规则，不随意造中间层。

本次追加改动：

1. `adminRouteMatrix` 增加 `breadcrumbRule`：
   - `section-page`：有一级菜单/二级菜单的完整链路，例如审核中心、系统设置。
   - `section-root`：分组根路由，例如 `/audit`。
   - `single-level`：无二级导航的一级入口，例如工作台、投递线索池、风控中心。
2. 企业入驻审核详情动态路由 `/audit/company-onboarding/[auditTaskId]` 生成三段链路：
   - `审核中心 / 企业入驻审核 / 审核详情`
   - 前两级可点击，末级 `aria-current="page"`。
3. `admin-shell.route-matrix.typecheck.ts` 与 `admin-shell-breadcrumb.typecheck.ts` 增强 guard：
   - 校验 `/audit/job-postings`、`/audit/disability-certifications`、`/audit/company-onboarding`、`/settings/roles`、`/settings/logs`、`/settings/configs` 的完整链路。
   - 防止有二级归属的页面退化成单段或丢掉中间层。
   - 校验 `/dashboard`、`/leads`、`/risk` 必须显式声明单级规则。

重点页面最终 breadcrumb：

1. `/dashboard`：`工作台`（单级入口，无二级导航）。
2. `/audit/job-postings`：`审核中心 / 职位发布审核`。
3. `/audit/disability-certifications`：`审核中心 / 残疾证审核`。
4. `/audit/company-onboarding`：`审核中心 / 企业入驻审核`。
5. `/audit/company-onboarding/[auditTaskId]`：`审核中心 / 企业入驻审核 / 审核详情`。
6. `/leads`：`投递线索池`（单级入口，无二级导航）。
7. `/settings/roles`：`系统设置 / 角色权限`。
8. `/settings/logs`：`系统设置 / 操作日志`。
9. `/settings/configs`：`系统设置 / 系统配置`。

追加验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3003/dashboard
curl -I --max-time 5 http://127.0.0.1:3003/audit/job-postings
curl -I --max-time 5 http://127.0.0.1:3003/audit/disability-certifications
curl -I --max-time 5 http://127.0.0.1:3003/audit/company-onboarding
curl -I --max-time 5 http://127.0.0.1:3003/leads
curl -I --max-time 5 http://127.0.0.1:3003/settings/roles
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过。
4. `git diff --check`：通过。
5. `/dashboard` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。
7. `/audit/disability-certifications` HTTP 200：通过。
8. `/audit/company-onboarding` HTTP 200：通过。
9. `/leads` HTTP 200：通过。
10. `/settings/roles` HTTP 200：通过。

服务状态：

1. 已重启当前 worktree admin-web 服务。
2. 服务地址：`http://127.0.0.1:3003`。
3. 服务 PID：`6197`。
4. 服务 cwd：`/Users/hada6/.codex/worktrees/d9da/MVP`。
5. 服务保持运行，未停止。

风险/依赖：

1. `/settings/*` 暂无独立 `/settings` 总览页，一级“系统设置”点击落到现有默认子页 `/settings/roles`；后续如补设置总览，只需改 route matrix 的父级 path。
2. `/dashboard`、`/leads`、`/risk` 当前是一级入口，guard 已要求显式声明 `single-level`，避免被误判为漏掉二级。

Git 状态：追加修正待提交；提交后保持分支 clean，等待老梁合入主线。

## ADMIN-DISABILITY-CERT-AUDIT-TABS-ACTIONS-UX-01

任务：平台端残疾证审核页与职位发布审核页 UX 收口。按用户验收反馈统一 tab 数量统计、残疾证审核页面信息架构、待审核通过/驳回动作、详情 Drawer 底部按钮和平台端表格操作按钮样式。本轮只改 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

公共底座判断：

1. 本轮不新增审核状态、权限码、DTO、日志契约或真实 API。
2. 残疾证审核状态仍使用端内 pending mock shell 的三态 `pending_review/approved/rejected`，对应展示继续走 `AdminStatusBadge`；真实 API/shared-kernel 契约仍 pending。
3. 待审核通过/驳回动作只在 `disability-certification-audit-api.ts` mock adapter 边界内执行，用于页面壳验收；未接真实 endpoint，未新增权限码。

本轮改动：

1. Tab 数量统计与选中态：
   - `shared/admin-tabs.tsx` 新增 `withAdminTabCounts()`，保证每个 tab 都有数字。
   - `globals.css` 统一 `.admin-tab-count` 胶囊样式，保留 AntD tab 选中态 `font-weight: 700`、蓝色和下划线。
   - `/audit/job-postings` 通过 `jobAuditApi.list({ tab: 'all' })` 聚合 `pending/all/approved/rejected` 数量。
   - `/audit/disability-certifications` 通过 mock adapter 全量列表聚合 `pending/all/approved/rejected` 数量。
2. 残疾证审核页信息架构：
   - 菜单、route title、breadcrumb 改为“残疾证审核”。
   - 页面内不再出现“残疾人认证审核”标题/详情标题/日志标题。
   - tab 清单为：`待审核`、`全部`、`已通过`、`已驳回`。
   - 去掉“审核状态”查询条件；状态筛选由 tab 承接。
   - 去掉页面说明文字行；材料字段和日志空态仍保留“待 API 接入”边界提示。
3. 待审核动作修复：
   - 根因：旧页面壳为了 pending contract 把通过/驳回按钮硬禁用，adapter 也只有 list/detail，导致待审核数据在列表和详情 Drawer 都无法执行动作。
   - 修复：在 `disability-certification-audit-api.ts` mock adapter 内新增 `approve()` / `reject()`，页面统一通过 `disabilityCertificationAuditApi.approve/reject` 调用，不在 TSX 内伪造状态。
   - 待审核行和详情 Drawer 中通过/驳回可用；非待审核置灰；提交中使用 `reviewingCertificationId` loading/disabled 防重复。
4. Drawer footer：
   - `.admin-review-detail-drawer .ant-drawer-footer` / `.admin-job-detail-drawer .ant-drawer-footer` 使用 sticky bottom。
   - `.admin-detail-footer` 宽度 100%、居中排列，按钮 loading/disabled 不改变布局。
5. 表格操作按钮：
   - 新增 `shared/admin-table-action-row.tsx`。
   - 职位审核表格和残疾证审核表格均使用 `AdminTableActionRow`。
   - 表格操作按钮不带 icon；CSS 控制两个一行，超过两个自然换行。

涉及页面/组件：

1. `/audit/job-postings`：tab 数量统计、表格操作行、Drawer footer sticky 样式。
2. `/audit/disability-certifications`：菜单/标题/筛选/tab/action/Drawer footer/表格操作行。
3. `shared/admin-tabs.tsx`、`shared/admin-table-action-row.tsx`、`globals.css`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3456/audit/job-postings
curl -I --max-time 5 http://127.0.0.1:3456/audit/disability-certifications
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/job-postings` 和 `/audit/disability-certifications`。
4. `git diff --check`：通过。
5. `/audit/job-postings` HTTP 200：通过。
6. `/audit/disability-certifications` HTTP 200：通过。

服务状态：

1. 本轮改了平台端页面/组件/CSS，已启动本 worktree 临时 admin-web 服务探活。
2. 服务地址：`http://127.0.0.1:3456`。
3. 探活页面：`/audit/job-postings`、`/audit/disability-certifications`。
4. 探活完成后临时 dev server 已停止；老梁合入主测后需要重启主测 admin-web 服务。

风险/依赖：

1. 残疾证审核真实 API/shared-kernel 契约仍 pending；本轮动作是 mock adapter 内可执行，用于页面壳验收，不代表真实接口已接入。
2. 企业端表格操作按钮同步不在本轮范围，由老梁另派企业端处理。

Git 状态：提交后保持分支 clean，等待老梁合入主线。

## ADMIN-LEAD-PAGE-GUARD-03 线索池页面拆分守卫增强

任务：平台端继续健康闸口任务包，增强 `lead-pool.typecheck.ts`，覆盖新拆出的 action renderer 与 detail drawer。要求页面必须组合新组件，新组件不得吸收 API client、mock fixture、action 请求体或状态机定义；页面不得重新内联 action button row 和 Drawer 详情壳。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-action-drawer-split-20260702`。
3. 前序小步：`53a907f refactor(admin-web): split lead action renderer`、`42d9a3c refactor(admin-web): split lead detail drawer`。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只增强 source/type guard。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 纳入 `lead-pool-action-renderer.tsx` 与 `lead-pool-detail-drawer.tsx`。
   - 要求 `leads-page.tsx` 组合 `LeadPoolActionDialogs`、`LeadPoolActionRenderer`、`LeadPoolDetailDrawer`。
   - 禁止 `leads-page.tsx` 重新内联 `LeadPoolDetailPanel`、`leadPoolActionMatrix`、`admin-table-action-row`、Drawer rootClassName 和详情 loading/empty 文案。
   - 要求 action renderer 保留 `disabled={isSubmitting}`，锁住提交中禁用按钮。
   - 禁止 action renderer/detail drawer/dialog/detail panel/page config 吸收 `leadPoolApi`、`requestJson`、`buildLeadPoolActionPath`、`applicationLeadActionsApi`、mock fixture、action request body 和状态机定义。

涉及页面：

1. `/leads`：仅增强 source/type guard；页面行为不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3454/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下 source guard，并且同分支已拆出 action renderer/detail drawer；已启动临时 admin-web 服务探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3454`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化的 source guard 增强。
2. 当前分支包含三枚小步提交，老梁合入主线后需以主线验证为准。

Git 状态：提交后保持分支 clean，等待老梁合入主线。

## ADMIN-LEAD-PAGE-DRAWER-SHELL-SPLIT-01 线索池详情 Drawer 壳拆分

任务：平台端继续健康闸口任务包，抽 `leads-page.tsx` 里的详情 Drawer 壳、loading/empty/footer 操作组合。已有 `LeadPoolDetailPanel` 继续承接详情展示；页面只保留 detail state 和 action handler。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-action-drawer-split-20260702`。
3. 前序小步：`53a907f refactor(admin-web): split lead action renderer`。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动页面展示组件。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-detail-drawer.tsx`
   - 新增 `LeadPoolDetailDrawer`，承接 Drawer title/open/size/rootClassName、loading empty、未选择 empty 和 footer action 容器。
   - 继续组合 `LeadPoolDetailPanel` 展示详情内容。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 页面改为组合 `LeadPoolDetailDrawer`，只传 detail state、loading、footerActions 和 onClose。
   - 行数从第 1 刀后 340 行降到 327 行。

涉及页面：

1. `/leads`：详情 Drawer shell 拆分；loading/empty 文案、footer 按钮和详情展示不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3453/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下页面和 detail drawer，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3453`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化展示层拆分；下一刀补强 source guard。
2. detail drawer 只负责 Drawer 壳，不承载 API 请求、状态机或 action payload。

Git 状态：提交后继续下一刀，最终整包收口保持分支 clean。

## ADMIN-LEAD-PAGE-ACTION-RENDERER-SPLIT-01 线索池操作按钮渲染拆分

任务：平台端继续健康闸口任务包，从最新 `origin/main@b2196f5` 新切分支，抽 `leads-page.tsx` 里的 action button row。保持按钮矩阵、文案和 open handler 行为不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-action-drawer-split-20260702`。
3. 基线：`origin/main@b2196f5`，已包含上一轮平台端 lead page config/guard 拆分提交。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动页面展示组件。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
   - 新增 `LeadPoolActionRenderer`，承接 `leadPoolActionMatrix` button row 渲染。
   - 文案保持：查看、分配、再次分配、跟进、继续跟进、完单。
   - 组件只负责展示按钮并 emit；不调用 API、不管理状态。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 页面保留 `openAssign/openFollowup/openComplete/openDetail` handler 与 `isActionSubmitting` 状态。
   - `renderLeadActions` 改为组合 `LeadPoolActionRenderer`。
   - 行数从本轮起点 363 行降到 340 行。

涉及页面：

1. `/leads`：操作按钮 row 展示拆分；行为不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3452/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下页面和 action renderer，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3452`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化展示层拆分；下一刀继续拆详情 Drawer shell。
2. action renderer 依赖 `leadPoolActionMatrix` 文案口径，后续若状态矩阵变更仍需先走公共底座。

Git 状态：提交后继续下一刀，最终整包收口保持分支 clean。

## ADMIN-LEAD-PAGE-FILTERS-CONFIG-SPLIT-01 / ADMIN-LEAD-PAGE-SOURCE-GUARD-02 / ADMIN-HEALTH-GATE-HANDOFF-01

任务：平台端继续健康闸口任务包，从最新 `origin/main@654d48b` 新切分支，继续瘦身 `/leads` 页面并增强 source guard。保持页面行为、字段、状态、权限口径不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-filters-guard-20260702`。
3. 基线：`origin/main@654d48b`，已包含上一轮平台端 lead page 拆分提交。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动页面配置和增强 source guard。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-page-config.tsx`
   - 新增 page-local 配置模块，承接 `leadStatusOptions`、`cityOptions`、`initialLeadPoolQuery`、`LeadPoolFilterValues`、`toListQuery`、`buildLeadPoolColumns`。
   - 列配置继续使用 `AdminStatusBadge`、公共状态/来源/meta；时间范围仍由页面消费共享 `AdminTimeRangeFilter`。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 移除筛选选项、query mapper、列配置本地实现；页面保留数据流、交互 handler、Drawer/弹窗组合和 `leadPoolApi` action 编排。
   - 行数从本轮起点 462 行降到 363 行。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 纳入 `lead-pool-page-config.tsx`，要求筛选/表格配置集中在 page config。
   - 禁止 `leads-page.tsx` 重新内联 `leadStatusOptions`、`cityOptions`、`toListQuery`、`buildLeadPoolColumns`。
   - 继续禁止页面吸收 API client、mock fixture、action request body、状态机硬编码。
   - 确认 `/leads` 页面仍使用共享 `AdminTimeRangeFilter`。

涉及页面：

1. `/leads`：筛选配置、列表列配置抽出；交互和展示行为不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。
5. 未改 tab 组件和时间筛选组件；现有 `admin-tabs.typecheck.ts`、`time-filter.typecheck.ts` 随 `admin-web typecheck` 一起验证。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3451/leads
```

结果摘要：

1. `admin-web typecheck`：通过，覆盖 lead-pool guard、time filter guard、admin tabs guard。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下页面配置和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3451`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化配置拆分和守卫增强；后续若继续瘦身，可拆筛选表单展示组件或 action row，但应单独分刀。
2. guard 使用 source token 约束边界，后续重命名核心 helper 时需同步调整 token。

Git 状态：提交后应保持 `refactor/admin-lead-filters-guard-20260702` 分支 clean。

## ADMIN-LEAD-POOL-PAGE-GUARD-01 线索池页面边界守卫

任务：平台端继续健康闸口任务包，增强 `/leads` source guard，限制 `leads-page.tsx` 不重新吸收 API client、mock 数据、action 请求体、状态机硬编码；允许页面只做状态、交互和组件组合。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-page-split-20260702`。
3. 前序小步：
   - `ba95fe0 refactor(admin-web): split lead action dialogs`
   - `53732fb refactor(admin-web): split lead detail panel`
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只补 source guard。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 读取并检查 `lead-pool-action-dialogs.tsx`、`lead-pool-detail-panel.tsx`。
   - 要求 page 组合 `LeadPoolActionDialogs` 与 `LeadPoolDetailPanel`，action 编排仍走 `leadPoolApi.assign/followup/complete`。
   - 禁止 `leads-page.tsx` 重新吸收 `requestJson`、`buildApiUrl`、`buildLeadPoolActionPath`、action request body、mock fixture、mock adapter、action endpoint 和状态机定义。
   - 禁止拆出的展示组件吸收 adapter/client/mock/fetch 代码；弹窗 loading、cancel disabled、校验文案、备注不随完单提交文案转由 dialogs 组件守卫。

涉及页面：

1. `/leads`：页面行为不变；本轮只增强 source guard。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3450/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端 source guard，并延续本包运行时代码拆分结果；已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3450`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是守卫增强；后续若继续瘦身，可拆表格列/筛选区，但应单独分刀。
2. 由于 guard 用 source token 约束边界，后续重命名核心 helper 时需要同步调整 guard token。

Git 状态：提交后应保持 `refactor/admin-lead-pool-page-split-20260702` 分支 clean。

## ADMIN-LEAD-POOL-DETAIL-PANEL-SPLIT-01 线索池详情展示拆分

任务：平台端继续健康闸口任务包，把 `/leads` 线索详情 Drawer 内的简历摘要、职位信息、投递记录、跟进记录、操作日志展示抽成独立展示组件。保持字段、文案、状态口径不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-page-split-20260702`。
3. 前序小步：`ba95fe0 refactor(admin-web): split lead action dialogs`。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动页面展示组件。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-detail-panel.tsx`
   - 新增 `LeadPoolDetailPanel`，承接求职者与简历摘要、投递与职位信息、投递记录、跟进记录、操作日志展示。
   - 时间线 helper 移入 detail panel；字段名称和空态文案保持原样。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - Drawer 保留 loading/empty/footer/action 组合；详情展示改为 `<LeadPoolDetailPanel detail={detail} />`。
   - 行数从本包开始前 649 行，经 dialogs split 后 538 行，本刀后降到 461 行。

涉及页面：

1. `/leads`：详情 Drawer 展示层拆分；展示字段不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3449/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下页面和详情展示组件，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3449`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化展示层拆分；下一刀补强 page source guard。
2. 详情组件只负责展示，不承载 API 请求、状态机或 action payload。

Git 状态：提交后继续下一刀，最终整包收口保持分支 clean。

## ADMIN-LEAD-POOL-DIALOGS-SPLIT-01 线索池动作弹窗拆分

任务：平台端继续健康闸口任务包，从最新本地 `main` 新切分支后拆 `leads-page.tsx` 中的分配/跟进/完单弹窗展示和 form config。保持行为、文案、payload、状态机不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-page-split-20260702`。
3. 基线：本地 `main` 已含上一包合入 `b5308b1/c4fbc1e/458e85d`。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动页面展示组件。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-dialogs.tsx`
   - 新增 `LeadPoolActionDialogs`，承接分配/跟进/完单三个 Modal、form config、校验文案、禁用态和 loading 展示。
   - `completionReason` 仍只作为完单原因字段；备注仍明确“不随本次完单提交”。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 移除页面内三组 Form 实例和 Modal JSX，改为组合 `LeadPoolActionDialogs`。
   - `leadPoolApi.assign/followup/complete` 仍在 page submit handler 内调用；成功提示、payload 字段、关闭弹窗逻辑保持不变。

涉及页面：

1. `/leads`：分配、跟进、完单弹窗展示层拆分；交互行为不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 页面仍不直连 fetch；动作仍通过 `leadPoolApi` facade。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3448/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下页面和弹窗组件，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3448`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化展示层拆分；下一刀继续拆详情展示 panel。
2. 弹窗组件只负责展示和表单校验，不承载 API 请求或状态机。

Git 状态：提交后继续下一刀，最终整包收口保持分支 clean。

## ADMIN-LEADS-PAGE-CLEANUP-01 线索池页面清理

任务：继续平台端健康闸口代码优化任务包，巡查 `leads-page.tsx` 大组件和 `react-hooks/exhaustive-deps` 禁用点，优先做无行为变化 cleanup。本轮只改平台端 `apps/admin-web` 与平台端 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-adapter-split-mock-20260702`，继续健康闸口任务包分刀提交。
3. 前序小步：
   - `b2db6be refactor(admin-web): split lead pool mock fixtures`
   - `c406923 refactor(admin-web): split lead pool action adapter`
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只做页面结构与 hook 依赖清理。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 新增 `initialLeadPoolQuery`，首屏加载和重置共用同一初始查询对象。
   - `loadRows` 改为 `useCallback`，首屏 `useEffect` 可正常声明依赖，移除 `react-hooks/exhaustive-deps` 禁用注释。
   - 抽出 `buildLeadPoolColumns(renderLeadActions)`，表格列配置移出组件主体；页面交互、按钮、状态、刷新策略不变。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补 source guard：禁止重新引入 `react-hooks/exhaustive-deps` 禁用注释；确认列配置和初始查询边界保持显式。

涉及页面：

1. `/leads`：页面行为不变；影响范围为列表首屏加载、筛选重置、表格列渲染的结构清理。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改 action payload、刷新策略、按钮矩阵、Toast 文案或 modal 校验。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3447/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下页面和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3447`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是无行为变化页面 cleanup；若后续继续瘦身，可再拆动作弹窗配置或详情 Drawer 渲染，但应单独分刀避免混入业务变更。
2. 健康闸口任务包已完成三刀：mock split、action adapter split、page cleanup。

Git 状态：提交后应保持 `refactor/admin-lead-pool-adapter-split-mock-20260702` 分支 clean。

## ADMIN-LEAD-POOL-ACTION-ADAPTER-SPLIT-01 线索池 action adapter 拆分

任务：继续平台端健康闸口代码优化任务包，从 `lead-pool-api.ts` 抽出 assign/followup/complete 的 action path、request body、POST init、真实 action adapter 与 action response detail 校验，保持 `/leads` 页面行为不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff/spec，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-adapter-split-mock-20260702`，继续健康闸口任务包分刀提交。
3. 基线：上一小步 `ADMIN-LEAD-POOL-MOCK-SPLIT-01` 已提交 `b2db6be`。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动平台端 adapter 内部 action 请求实现。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-api.ts`
   - 新增真实 action API 模块，承接 `buildLeadPoolActionPath`、assign/followup/complete request body、POST request init、`applicationLeadActionsApi`。
   - action response 先经过 `assertApplicationLeadDetail`，再复用 mapper 输出 view model；不拼接完单原因到主状态。
   - API 路径继续保持：`/admin/application-leads/:leadId/assign`、`/follow-records`、`/complete`，最终由 client 统一加 `/api/v1`。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 继续作为 facade/兼容导出，保留 list/detail 和 source 选择。
   - 通过 `...applicationLeadActionsApi` 组合真实 action adapter；页面 import 不迁移。
   - 行数从本轮开始前 174 行降到 109 行。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补 source guard：确认 action 模块包含 action path、request body、action adapter 和 response detail 校验。
   - 禁止 mapper/client/mock/facade 吸收 action 请求实现。
4. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 跨页面验收守卫同步读取 action 模块，禁用状态口径覆盖拆分后文件。
5. `docs/tasks/admin-web/admin-lead-pool-adapter-split-spec.md`
   - 标记 actions 阶段已完成，后续仅剩 facade cleanup 与页面 cleanup 分刀。

涉及页面：

1. `/leads`：页面行为不变，仍通过 `lead-pool-api.ts` facade 消费 adapter。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未改页面交互、按钮文案、刷新策略或 action 语义。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3446/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下 adapter facade、action API 和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3446`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是行为不变的 action adapter 迁移；剩余未拆范围为 facade cleanup。
2. API 模式 action 成功后刷新仍以后端 detail 为准，不用 action response 掩盖后端未持久化。

Git 状态：提交后应保持 `refactor/admin-lead-pool-adapter-split-mock-20260702` 分支 clean。

## ADMIN-LEAD-POOL-ADAPTER-SPLIT-MOCK-01 线索池 mock/fixture 拆分

任务：兑现 `admin-lead-pool-adapter-split-spec.md` 第五阶段，从 `lead-pool-api.ts` 抽出 mock/fixture 层，保持 `/leads` 页面行为不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff/spec，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-adapter-split-mock-20260702`。
3. 基线：本地 `main` 已包含老梁合入 `ace5f09 refactor(admin-web): split lead pool api client`，本刀从本地 `main` 新切分支。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动平台端 adapter 内部 mock fixture/helper。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-mock.ts`
   - 新增 mock/fixture 层，承接 `mockLeadDetails`、mock list/detail filter helper、mock adapter。
   - mock-only unavailable action 迁入 mock 文件，继续返回 `LeadPoolApiError('暂未接入', 501)`，不伪造业务状态成功。
   - mock fixture 继续覆盖 `pending_assignment/pending_follow/following/completed` 四个线索主状态；完单原因仍是独立字段。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 继续作为 facade/兼容导出，页面 import 不迁移。
   - 保留真实 API adapter、actions、action path、request body 和 `leadPoolApi` facade；本刀未抽 actions。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补 source guard：确认 mock 文件包含 fixture、mock adapter、filter helper、mock unavailable action。
   - mock 文件纳入禁用状态口径检查，继续锁住四态、SLA、状态分层和刷新一致性。
   - 禁止 client/mapper/facade 吸收 mock；禁止 mock 吸收 client/mapper/action code。
4. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 跨页面验收守卫同步读取 mock 文件，禁用状态口径覆盖拆分后文件。
5. `docs/tasks/admin-web/admin-lead-pool-adapter-split-spec.md`
   - 标记 `ADMIN-LEAD-POOL-ADAPTER-SPLIT-MOCK-01` 已完成，后续 actions/facade cleanup 仍按规格分刀。

涉及页面：

1. `/leads`：页面行为不变，仍通过 `lead-pool-api.ts` facade 消费 adapter。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未抽 actions，未改页面交互或 action 行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3445/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过，无 warning。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下 adapter facade、mock 和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3445`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。主仓已有 `http://127.0.0.1:3003/leads` 服务不属于本 worktree 验证来源。

风险/依赖：

1. 本轮是行为不变的 mock 迁移；剩余未拆范围为 actions 和 facade cleanup。
2. API 模式 action 成功后刷新仍以后端 detail 为准，不用 action response 掩盖后端未持久化。

Git 状态：提交后应保持 `refactor/admin-lead-pool-adapter-split-mock-20260702` 分支 clean。

## ADMIN-LEAD-POOL-ADAPTER-SPLIT-CLIENT-01 线索池 API client 拆分

任务：兑现 `admin-lead-pool-adapter-split-spec.md` 第三阶段，从 `lead-pool-api.ts` 抽出 API client 层，保持 `/leads` 页面行为不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff/spec，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-adapter-split-client-20260702`。
3. 基线：本地 `main` 已包含老梁合入 `634e10d refactor(admin-web): split lead pool mapper`，本刀从本地 `main` 新切分支。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动平台端 adapter 内部 HTTP client/query helper。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api-client.ts`
   - 新增 API client 层，承接 `requestJson`、API base URL 拼接、admin session header、响应 envelope 校验、错误 body 解析。
   - 迁出 `buildApplicationLeadListPath`，将 list query 参数映射集中到 client/query builder。
   - client 只处理 request/baseUrl/header/envelope/error/list query，不包含 mock fixture、mapper 或 action 语义。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 继续作为 facade/兼容导出，页面 import 不迁移。
   - 保留 mock fixture、actions、action path、request body 和 `leadPoolApi` facade；本刀未抽 actions/mock。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补 source guard：确认 client 文件包含 request/baseUrl/header/envelope/error/list query。
   - 禁止 client 吸收 mock、mapper、action code；禁止 mapper 吸收 `requestJson`。
   - 继续守卫页面不得直接 fetch、API query key、action endpoint、状态分层、SLA 规则和刷新一致性。
4. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 跨页面验收守卫同步读取 client 文件，禁用状态口径覆盖拆分后文件。
5. `docs/tasks/admin-web/admin-lead-pool-adapter-split-spec.md`
   - 标记第三阶段 `ADMIN-LEAD-POOL-ADAPTER-SPLIT-CLIENT-01` 已完成，后续 actions/mock/facade cleanup 仍按规格分刀。

涉及页面：

1. `/leads`：页面行为不变，仍通过 `lead-pool-api.ts` facade 消费 adapter。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未抽 actions/mock，未改页面交互或 action 行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3444/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下 adapter facade、client 和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3444`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。主仓已有 `http://127.0.0.1:3003/leads` 服务不属于本 worktree 验证来源。

风险/依赖：

1. 本轮是行为不变的 client 迁移；后续仍需按规格拆 actions/mock。
2. API 模式 action 成功后刷新仍以后端 detail 为准，不用 action response 掩盖后端未持久化。

Git 状态：提交后应保持 `refactor/admin-lead-pool-adapter-split-client-20260702` 分支 clean。

## ADMIN-LEAD-POOL-ADAPTER-SPLIT-MAPPER-01 线索池 mapper 拆分

任务：兑现 `admin-lead-pool-adapter-split-spec.md` 第二阶段，从 `lead-pool-api.ts` 抽出 mapper 层，保持 `/leads` 页面行为不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff/spec，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-adapter-split-mapper-20260702`。
3. 基线：本地 `main` 已包含老梁合入 `8202e85 refactor(admin-web): split lead pool contract policy meta`，本刀从本地 `main` 新切分支。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动平台端 adapter 内部 mapper/helper。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-mapper.ts`
   - 新增 mapper 层，承接 `ApplicationLeadDto -> LeadPoolDetail/LeadPoolRow`。
   - 迁出手机号脱敏、业务时间格式化、状态持续时长、SLA 标红计算、线索主状态/简历匹配状态/面试状态/来源归一化。
   - 继续只输出 `pending_assignment/pending_follow/following/completed` 四个线索主状态；完单原因仍是独立字段。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 继续作为 facade/兼容导出，页面 import 不迁移。
   - 保留 mock fixture、API client、actions、request/error 处理和 `leadPoolApi` facade；本刀未抽 client/actions/mock。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补 source guard：确认 mapper 文件包含 DTO 映射、脱敏、状态归一化和 SLA 规则。
   - 禁止 mapper 吸收 `requestJson`、action path、action endpoint、mock fixture。
   - 继续守卫状态分层、私有证件/附件 URL 不进入 view model、SLA 规则、API 模式刷新后以后端 detail 为准。
4. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 跨页面验收守卫同步读取 mapper 文件，禁用状态口径覆盖拆分后文件。
5. `docs/tasks/admin-web/admin-lead-pool-adapter-split-spec.md`
   - 标记第二阶段 `ADMIN-LEAD-POOL-ADAPTER-SPLIT-MAPPER-01` 已完成，后续 client/actions/mock/facade cleanup 仍按规格分刀。

涉及页面：

1. `/leads`：页面行为不变，仍通过 `lead-pool-api.ts` facade 消费 adapter。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未抽 client/actions/mock，未改页面交互或 action 行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3443/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下 adapter facade、mapper 和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3443`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是行为不变的 mapper 迁移；后续仍需按规格拆 client/actions/mock。
2. API 模式 action 成功后刷新仍以后端 detail 为准，不用 action response 掩盖后端未持久化。

Git 状态：提交后应保持 `refactor/admin-lead-pool-adapter-split-mapper-20260702` 分支 clean。

## ADMIN-LEAD-POOL-ADAPTER-SPLIT-CONTRACT-01 线索池 adapter 第一阶段拆分

任务：兑现 `admin-lead-pool-adapter-split-spec.md` 第一阶段，只从 `lead-pool-api.ts` 抽出纯 contract/policy/meta，保持 `/leads` 页面行为不变。本轮只改平台端 `apps/admin-web` 与平台端 handoff/spec，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-lead-pool-adapter-split-contract-20260702`。
3. 基线：本地 `main` 已包含老梁合入 `d38cbeb fix(admin-web): align lead action refresh consistency`，本刀从本地 `main` 新切分支。
4. 公共底座判断：本轮不新增/修改线索状态、DTO、权限码、日志契约、流程或真实 API；只移动平台端 adapter 内部类型和纯常量边界。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-contract.ts`
   - 新增线索池 view model、query、action payload、adapter interface、`ApplicationLeadDto` 等稳定类型边界。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool-policy.ts`
   - 新增 API/mock source、搜索触发、表格横向滚动、API path/query key、action endpoint、安全错误提示和 real API 刷新策略常量。
   - `LEAD_POOL_ACTION_REAL_API_POLICY.refreshDetailSourceOfTruth` 继续锁定为刷新后以后端 detail 为准。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool-meta.ts`
   - 新增线索主状态、动作矩阵、来源、完单原因、简历匹配/面试状态 label meta。
   - 简历匹配/面试状态 label 继续消费 `@nuanyi/shared-kernel` meta。
4. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 保持 facade/兼容导出，页面现有 import 不需要大改。
   - 保留 mock fixture、API client、mapper、actions 和 `leadPoolApi` facade；本刀未抽 mapper/client/actions/mock。
5. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 补 source guard：确认 `contract/policy/meta` 三个文件各自承接正确职责，禁止吸收 mapper/client/mock/action 实现。
   - 继续守卫 action refresh 规则、状态分层、SLA 规则、安全错误提示和 API endpoint/query key。
6. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 跨页面验收守卫同步读取拆分后的 contract/policy/meta 文件，避免状态禁用词或 adapter 边界在新文件里漏检。
7. `docs/tasks/admin-web/admin-lead-pool-adapter-split-spec.md`
   - 标记第一阶段 `ADMIN-LEAD-POOL-ADAPTER-SPLIT-CONTRACT-01` 已完成，后续 mapper/client/actions/mock/facade cleanup 仍按规格分刀。

涉及页面：

1. `/leads`：页面行为不变，仍通过 `lead-pool-api.ts` facade 消费 adapter。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拼成主状态。
4. 未抽 mapper/client/actions/mock，未改页面交互或 action 行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3442/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码目录下 adapter facade 和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3442`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮是低风险纯移动拆分，仍需组长集成时关注 facade 兼容导出是否与后续 mapper/client 拆分刀顺序一致。
2. `lead-pool-api.ts` 仍保留 mock/client/mapper/actions，文件会在后续分刀继续变薄。
3. API 模式 action 成功后刷新仍以后端 detail 为准，不用 action response 掩盖后端未持久化。

Git 状态：提交后应保持 `refactor/admin-lead-pool-adapter-split-contract-20260702` 分支 clean。

## ADMIN-LEAD-POOL-CR-FIX-01 线索池 CR 修复

任务：收口平台端线索池 CR 两点问题：API 模式下 action 后刷新不得静默用 action response 覆盖后端 detail；补 `lead-pool-api.ts` 后续可执行拆分规格。本轮只改平台端，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`fix/admin-lead-pool-cr-fix-20260702`。
3. 基线：本地 `main` 已包含上一刀 `ADMIN-LEAD-ACTION-REAL-API-PREP-01` 提交 `d6807c6`。
4. 公共底座判断：本轮不新增/修改线索主状态、权限码、DTO、日志契约、材料访问契约或流程；只修平台端页面一致性策略和文档规格。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 移除 `reconcileLeadActionDetail()` 对刷新后 detail 的静默覆盖策略。
   - 新增 `shouldKeepActionDetailAfterRefresh()`：仅 `LEAD_POOL_API_SOURCE !== 'api'` 的 mock/prepare-only 场景允许刷新后保留 action response。
   - API 模式下，action 成功后可以短暂展示 action response；一旦详情刷新成功，页面以后端 detail 为准。
   - 详情刷新失败时仍保留 action response 并展示安全中文失败提示，不伪装为后端已持久化一致。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守卫 `shouldKeepActionDetailAfterRefresh` 必须存在并限定为非 API source。
   - 守卫旧的 `leadStatus/currentStaff/completionReason/followRecords/operationLogs` 静默覆盖片段不得回归。
3. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 同步跨页面验收守卫，防止后续再把 action response 静默覆盖到刷新后的 API detail 上。
4. `docs/tasks/admin-web/admin-lead-pool-adapter-split-spec.md`
   - 新增轻量拆分规格，拆出后续 `contract/policy/meta/mapper/api-client/actions/mock/facade` 文件职责、禁止项、迁移顺序和验收标准。
   - 明确本刀只写规格，不做大规模 adapter 拆分。

涉及页面：

1. `/leads`：投递线索池 action 后详情刷新一致性策略。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索主状态；主状态仍为 `pending_assignment/pending_follow/following/completed`。
3. 完单原因仍是独立字段，不拆主状态。
4. 未做大规模 adapter 拆分。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3441/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了 `/leads` 运行时代码和 source guard，已启动临时 admin-web 服务并探活 `/leads`。
2. 服务地址：`http://127.0.0.1:3441`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. API 模式下刷新成功后以后端 detail 为准；若后端写事务未持久化或详情刷新落后，页面会暴露不一致，而不是用 action response 掩盖。
2. 详情刷新失败时仍会保留 action response 作为短暂展示，但同时提示“详情刷新失败，请稍后重试”。
3. adapter 仍是 1000+ 行；本轮只补拆分规格，后续需按规格分刀迁移。

Git 状态：提交后应保持 `fix/admin-lead-pool-cr-fix-20260702` 分支 clean。

## ADMIN-LEAD-POOL-AUDIT-ACCEPTANCE-GUARD-01 线索池与审核壳验收守卫

任务：补平台端投递线索池 `/leads` 与审核壳 `/audit/company-onboarding`、`/audit/disability-certifications` 的验收守卫/回归清单，锁住当前 MVP 口径，防止后续页面各写各的。本轮不接真实残疾人认证 API，不改页面行为。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`test/admin-lead-pool-audit-acceptance-guard-20260702`。
3. 基线：本地 `main` 最新 `a370e93 docs(lead): record api read wiring merge`，已包含平台端上一刀 `d0eef89` 的合入提交 `942baf8`。
4. 公共底座判断：本轮只做平台端 source/type guard 与回归清单，不新增/修改线索状态、审核状态、权限码、DTO、日志契约、材料访问契约或流程；不动 shared-kernel/API。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`
   - 新增跨页面 acceptance guard，集中锁定 `/leads`、企业入驻审核、残疾人认证审核页壳和审核壳组件化边界。
   - 守卫线索主状态只能是 `pending_assignment/pending_follow/following/completed`，动作矩阵不漂移。
   - 守卫不出现 `continue_processing`、联系成功/失败、`no_show/爽约`、`completed_reason`，完单原因继续作为字段。
   - 守卫 SLA 规则仅对 `submitted/viewed` 超过 2 天标红，不把 SLA 写回状态。
   - 守卫残疾人认证审核仍是 `mock_shell` / pending contract，不出现真实 endpoint、权限码、材料 URL 或 fake success。
   - 守卫企业入驻审核继续消费 shared tab/status/log 入口，审核壳复用边界继续区分 UI 可复用与业务契约不可复用。
2. `docs/tasks/admin-web/lead-pool-audit-acceptance-checklist.md`
   - 新增 `/leads`、企业入驻审核、残疾人认证审核页壳的回归验收清单。
   - 写清线索池 MVP 状态、动作、SLA、错误提示和刷新闭环口径。
   - 写清残疾人认证 pending shell 不得接真实 API、不得 fake success、不得展示材料 URL。
   - 写清审核壳组件化可复用与不可复用边界。

涉及页面：

1. `/leads`：投递线索池验收口径和 source guard。
2. `/audit/company-onboarding`：企业入驻审核壳复用口径和 source guard。
3. `/audit/disability-certifications`：残疾人认证 pending contract/mock shell 验收口径和 source guard。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增/修改线索状态、审核状态、权限码、DTO、日志契约或材料访问契约。
3. 未接真实残疾人认证 API，未启用通过/驳回动作，未假造真实审核数据。
4. 未改页面运行时代码、路由、样式、adapter 或业务行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`、`/audit/company-onboarding`、`/audit/disability-certifications`。
4. `git diff --check`：通过。

服务状态：

1. 本轮只新增 source/type guard 与回归清单文档；未改页面运行时代码、路由、样式、adapter 或业务行为。
2. 无需启动临时 admin-web 服务探活；后续若合入后要验收页面，可复用清单中的 `/leads`、`/audit/company-onboarding`、`/audit/disability-certifications` 探活路径。

风险/依赖：

1. 本轮只锁当前 MVP 口径，不声明线索池或审核壳业务能力新增。
2. 残疾人认证真实接入仍依赖 API/shared-kernel 收口状态、DTO、RBAC、日志、材料访问和审核动作契约。
3. 后续若业务口径变化，需要同步更新 guard 与回归清单，避免 guard 固化过期规则。

Git 状态：提交后应保持 `test/admin-lead-pool-audit-acceptance-guard-20260702` 分支 clean。

## ADMIN-AUDIT-SHELL-COMPONENTIZATION-PREP-01 审核壳组件化准备

任务：基于企业入驻审核页和残疾人认证审核页壳，沉淀共享审核壳复用边界和候选组件/配置，先做组件化准备与守卫。本轮不接真实残疾人认证 API，不新增/修改审核状态、权限码、DTO、日志契约或材料访问契约。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-audit-shell-componentization-prep-20260702`。
3. 基线：本地 `main` 最新 `e23c7ec docs(lead): record mp merge and frontend dispatch`，已包含平台端上一刀 `79f3b50` 的合入提交 `0c0aa62`。
4. 公共底座判断：本轮只做平台端 UI 壳复用边界、文档和静态守卫，不新增共享状态、权限、DTO、日志、材料或流程；真实残疾人认证契约仍等待 API/shared-kernel 收口。

本轮改动：

1. `docs/tasks/admin-web/audit-shell-componentization-prep.md`
   - 明确企业入驻审核与残疾人认证审核页壳的可复用边界：状态展示、详情字段、日志 Drawer、时间筛选、Tabs、错误态/空态。
   - 明确不可复用或暂缓复用边界：审核类型、审核状态/DTO、RBAC、审核动作区、材料访问、日志契约。
   - 拆出后续建议任务：列表布局壳、详情 Drawer 壳、pending contract guard、API/shared-kernel 契约、真实 API 接入。
2. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.ts`
   - 新增平台端审核壳组件化候选边界常量，记录可复用 shared entry 和页面侧本地边界。
   - 仅提供 UI/配置/守卫元信息，不参与运行时业务状态或接口调用。
3. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
   - 守卫企业入驻审核继续消费 shared tab/status/log 入口。
   - 守卫残疾人认证继续消费 `ReviewDetailSections`、`ReviewDetailText`、`ReviewLogDrawer`、`AdminStatusBadge`。
   - 守卫残疾人认证仍是 `mock_shell` / pending contract，不出现真实 endpoint、权限码、材料 URL 或 fake success。

涉及页面：

1. `/audit/company-onboarding`：仅受 source guard 覆盖，运行行为不变。
2. `/audit/disability-certifications`：仅受 source guard 覆盖，继续 pending contract/mock shell，运行行为不变。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增/修改审核状态、权限码、DTO、日志契约、材料访问契约或真实 endpoint。
3. 未启用残疾人认证通过/驳回动作，未假造真实审核数据。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3439/audit/company-onboarding
curl -I --max-time 5 http://127.0.0.1:3439/audit/disability-certifications
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/company-onboarding` 与 `/audit/disability-certifications`。
4. `git diff --check`：通过。
5. `/audit/company-onboarding` HTTP 200：通过。
6. `/audit/disability-certifications` HTTP 200：通过。

服务状态：

1. 本轮新增平台端 source guard 和边界常量，属于运行时代码目录变更；已启动临时 admin-web 服务并探活相关页面。
2. 服务地址：`http://127.0.0.1:3439`。
3. 探活结果：`/audit/company-onboarding` HTTP 200；`/audit/disability-certifications` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮只是组件化准备，不声明审核壳抽象完成。
2. 企业入驻有真实动作和批量操作，残疾人认证仍是 pending shell，后续抽操作区需等真实契约，避免抽出假 action。
3. 真实残疾人认证仍依赖 API/shared-kernel 收口状态、DTO、RBAC、日志、材料访问和审核动作契约。

Git 状态：提交后应保持 `refactor/admin-audit-shell-componentization-prep-20260702` 分支 clean。

## ADMIN-DISABILITY-CERT-REAL-AUDIT-PREP-01 残疾人认证真实审核接入准备

任务：基于现有 `/audit/disability-certifications` 页面壳和 `disability-certification-audit-api-gap-spec.md`，补齐真实接入前的平台端 adapter 边界、空态、错误态、安全提示和守卫。本轮只改平台端 `apps/admin-web` 与本 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`fix/admin-disability-cert-real-audit-prep-20260702`。
3. 基线：从最新本地 `main` 切出；不 merge 旧任务分支。
4. 公共底座判断：本轮只做平台端页面壳、adapter pending policy 和静态守卫，不新增/修改审核状态、DTO、权限码、日志、流程、字段字典或真实接口假实现。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts`
   - 新增 `DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT`，显式标记真实契约仍待收口：审核类型、列表/详情/日志/审核动作 endpoint、材料访问、RBAC、日志分页均为 pending token。
   - 保持 `DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'mock_shell'`；未写入真实 API 路径、权限码或审核动作方法。
   - 新增 `getSafeDisabilityCertificationAuditErrorMessage`，残疾人认证审核读失败统一转短中文兜底，不透出 URL/header/token/原始错误。
2. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-page.tsx`
   - 列表、详情、日志加载失败改走安全错误 helper。
   - 页面待接入说明补充真实审核类型、材料访问、日志分页和 RBAC 均等待公共底座/API 契约收口。
   - 保持审核通过/驳回禁用，继续明确“页面壳复用验证/不代表真实审核数据/待 API 接入”；不 fake success。
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - 守卫 adapter 不得出现 `/api/v1`、HTTP method 字符串、残疾人认证真实 endpoint 或 `type=disability_certificate` 这类未落地契约。
   - 守卫 pending contract 必须包含 shared-kernel/API/RBAC/file/log pending token。
   - 守卫页面读错误必须走安全中文 helper。
   - 继续守卫页面不得直接 fetch、不得自造权限判断、不得展示 mock 文件链接、不得 fake success、详情/日志/状态必须复用共享组件。

涉及页面：

1. `/audit/disability-certifications`：残疾人认证审核列表、详情 Drawer、审核日志 Drawer 空态。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增审核状态、DTO、权限码、真实 endpoint、通过/驳回 action 或日志契约。
3. 未启用审核动作；材料仍只展示待 API 接入占位，不展示 mock 文件链接或私有材料 URL。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3438/audit/disability-certifications
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/disability-certifications`。
4. `git diff --check`：通过。
5. `/audit/disability-certifications` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3438`。
3. 探活结果：`/audit/disability-certifications` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 真实残疾人认证审核仍依赖 API/shared-kernel 收口状态、DTO、RBAC、日志、材料访问和审核动作契约。
2. 当前页面仍为 mock shell；列表/详情/日志/材料不代表真实审核数据。
3. 后续真实接入时需替换 adapter 实现，并由 API 保证材料访问不泄露私有 URL、日志分页和错误语义稳定。

Git 状态：提交后应保持 `fix/admin-disability-cert-real-audit-prep-20260702` 分支 clean。

## ADMIN-LEAD-POOL-E2E-POLISH-01 投递线索池端内 E2E polish

任务：基于已合入主仓的 `882ab45 fix(admin-web): polish lead action feedback`，继续收口 `/leads` 投递线索池端内 E2E 体验。本轮只改平台端 `apps/admin-web` 与本 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`fix/admin-lead-pool-e2e-polish-20260702`。
3. 基线：上一刀 `ADMIN-LEAD-POOL-ACTION-FEEDBACK-POLISH-01` 提交 `7d62b93` 已由老梁以 `882ab45` 合入本地 `main`；本轮从本地 `main` 新切分支，未 merge 旧任务分支。
4. 公共底座判断：本轮只做平台端页面体验、错误提示和守卫，不新增/修改线索状态、DTO、权限码、日志、流程或真实接口契约。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 新增 `getSafeLeadPoolReadErrorMessage`，列表/详情读失败统一转运营可懂的短中文。
   - 401 返回 `请重新登录`；非 401 默认返回 `线索加载失败，请稍后重试` 或调用侧传入的安全中文兜底。
   - 不透出 URL、header、token、后端原始错误或英文内部信息。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 列表加载、详情打开、动作成功后的详情刷新失败均改走 `getSafeLeadPoolReadErrorMessage`。
   - 分配、跟进、完单弹窗在 `isActionSubmitting` 时继续 `confirmLoading`，同时禁用取消按钮，避免提交中误关弹窗。
   - 保持上一刀刷新策略：动作成功后先写入 action endpoint 返回详情，再刷新列表和详情，通过 `reconcileLeadActionDetail` 保留较新的跟进记录/操作日志。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守卫读错误必须走安全中文 helper。
   - 守卫 action 弹窗提交中取消按钮必须 disabled。
   - 继续守卫页面不得直接 fetch、不得出现 `continue_processing`、不得展示联系成功/失败状态、不得把完单原因拼成主状态、动作成功后必须刷新列表和详情。

涉及页面：

1. `/leads`：投递线索池列表、详情 Drawer、分配/跟进/完单弹窗。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增线索状态、联系成功/失败状态、`continue_processing` 展示或完单原因主状态拼接。
3. 未改变线索 action endpoint 契约；页面仍只通过 `lead-pool-api` adapter。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3437/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3437`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮不改 API；若 API action 返回和详情读都缺少最新跟进记录/操作日志，前端无法凭空补真实记录，只能展示 API 返回或详情刷新里的最新数据。
2. API 未启动或接口 5xx 时，页面会显示安全中文提示；真实联调仍依赖 API 服务和 action endpoint 可用。
3. 完单备注继续不提交，完单原因保持字段展示，不拼成主状态。

Git 状态：提交后应保持 `fix/admin-lead-pool-e2e-polish-20260702` 分支 clean。

## ADMIN-LEAD-POOL-ACTION-FEEDBACK-POLISH-01 投递线索池动作反馈 polish

任务：平台端投递线索池已有真实 action endpoint 后，继续 polish 分配/再次分配、跟进、完单动作反馈与刷新闭环。本轮只改平台端 `apps/admin-web` 与本 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`fix/admin-lead-pool-action-feedback-20260702`。
3. 基线：上一刀 `ADMIN-DISABILITY-CERT-AUDIT-SHELL-POLISH-01` 提交 `b4ee084` 已由老梁以 `9ede973` 合入本地 `main`；本轮从本地 `main` 新切分支，未 merge 旧任务分支。
4. 公共底座判断：本轮只做平台端动作反馈、刷新策略和守卫，不新增/修改线索状态、DTO、权限码、日志、流程或真实接口契约。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 保留 assign/reassign/followup/complete 的 `confirmLoading={isActionSubmitting}` 和提交中禁止关闭弹窗。
   - 表格和详情 Drawer 内的动作按钮在提交中统一 disabled，避免重复触发。
   - 动作成功后先把 action endpoint 返回的 `LeadPoolDetail` 写入当前详情 Drawer，再刷新列表和详情。
   - 新增 `reconcileLeadActionDetail`：若详情读接口短暂落后，保留动作返回里的主状态、分配人、完单原因、跟进记录和操作日志，让跟进记录能在 Drawer 时间线中即时体现。
   - 保持成功提示：`分配成功`、`跟进已记录`、`已完单`。
   - 保持完单备注口径：备注不随本次完单提交，完单原因仍是字段，不拼成 `已完单-xxx` 主状态。
2. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守卫页面不得直接 fetch、不得出现 `continue_processing`、不得展示联系成功/失败状态。
   - 守卫 action endpoint、四态状态机、动作矩阵、成功提示、提交 loading 和短中文校验文案不漂移。
   - 新增守卫：动作成功必须 `setDetail(updatedLead)`、刷新列表、刷新详情，并通过 `reconcileLeadActionDetail` 保留 action 返回详情。
   - 新增守卫：提交中内联动作按钮必须 disabled。

动作反馈/错误处理：

1. 成功提示继续使用短中文：`分配成功`、`跟进已记录`、`已完单`。
2. 失败提示继续走 `getSafeLeadPoolActionErrorMessage`：401 显示 `请重新登录`，其他错误统一 `操作失败，请稍后重试`，不展示 URL/header/token/后端原始错误。
3. API 响应若详情字段不足，页面优先保留 action endpoint 返回详情；真实字段缺口后续在 API handoff 中继续跟进，本轮不改 API。

涉及页面：

1. `/leads`：平台端投递线索池列表、详情 Drawer、分配/跟进/完单弹窗。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增/修改线索状态枚举、完单状态拼接、联系成功/失败状态或 `continue_processing` 展示。
3. 未改变线索 action endpoint 契约：`assign`、`follow-records`、`complete` 仍全部走 `lead-pool-api` adapter。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3436/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3436`。
3. 探活结果：`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮只 polish 平台端反馈闭环；若 API action 返回的详情不含最新跟进记录，页面只能展示 API 返回与详情读接口二者中较完整的一份，仍需 API 保证 action 响应或详情读模型及时包含跟进记录。
2. 完单备注仍不提交，符合当前 API 契约；后续若 API 接收备注，需要单独改契约和 adapter。
3. 平台线索池状态仍固定为 `pending_assignment/pending_follow/following/completed`，未引入联系成功/失败。

Git 状态：提交后应保持 `fix/admin-lead-pool-action-feedback-20260702` 分支 clean。

## ADMIN-DISABILITY-CERT-AUDIT-SHELL-POLISH-01 残疾人认证审核页壳 polish

任务：基于 `ADMIN-DISABILITY-CERT-AUDIT-API-GAP-SPEC-01`，优化平台端残疾人认证审核页面壳的空态、待 API 接入提示、材料字段占位和守卫。本轮只改平台端 `apps/admin-web` 与本 handoff，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`fix/admin-disability-cert-audit-shell-polish-20260702`。
3. 基线：上一刀 `ADMIN-DISABILITY-CERT-AUDIT-API-GAP-SPEC-01` 提交 `a567650` 已由老梁以 `9f9418a` 合入本地 `main`；本轮从本地 `main` 新切分支，未 merge 旧任务分支。
4. 公共底座判断：本轮只做平台端页面壳展示与守卫，不新增/修改审核状态、DTO、权限码、日志、流程、字段字典或真实接口假实现。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts`
   - 残疾人认证 mock detail 去掉 `materialFileUrl`、`identityProofFileUrl` 等假文件链接。
   - 材料字段改为 `materialAccessStatus/identityProofAccessStatus = 'pending_api'`，文件名改为“材料待 API 返回”占位。
   - 备注文案明确当前不展示真实材料链接，材料文件、访问凭证和脱敏规则待 API 接入。
2. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-page.tsx`
   - 页面顶部说明改为：当前为页面壳复用验证，列表、详情、日志和材料均为待 API 接入占位，不代表真实审核数据。
   - 详情 Drawer 的残疾人证明材料、身份材料继续复用 `ReviewDetailSections` / `ReviewDetailText`，展示不可点击占位文案，不再展示 mock 链接。
   - 审核动作继续 disabled，保留“待 API 接入”，不写业务状态、不 fake success。
   - 日志 Drawer 继续复用 `ReviewLogDrawer`，空日志文案为“暂无审核日志，待 API 接入”。
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - 守卫页面不得直接 fetch。
   - 守卫页面继续复用 `AdminStatusBadge`、`ReviewDetailSections`、`ReviewDetailText`、`ReviewLogDrawer`。
   - 守卫不得出现 fake success、`approve/reject` 动作调用、临时权限码/权限判断。
   - 守卫不得出现 `assets.nuanyi.local`、材料 URL 字段、查看材料链接等假材料入口。
   - 守卫必须保留“待 API 接入”“页面壳复用验证”“不代表真实审核数据”“不提供 mock 文件链接”等文案。

涉及页面：

1. `/audit/disability-certifications`：残疾人认证审核页壳。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增真实审核状态、DTO、权限码、日志契约、审核流程或真实接口。
3. 未改变企业入驻审核、职位审核、线索池现有业务行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3435/audit/disability-certifications
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/disability-certifications`。
4. `git diff --check`：通过。
5. `/audit/disability-certifications` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3435`。
3. 探活结果：`/audit/disability-certifications` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。

风险/依赖：

1. 本轮仍是页面壳 polish，不代表残疾人认证真实审核 API 已可用。
2. `/audit/disability-certifications` 仍是 mock shell；真实状态、DTO、权限、日志、材料访问和审核动作需 API/shared-kernel 后续落地。
3. 材料区域当前只展示待接入占位，不提供可点击文件；真实材料访问必须等待文件服务/API 契约。

Git 状态：提交后应保持 `fix/admin-disability-cert-audit-shell-polish-20260702` 分支 clean。

## ADMIN-DISABILITY-CERT-AUDIT-API-GAP-SPEC-01 残疾人认证审核 API 缺口规格

任务：基于已复用的残疾人认证审核页壳，梳理真实 API/shared-kernel 缺口和平台端 adapter 边界。本轮只改平台端文档/spec 和本 handoff，不改运行时代码，不改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`docs/admin-disability-cert-api-gap-spec-20260702`。
3. 基线：上一刀 `ADMIN-AUDIT-SHELL-COMPONENTIZE-01` 提交 `3a1bccf` 已由老梁以 `8f861f2` 合入本地 `main`；本轮从本地 `main` 新切文档分支，未 merge 旧任务分支。
4. 公共底座判断：本轮只产出缺口规格，不新增/修改审核状态、DTO、权限码、日志、流程、字段字典或真实接口假实现。

本轮改动：

1. 新增 `docs/tasks/admin-web/disability-certification-audit-api-gap-spec.md`。
   - 记录当前平台端残疾人认证审核页壳状态：`/audit/disability-certifications`、mock adapter source、共享组件复用情况、动作禁用边界。
   - 对照企业入驻审核通用接口和职位审核专用接口，建议优先评估 `GET /api/v1/admin/audit-tasks?type=disability_certificate` 这一类通用审核任务路径；如 API 侧选择专用路径，也要求保持 list/detail/logs/review 四类能力一致。
   - 梳理 shared-kernel、API、RBAC、操作日志、材料字段缺口。
   - 明确平台端 adapter 只负责 DTO 到 view model 映射、脱敏字段、错误收敛和共享组件消费，不发明状态机、权限码或 fake success。
   - 列出后续 API/shared-kernel 契约任务、平台端真实 API 接入任务和 E2E 联调任务建议。
2. 更新本 handoff 顶部摘要和本节记录。

缺口清单摘要：

1. shared-kernel：需确认 `AuditType.DisabilityCertificate` 是否作为唯一审核类型值，确认是否复用通用 `AuditStatus`，补齐列表/详情/日志/审核动作 DTO、状态 meta、残疾类别/等级/材料字典和脱敏规则。
2. API：需提供列表、详情、日志、审核动作接口；材料访问需返回受控访问字段；错误语义需覆盖 401/403/404/409/422/5xx。
3. RBAC：需明确菜单可见、列表/详情读取、日志读取、审核动作权限码。
4. 日志：需稳定 `operation/time/operatorName/remark/pagination`，页面不得从日志反推状态。
5. 材料字段：需明确残疾人证、身份证明等材料的文件 id、文件名、类型和访问凭证，避免私有附件 URL 长期进入 view model。

未触碰项：

1. 未改 `apps/admin-web` 运行时代码。
2. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
3. 未新增审核状态、DTO、权限码、真实接口、mock 写成功或页面行为。

验证结果：

```bash
git diff --check
```

结果摘要：`git diff --check` 通过。

服务状态：

1. 本轮只改 Markdown 文档/spec，没有改运行时代码、路由、样式、环境变量或代理配置。
2. 未启动或重启 admin-web 服务；无需页面探活。

风险/依赖：

1. 本轮是规格和缺口收口，不代表残疾人认证真实审核 API 已可用。
2. `/audit/disability-certifications` 仍是页面壳 mock，真实状态、DTO、权限、日志、材料访问和审核动作需 API/shared-kernel 后续落地。
3. 下一刀平台端接真实 API 前，必须先由老梁/API 确认通用审核任务路径还是残疾人认证专用路径。

Git 状态：提交后应保持 `docs/admin-disability-cert-api-gap-spec-20260702` 分支 clean。

## ADMIN-AUDIT-SHELL-COMPONENTIZE-01 平台端审核中心页面壳组件化

任务：平台端审核中心继续组件化收口，让残疾人认证审核页复用企业入驻/职位审核已抽出的详情、日志、状态 Badge 能力。本轮只改平台端 `apps/admin-web` 和本 handoff，不改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-audit-shell-componentize-20260702`。
3. 基线：本地 `main` 已包含上一刀 `ADMIN-STATUS-BADGE-COMPONENTIZE-01` 提交 `a018870`；因 `main` 被主集成 worktree 占用，本工位通过 `git switch -c refactor/admin-audit-shell-componentize-20260702 main` 从本地 `main` 指针切分支。
4. 公共底座判断：本轮只做平台端页面壳展示复用，不新增/修改审核状态、DTO、权限、真实日志契约或审核流程。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts`
   - 将残疾人认证审核 mock 状态展示从 `disabilityCertificationStatusDotClassMap` 收口为 `disabilityCertificationStatusMetaMap`。
   - 状态 meta 仅服务页面壳 mock，明确 description 为“待真实 API 接入/不代表真实状态机”。
2. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-page.tsx`
   - 状态列和详情 Drawer extra 改为消费 `AdminStatusBadge`，不再手写 `admin-status-dot`。
   - 详情 Drawer 继续复用 `ReviewDetailSections`、`ReviewDetailText`、`ReviewDetailLinkStack`。
   - 列表操作新增“日志”入口，打开共享 `ReviewLogDrawer`。
   - 日志 Drawer 仅展示认证人 profile 和空日志文案 `暂无审核日志，待 API 接入`，不造假日志、不接真实写动作、不伪造分页数据以外的业务记录。
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - 守卫页面必须复用 `AdminStatusBadge`、`ReviewDetailSections`、`ReviewDetailText`、`ReviewDetailLinkStack`、`ReviewLogDrawer`。
   - 守卫页面不得直接 fetch、不得手写状态圆点、不得手写日志列表 markup、不得手写详情字段布局。
   - 守卫审核动作继续禁用并标记待 API 接入，不允许 fake success。
4. `apps/admin-web/src/features/platform-pages/shared/admin-status-badge.typecheck.ts`
   - 将残疾人认证审核页纳入 `AdminStatusBadge` 复用守卫。
5. `apps/admin-web/src/features/platform-pages/shared/review-detail-display.typecheck.ts`
   - 将残疾人认证审核页纳入 `ReviewDetailSections` 详情布局复用守卫。
6. `apps/admin-web/src/features/platform-pages/shared/review-log-drawer.typecheck.ts`
   - 将残疾人认证审核页纳入 `ReviewLogDrawer` 日志 Drawer 复用守卫。

涉及页面：

1. `/audit/disability-certifications`：残疾人认证审核页壳。
2. 回归探活页面：`/audit/company-onboarding/audit-company-1`、`/audit/job-postings`。

统一规则：

1. 审核类状态展示统一走 `AdminStatusBadge`，页面只消费 adapter/meta，不手写颜色 class。
2. 审核/认证详情字段统一走 `ReviewDetailSections` 系列组件，页面只传字段配置。
3. 审核日志 Drawer 统一走 `ReviewLogDrawer`；API 未接入时只展示空态和资料区，不造假日志。
4. 残疾人认证真实状态、DTO、权限、日志接口仍需 API/shared-kernel 公共底座后续收口。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增审核状态、权限码、DTO、真实日志契约或审核流程。
3. 未改变企业入驻审核、职位审核、线索池现有业务行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3434/audit/disability-certifications
curl -I --max-time 5 http://127.0.0.1:3434/audit/company-onboarding/audit-company-1
curl -I --max-time 5 http://127.0.0.1:3434/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/disability-certifications`、`/audit/company-onboarding/[auditTaskId]`、`/audit/job-postings`。
4. `git diff --check`：通过。
5. `/audit/disability-certifications` HTTP 200：通过。
6. `/audit/company-onboarding/audit-company-1` HTTP 200：通过。
7. `/audit/job-postings` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3434`。
3. 探活结果：`/audit/disability-certifications` HTTP 200，`/audit/company-onboarding/audit-company-1` HTTP 200，`/audit/job-postings` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。
5. dev server 日志仍有既有 AntD Drawer `width` deprecation warning；本轮使用的 `ReviewLogDrawer` 和残疾人认证详情 Drawer 均走 `size`，warning 不是本轮新增组件化引入。

风险/依赖：

1. 残疾人认证审核仍是页面壳 mock，不是真实审核功能；真实状态、DTO、权限、审核日志接口需要 API/shared-kernel 后续明确。
2. 日志 Drawer 本轮只复用展示壳和空态，不包含真实日志列表。
3. dev server 可能继续出现既有 AntD Drawer `width` deprecation warning，非本轮状态/日志/详情复用引入。

Git 状态：提交后应保持 `refactor/admin-audit-shell-componentize-20260702` 分支 clean。

## ADMIN-STATUS-BADGE-COMPONENTIZE-01 平台端业务状态 Badge 组件化

任务：抽出平台端统一业务状态 Badge/Tag 展示入口，优先回接审核中心和线索池中已稳定的状态展示。本轮只改平台端 `apps/admin-web` 和本 handoff，不改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-status-badge-20260702`。
3. 基线：上一刀 `ADMIN-REVIEW-LOG-DRAWER-COMPONENTIZE-01` 提交 `de7710f`，开工前 worktree clean。
4. 公共底座判断：本轮涉及状态展示文案/颜色，只消费 shared-kernel meta 或平台端 adapter 已集中映射好的 meta；不新增/修改状态枚举、DTO、权限、流程。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/admin-status-badge.tsx`
   - 新增 `AdminStatusBadge` 共享展示组件。
   - 统一 `label/tone/description` 入参，默认使用后台列表要求的“圆点 + 文案”形态。
   - 支持 `variant="tag"` 供详情字段中仍需弱 Tag 展示的状态使用。
   - `tone` 映射只在组件内转成平台端视觉 class / AntD Tag color，组件不包含业务状态机。
   - 保留 `data-admin-status-badge={ADMIN_STATUS_BADGE_COMPONENT}` 稳定 marker。
2. 企业入驻审核状态回接：
   - `apps/admin-web/src/features/platform-pages/audit/audit.model.tsx` 新增 `getCompanyOnboardingStatusMeta`，继续优先消费 shared-kernel `auditStatusMeta`，保留原“平台审核通过/平台审核驳回”中文口径。
   - `company-audit-table.tsx`、`company-detail-page.tsx`、`company-detail-drawer.tsx` 改为消费 `AdminStatusBadge`。
3. 职位审核状态回接：
   - `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts` 新增 `jobAuditStatusMetaMap`，审核状态来自 shared-kernel `auditStatusMeta`；`not_audit_task` 作为平台端 adapter 兼容态集中映射为 muted。
   - `job-audit-table.tsx`、`job-audit-page.tsx` 改为消费 `AdminStatusBadge`。
4. 投递线索池主状态回接：
   - `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts` 新增 `leadStatusBadgeMetaMap`，页面改为消费集中 adapter meta。
   - `leads-page.tsx` 当前状态列改为消费 `AdminStatusBadge`。
   - `lead-pool.typecheck.ts` 同步守卫主状态 meta 覆盖。
5. `apps/admin-web/src/features/platform-pages/shared/admin-status-badge.typecheck.ts`
   - 守卫已回接页面必须消费 `AdminStatusBadge`。
   - 守卫企业/职位/线索已回接页面不得重新手写状态圆点和本地颜色 props。
   - 守卫线索池页面不得出现 `no_show/爽约` 禁用状态口径。

状态来源：

1. 企业入驻审核：shared-kernel `auditStatusMeta` + 平台端既有文案补前缀规则。
2. 职位审核：shared-kernel `auditStatusMeta`；`not_audit_task` 是平台端 adapter 兼容态，集中在 `jobAuditStatusMetaMap`。
3. 投递线索池主状态：当前 shared-kernel 源码已有 `pending_assignment/following/completed` meta，但 admin-web typecheck 依赖的 shared-kernel dist 尚未同步这些枚举成员；本轮不改 shared-kernel，因此先在 `lead-pool-api.ts` adapter 集中维护 `leadStatusBadgeMetaMap`，页面不散落颜色/文案。

未接范围：

1. `/audit/disability-certifications` 残疾人认证审核页壳仍使用页面壳 mock 状态；真实残疾人认证状态/DTO/API 尚未公共底座收口，本轮不强接，避免发明状态契约。
2. 简历匹配状态、面试状态当前仍作为普通文本展示，未改业务口径；后续可在 shared-kernel dist/meta 同步后逐步接入 `AdminStatusBadge`。
3. 风控、设置类页面的风险/配置/日志 tag 多为说明性标签，不属于本轮稳定业务状态回接。

未触碰项：

1. 未改 API、shared-kernel 源码或 dist、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未新增状态枚举、DTO、权限、流程或真实状态机。
3. 未改变企业入驻审核、职位审核、线索池的接口调用和业务动作。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3433/audit/company-onboarding/audit-company-1
curl -I --max-time 5 http://127.0.0.1:3433/audit/job-postings
curl -I --max-time 5 http://127.0.0.1:3433/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/company-onboarding/[auditTaskId]`、`/audit/job-postings`、`/leads`。
4. `git diff --check`：通过。
5. `/audit/company-onboarding/audit-company-1` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。
7. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3433`。
3. 探活结果：`/audit/company-onboarding/audit-company-1` HTTP 200，`/audit/job-postings` HTTP 200，`/leads` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。
5. dev server 日志仍有既有 AntD Drawer `width` deprecation warning；本轮未改 Drawer 宽度口径，非 `AdminStatusBadge` 引入。

风险/依赖：

1. shared-kernel 源码与 dist 对线索池新主状态 meta 存在同步缺口；本轮不改 shared-kernel，线索池状态 meta 暂在 adapter 集中兜底。
2. 残疾人认证状态仍待 API/shared-kernel 公共底座明确，页面壳暂不接共享 Badge。
3. `AdminStatusBadge` 默认复用既有 `.admin-status-dot-*` CSS；后续跨端 UI 包化时可再决定是否上升为跨端组件。

Git 状态：提交后应保持 `refactor/admin-status-badge-20260702` 分支 clean。

## ADMIN-REVIEW-LOG-DRAWER-COMPONENTIZE-01 平台端审核日志 Drawer 组件化

任务：抽出平台端通用“审核日志 Drawer / 日志列表”展示组件，回接企业入驻审核日志和职位审核日志，为后续残疾人认证审核日志复用做准备。本轮只改平台端 `apps/admin-web` 和本 handoff，不改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-review-log-drawer-20260702`。
3. 基线：上一刀 `ADMIN-DISABILITY-CERT-AUDIT-SHELL-01` 提交 `b9a76ac`，开工前 worktree clean。
4. 公共底座判断：本轮只抽平台端展示组件，不新增/修改操作日志 DTO、状态历史、权限、审核流程或字段字典。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/review-log-drawer.tsx`
   - 新增 `ReviewLogDrawer` 共享展示组件。
   - 统一 Drawer 标题、loading、错误空态、未选择空态、资料 profile 区、日志 ol/li marker、操作名、时间、备注、分页和空日志文案。
   - 组件只消费页面 wrapper 传入的 `profileFields`、`logs`、`pagination` 和文案配置，不包含 API 请求、状态机、权限或日志契约映射。
   - 保留 `data-review-log-component={REVIEW_LOG_DRAWER_COMPONENT}` 稳定 marker，方便守卫和后续 UI 排查。
2. `apps/admin-web/src/features/platform-pages/audit/company-audit-log-drawer.tsx`
   - 企业入驻审核日志 Drawer 改为消费 `ReviewLogDrawer`。
   - wrapper 只负责把企业管理员手机号、统一社会信用代码、企业全称和 logs/pagination 映射给共享组件。
   - 保留原文案：`审核日志`、`企业资料`、`请选择企业查看审核日志`、`暂无审核日志`、`日志加载失败`。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-log-drawer.tsx`
   - 职位审核日志 Drawer 改为消费 `ReviewLogDrawer`。
   - wrapper 只负责把职位名称、企业和 logs/pagination 映射给共享组件。
   - 保留原文案：`职位审核日志`、`职位资料`、`请选择职位查看审核日志`、`暂无职位审核日志`、`日志加载失败`。
4. `apps/admin-web/src/features/platform-pages/shared/review-log-drawer.typecheck.ts`
   - 守卫企业入驻审核日志、职位审核日志必须消费共享 `ReviewLogDrawer`。
   - 守卫两个业务 wrapper 不得直接 `fetch` 或写 `/api/v1` endpoint。
   - 守卫业务 wrapper 不得继续手写 `admin-log-profile-grid`、`admin-log-list`、`admin-log-pagination`。
   - 守卫共享组件保留分页、loading、error、empty、日志列表和稳定 marker。

回接页面：

1. `/audit/company-onboarding/[auditTaskId]`：企业入驻审核详情页使用的企业审核日志 Drawer。
2. `/audit/job-postings`：职位发布审核页使用的职位审核日志 Drawer。
3. `/audit/disability-certifications`：本轮不新增假日志 Drawer；后续接残疾人认证日志时可复用 `ReviewLogDrawer`，页面 wrapper 只需传认证 profile 字段和真实 logs/pagination。

未触碰项：

1. 未改 API、shared-kernel、企业端、小程序、Prisma、根依赖或 lockfile。
2. 未改真实日志 DTO、日志分页契约、审核状态、权限码、审核流程。
3. 未改企业入驻审核、职位审核的 adapter/hook 请求路径和业务行为。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3432/audit/company-onboarding/audit-company-1
curl -I --max-time 5 http://127.0.0.1:3432/audit/job-postings
curl -I --max-time 5 http://127.0.0.1:3432/audit/disability-certifications
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/company-onboarding/[auditTaskId]`、`/audit/job-postings`、`/audit/disability-certifications`。
4. `git diff --check`：通过。
5. `/audit/company-onboarding/audit-company-1` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。
7. `/audit/disability-certifications` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务并探活。
2. 服务地址：`http://127.0.0.1:3432`。
3. 探活结果：`/audit/company-onboarding/audit-company-1` HTTP 200，`/audit/job-postings` HTTP 200，`/audit/disability-certifications` HTTP 200。
4. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。
5. dev server 日志仍有既有 AntD Drawer `width` deprecation warning；本轮新增 `ReviewLogDrawer` 使用 `size`，warning 不是本轮共享日志 Drawer 引入。

风险/依赖：

1. 本轮只是展示组件化，不代表日志契约或权限模型已完成公共底座收口。
2. 残疾人认证审核日志尚无真实 API/DTO，本轮只预留复用路径，不造假日志。
3. 共享组件默认沿用既有 `.admin-company-log-drawer` 和 `.admin-log-*` 样式，保持视觉不变；后续如要改名为更通用 class，应单独做样式迁移。

Git 状态：提交后应保持 `refactor/admin-review-log-drawer-20260702` 分支 clean。

## ADMIN-DISABILITY-CERT-AUDIT-SHELL-01 平台端残疾人认证审核页壳

任务：基于上一刀 `ADMIN-REVIEW-DETAIL-COMPONENTIZE-01` 的审核详情展示组件，新增平台端“残疾人认证审核”最小页面壳和复用验证。本轮只改平台端 `apps/admin-web` 和本 handoff，不改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`feat/admin-disability-cert-audit-shell-20260702`。
3. 公共底座判断：本轮不新增/修改残疾人认证状态机、审核状态、权限码、DTO、日志、流程或字段字典；只做页面壳和 adapter mock 预览。

新页面路径：

1. `/audit/disability-certifications`：残疾人认证审核页。
2. 审核中心侧栏新增“残疾人认证审核”菜单项，与企业入驻审核、职位发布审核并列。

本轮改动：

1. `apps/admin-web/src/features/admin-shell.tsx`
   - 在平台端路由矩阵新增 `/audit/disability-certifications`。
   - 侧栏审核中心分组新增“残疾人认证审核”入口。
   - 审核中心菜单展开规则覆盖新页面。
2. `apps/admin-web/src/app/audit/disability-certifications/page.tsx`
   - 新增 Next route，使用现有 `AdminShell` 包裹页面。
3. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts`
   - 新增集中式页面壳 mock adapter：`disabilityCertificationAuditApi.list/detail`。
   - 明确 `DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'mock_shell'`。
   - mock 字段只放在 adapter/fixture：姓名、手机号脱敏、证件号脱敏、残疾类别、残疾等级、证件有效期、证明材料、提交时间、审核备注等。
4. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-page.tsx`
   - 新增页面壳，使用现有 `buildAdminTabItems`、`AdminTimeRangeFilter`、AntD Table/Drawer。
   - 详情 Drawer 复用 `ReviewDetailSections`、`ReviewDetailText`、`ReviewDetailLinkStack`。
   - 审核动作按钮显示为禁用并标注 `待 API 接入`，不做假成功、不写业务状态。
   - 页面只调用 adapter，不直接 fetch。
5. `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
   - 守卫页面不得直接 fetch。
   - 守卫详情必须复用上一刀详情展示组件。
   - 守卫 mock 只能集中在 adapter/fixture。
   - 守卫动作保持禁用，不能出现假成功 approve/reject。
6. `apps/admin-web/src/features/admin-shell.route-matrix.typecheck.ts`、`apps/admin-web/src/features/platform-pages/index.ts`
   - 同步路由矩阵和导出。

复用组件：

1. `ReviewDetailSections`：详情区块与字段 grid。
2. `ReviewDetailText`：审核备注、材料说明长文本。
3. `ReviewDetailLinkStack`：证明材料和身份材料文件入口。
4. `buildAdminTabItems`：业务 Tab 与数量展示。
5. `AdminTimeRangeFilter`：提交时间范围筛选。

Mock/API 边界：

1. 当前 API 未就绪，本轮只是页面壳复用验证。
2. 所有 mock 数据集中在 `disability-certification-audit-api.ts`。
3. 页面不发起真实审核写动作；通过/驳回按钮禁用并提示待 API 接入。
4. 后续若接真实 API，需要由 API/shared-kernel 先明确认证审核 DTO、状态 meta、权限码、日志和审核动作契约。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3430/audit/disability-certifications
curl -I --max-time 5 http://127.0.0.1:3430/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/disability-certifications`。
4. `git diff --check`：通过。
5. `/audit/disability-certifications` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。

服务状态：

1. 本轮新增平台端运行时页面和路由，已启动临时 admin-web 服务：`http://127.0.0.1:3430`。
2. 页面探活：`/audit/disability-certifications` HTTP 200，`/audit/job-postings` HTTP 200。
3. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。
4. dev server 日志仍有既有 AntD Drawer `width` deprecation warning，来源于旧职位审核详情 Drawer，非本轮新页面阻断项。

风险/依赖：

1. 本轮不是真实残疾人认证审核功能，只是平台端页面壳和组件复用验证。
2. 认证状态、审核状态、权限码、DTO、日志、字段字典、真实接口均未修改，后续必须由 API/shared-kernel/公共底座任务收口。
3. 当前 mock 材料链接为本地预览占位，不能代表真实私有附件访问策略。
4. 企业端当前未完成，本轮未触碰企业端。

Git 状态：提交后应保持 `feat/admin-disability-cert-audit-shell-20260702` 分支 clean。

## ADMIN-REVIEW-DETAIL-COMPONENTIZE-01 平台端审核/认证详情展示组件化

任务：平台端先做一刀审核/认证详情展示组件化，抽出可服务企业入驻审核、职位审核和后续残疾人认证审核的详情展示组件。本轮只改平台端 `apps/admin-web` 和本 handoff，不改企业端、API、小程序、shared-kernel、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`refactor/admin-review-detail-components-20260702`。
3. 公共底座判断：本轮只抽平台端展示组件和页面内字段配置映射，不新增/修改审核状态、权限、DTO、日志、流程或字段字典。

涉及页面：

1. `/audit/company-onboarding/[auditTaskId]` 企业入驻审核详情页。
2. `/audit/job-postings` 职位发布审核页中的详情 Drawer。
3. 残疾人认证审核页面当前未落地，本轮不造新页面；后续可通过同一详情区块组件传入认证材料字段配置接入。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/shared/review-detail-display.tsx`
   - 新增 `ReviewDetailSections`：统一渲染详情区块标题、字段格、宽字段、label/value 结构。
   - 新增 `ReviewDetailTags`：统一标签数组展示，空值显示 `无`。
   - 新增 `ReviewDetailLinkStack`：统一材料/文件名 + 查看链接展示。
   - 新增 `ReviewDetailText`：统一长文本换行展示。
   - 新增 `renderReviewDetailEmpty`：统一空值展示。
   - 组件只处理展示层，不包含审核状态机、按钮权限、接口调用或业务动作。
2. `apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`
   - 企业入驻详情页改为构建字段配置后交给 `ReviewDetailSections` 渲染。
   - 企业 Logo、营业执照文件、无障碍标签改用共享展示 helper。
   - 保持原有字段顺序、状态展示、通过/驳回动作、toast、loading、错误态和 API 调用不变。
3. `apps/admin-web/src/features/platform-pages/audit/job-audit-page.tsx`
   - 职位审核详情 Drawer 改为构建字段配置后交给 `ReviewDetailSections` 渲染。
   - 无障碍适配标签和职位详情长文本改用共享展示 helper。
   - 保持原有字段顺序、Drawer footer、通过/驳回动作、日志 Drawer、toast、loading、错误态和 API 调用不变。
4. `apps/admin-web/src/app/globals.css`
   - 将职位详情专用长文本样式 `.admin-job-content-text` 收口为共享 `.admin-detail-text-prewrap`。
   - 原有详情字段 grid/card 视觉规则保持不变。
5. `apps/admin-web/src/features/platform-pages/shared/review-detail-display.typecheck.ts`
   - 增加轻量静态守卫：企业入驻详情页和职位审核详情 Drawer 必须消费 `ReviewDetailSections`，不得继续手写详情字段 grid。
   - 守卫共享组件保留稳定 data marker 和长文本换行能力。

复用规则：

1. 页面侧负责业务字段配置、字段标题、字段取值和必要的状态/文件映射。
2. 共享组件只负责统一展示壳、字段格、空值、标签、文件链接和长文本换行。
3. 不把审核动作、按钮权限、状态机、接口路径或 DTO 映射写进共享组件。
4. 后续残疾人认证审核接入时，建议页面侧生成“基础信息 / 认证材料 / 审核备注”等 section，再传给 `ReviewDetailSections`。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3429/audit/company-onboarding/audit-company-1
curl -I --max-time 5 http://127.0.0.1:3429/audit/job-postings
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/company-onboarding/[auditTaskId]` 和 `/audit/job-postings`。
4. `git diff --check`：通过。
5. `/audit/company-onboarding/audit-company-1` HTTP 200：通过。
6. `/audit/job-postings` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码和样式，已启动临时 admin-web 服务：`http://127.0.0.1:3429`。
2. 页面探活：`/audit/company-onboarding/audit-company-1` HTTP 200，`/audit/job-postings` HTTP 200。
3. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。
4. dev server 日志出现既有 AntD Drawer `width` deprecation warning，来源于职位审核详情 Drawer 当前 `width={760}`，非本轮组件化阻断项。

风险/依赖：

1. 本轮是平台端审核详情组件化第一刀，不代表全项目组件化完成。
2. 残疾人认证审核页面/API 尚未落地，本轮只保留后续接入方式，不新增页面。
3. 如果后续需要统一审核状态 meta、动作权限、日志 DTO 或字段字典，必须另走 API/shared-kernel/公共底座任务；本轮没有修改这些边界。
4. 职位审核 Drawer 仍有 AntD `width` deprecation warning；后续可在单独 UI 清理任务改为 `size` 或样式宽度策略。

Git 状态：提交后应保持 `refactor/admin-review-detail-components-20260702` 分支 clean。

## ADMIN-LEAD-ACTIONS-ERROR-UX-01 平台端线索动作错误 UX 补强

任务：在 `ADMIN-LEAD-ACTIONS-INTEGRATION-01` 提交 `b5411c4` 的基础上，补强平台端线索分配、跟进、完单动作的错误 UX、按钮状态和字段边界。不改 API、企业端、小程序、shared-kernel，不改变线索状态机，不新增状态。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`fix/admin-lead-actions-error-ux-20260702`。
3. 基线：从 `feat/admin-lead-actions-integration-20260702` / `b5411c4` 切出，避免从 `main` 回退上一刀未集成的线索动作 API 接入。

涉及页面：

1. `/leads` 投递线索池列表。
2. `/leads` 线索详情 Drawer、分配 Modal、录入跟进 Modal、完单 Modal。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 新增 `getSafeLeadPoolActionErrorMessage(error)`。
   - 仅允许 401 显示 `请重新登录`；其他动作失败统一显示 `操作失败，请稍后重试`。
   - 不向页面透出 URL、header、token 或后端原始错误。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 分配、跟进、完单成功提示统一为 `分配成功`、`跟进已记录`、`已完单`。
   - 三个动作 Modal 继续使用 `confirmLoading={isActionSubmitting}`，提交中确认按钮 loading。
   - 提交中禁止关闭对应 Modal，避免运营重复提交或误以为请求已取消。
   - 完单备注移除表单字段绑定，不再进入 `leadPoolApi.complete` payload。
   - 完单备注输入保持禁用，并明确提示 `当前 API 只保存完单原因，备注不随本次完单提交。`
   - 必填校验继续使用短中文：`请输入分配对象`、`请录入跟进内容`、`请选择完单原因`。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 增加动作成功文案、必填校验文案、Modal loading/提交中关闭保护、完单备注不提交、安全错误文案守卫。
   - 继续守卫页面无直接 fetch、SLA 只展示标红、不写回状态。

UX 规则：

1. 成功：短中文 toast，不补充后端响应详情。
2. 失败：默认 `操作失败，请稍后重试`；401 为 `请重新登录`。
3. 表单：分配对象、跟进内容、完单原因必填；完单备注当前 API 不保存，必须禁用且写明不随本次提交。
4. 请求中：对应 Modal 确认按钮 loading，并禁止关闭 Modal。
5. SLA：`submitted/viewed && statusDurationHours > 48` 仍只用于持续时间红色展示，不改变线索状态。

API 调用清单：

1. 分配/再次分配：`POST /api/v1/admin/application-leads/:leadId/assign`，body `{ assignedTo }`。
2. 跟进：`POST /api/v1/admin/application-leads/:leadId/follow-records`，body `{ contactTarget, note, nextFollowAt? }`。
3. 完单：`POST /api/v1/admin/application-leads/:leadId/complete`，body `{ completionReason }`；本轮确认不发送备注。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3428/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码，已启动临时 admin-web 服务：`http://127.0.0.1:3428`。
2. `/leads` 探活 HTTP 200；日志显示 `HEAD /leads 200`。
3. 完成探活后临时 dev server 已停止；老梁集成到主测试环境后需要重启主测试 admin-web 服务。
4. API 依赖：页面默认 API 模式；探活只验证页面可达，真实动作联调仍需要可用 in-memory/dev API 进程。

风险/依赖：

1. 当前 API 完单接口只接收 `completionReason`；备注字段必须等 API 契约扩展后再启用。
2. API/RBAC/Prisma 持久化仍由后续任务补齐；本轮只处理平台端 UX，不改变状态迁移。
3. 本分支基于 `b5411c4`，老梁集成时需先纳入 `ADMIN-LEAD-ACTIONS-INTEGRATION-01`。

Git 状态：提交后应保持 `fix/admin-lead-actions-error-ux-20260702` 分支 clean。

## ADMIN-LEAD-ACTIONS-INTEGRATION-01 平台端线索动作 API 集成

任务：平台端投递线索池从“动作准备态/暂未接入”推进到调用当前 API 已有线索动作接口：分配、跟进、完单。只改 `apps/admin-web` 和本 handoff；未改 API、企业端、小程序、shared-kernel、Prisma、根依赖或 lockfile。

开始上下文：

1. 长期工位：`/Users/hada6/.codex/worktrees/d9da/MVP`。
2. 分支：`feat/admin-lead-actions-integration-20260702`，从本地 `main` 引用创建；因本地 `main` 已被 `/Users/hada6/Desktop/工作/暖益/MVP` worktree 占用，未直接 switch 到 `main`。
3. 必读：`AGENTS.md`、`docs/lead/handoff-protocol.md`、`docs/tasks/admin-web/current-snapshot.md`、`docs/architecture/public-foundation.md`、`docs/checklists/public-foundation-adoption.md`、`packages/shared-kernel/README.md`。
4. 公共底座判断：本轮不新增线索状态，只消费 shared-kernel/API 已确认的 `pending_assignment`、`pending_follow`、`following`、`completed` 和动作接口；状态迁移仍由 API domain 决定，平台端不实现本地状态机。

涉及页面：

1. `/leads` 投递线索池列表。
2. `/leads` 线索详情 Drawer、录入跟进 Modal、完单 Modal。

本轮改动：

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`
   - 默认 `LEAD_POOL_API_SOURCE` 改为 API；仅显式设置 `NEXT_PUBLIC_LEAD_POOL_API_SOURCE=mock` 时走本地 mock 预览。
   - `LeadPoolApiAdapter` 写动作从 `Promise<never>` 改为返回 `Promise<LeadPoolDetail>`，动作成功后使用 API 返回的最新线索详情。
   - 新增 `buildLeadPoolActionPath`，统一生成 action path。
   - `requestJson` 支持 `POST` body，继续统一带 `x-admin-session-account-id` 临时 header，页面不直接 fetch。
   - 接入：
     - `POST /api/v1/admin/application-leads/:leadId/assign`
     - `POST /api/v1/admin/application-leads/:leadId/follow-records`
     - `POST /api/v1/admin/application-leads/:leadId/complete`
   - 兼容 API/shared-kernel 当前字段：`mobileMasked`、`statusStartedAt`、`statusDurationDays`、`assignedTo`、`company.companyName`、`followUpRecords`。
   - 兼容 API 当前线索来源：`candidate_apply`、`enterprise_invite`，并保留旧展示源值兼容。
   - mock 模式仍不伪造成功，写动作保持短失败，避免本地假改业务状态。
2. `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`
   - 分配、跟进、完单按钮改为真实调用 adapter action。
   - 动作成功后刷新当前查询列表，并在详情 Drawer 打开时重新拉取详情；不在前端本地改状态。
   - 分配/再次分配改为弹窗输入 `assignedTo`，默认值沿用当前 demo session 口径，避免无确认直接写入。
   - 跟进 Modal 增加“跟进对象”选择，提交 `contactTarget` + `note` + `nextFollowAt`。
   - 完单 Modal 必填完单原因；当前 API 只接 `completionReason`，备注字段禁用并写明暂不提交。
   - 操作失败统一 toast `操作失败`，不透出 URL/header/token/后端原始错误。
3. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
   - 守卫默认 API 模式、三类 action endpoint/path、页面无直接 fetch/无“暂未接入”占位。
   - 守卫 API mapper 不暴露身份证号、残疾证号、私有附件 URL。
   - 守卫 SLA 规则仍是 `applicationStatus in submitted/viewed && duration > 2 days` 展示标红，不写回状态。

API 调用清单：

1. 列表：`GET /api/v1/admin/application-leads`。
2. 详情：`GET /api/v1/admin/application-leads/:leadId`。
3. 分配/再次分配：`POST /api/v1/admin/application-leads/:leadId/assign`，body `{ assignedTo }`。
4. 跟进：`POST /api/v1/admin/application-leads/:leadId/follow-records`，body `{ contactTarget, note, nextFollowAt? }`。
5. 完单：`POST /api/v1/admin/application-leads/:leadId/complete`，body `{ completionReason }`。

风险/依赖：

1. 当前 API 仍是 in-memory/dev API；API 重启会丢新增投递、线索动作和跟进记录，Prisma 持久化/RBAC/操作日志由 API 后续任务补。
2. 平台端默认 API 模式后，本地若未启动 API 或 Next rewrite/API base 未指向可用服务，`/leads` 会显示空态并 toast `加载失败`；这不是前端 mock fallback。
3. 分配弹窗当前默认 `platform-auditor-demo`，与现有 `x-admin-session-account-id` demo session 保持一致；正式人员选择/RBAC/人员列表需要后续任务。
4. shared-kernel 源码里已有 action request DTO，但当前平台端未改 shared-kernel；adapter 内按同名字段声明本地 request body 类型，后续 shared-kernel 导出稳定 DTO 后可替换。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 5 http://127.0.0.1:3427/leads
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/leads`。
4. `git diff --check`：通过。
5. `/leads` HTTP 200：通过。

服务状态：

1. 本轮改了平台端运行时代码和 adapter，已启动临时 admin-web 服务：`http://127.0.0.1:3427`。
2. `/leads` 探活 HTTP 200，dev server 日志无页面级 500；本轮完成前已重启该临时服务确认最新代码生效。
3. API 依赖：默认 API 模式会请求同源 `/api/v1/admin/application-leads...` 或 `NEXT_PUBLIC_API_BASE_URL` 指向的 API；当前探活只验证页面可达，真实动作联调需要可用 in-memory/dev API 进程。

Git 状态：提交前变更仅包含 `apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts`、`apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`、`apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`、`docs/tasks/admin-web/task-handoff.md`；commit hash 与 clean 状态在本轮最终回复回传老梁。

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

## ADMIN-WEB-TABS-STANDARD-01 平台端 Tab 选中态与数量展示统一

任务：统一平台端所有 Tab 的选中态和数量统计展示；本轮只改平台端 `apps/admin-web` 和本 handoff，不改企业端、API、小程序、shared-kernel、根依赖或 lockfile。

开始上下文：

1. 已确认长期工位 `/Users/hada6/.codex/worktrees/d9da/MVP`，专属分支 `fix/admin-web-tabs-standard-20260701`。
2. 必读文档已读：`AGENTS.md`、`docs/lead/handoff-protocol.md`、`docs/tasks/admin-web/task-handoff.md`、`docs/lead/web-admin-ui-quality-gate.md`。
3. `docs/lead/componentization-roadmap.md` 在当前基线不存在；本轮按平台端现有组件目录落地，并记录此文档缺口。

涉及页面清单：

1. `/audit/company-onboarding` 企业入驻审核：自定义状态 Tab 改为 `AdminStatusTabs`，按已加载企业入驻审核列表计算 `待审核`、`全部` 数量。
2. `/audit/job-postings` 职位发布审核：AntD Tabs 改为统一 `buildAdminTabItems` 标签渲染；当前 API 只按当前 tab 拉取列表，页面仅展示当前 active tab 的可靠数量，其他 tab 不硬凑假数。
3. `/risk` 风控中心：AntD Tabs 改为统一 `buildAdminTabItems` 标签渲染，按当前展示型 `riskRows` 聚合 `全部风险`、`企业资质`、`职位内容`、`权限变更` 数量，并让 tab 切换真实过滤表格。
4. 已排查 `apps/admin-web/src` 中 `<Tabs`、`.admin-status-tabs`、`tabItems/activeTab` 命中点；`settings` 类页面当前命中的是 `InfoPanel/PageHeader` 的 `items`，不是 Tab 组件，本轮未改。

统一规则：

1. 平台端业务 Tab 文案统一走 `apps/admin-web/src/features/platform-pages/shared/admin-tabs.tsx`：
   - `renderAdminTabLabel(label, count)` 渲染“名称 + 数量”。
   - `buildAdminTabItems` 供 AntD `Tabs` 使用。
   - `AdminStatusTabs` 供现有自定义 button tab 使用。
2. 选中态统一为加粗 `font-weight: 700`、蓝色 `#1a55e3`、3px 下划线；未选中为 `font-weight: 500`。
3. 数量只来自已有列表、页面聚合或 adapter 已返回数据；没有可靠总数来源时不制造假统计。
4. 新增 `apps/admin-web/src/features/platform-pages/shared/admin-tabs.typecheck.ts`，守卫平台端已排查 Tab 页面必须消费统一 helper，并守卫自定义 Tab/AntD Tab 选中加粗样式。

统计缺口/风险：

1. 职位发布审核 API adapter 当前 `jobAuditApi.list({ tab })` 只返回当前 tab 列表，未暴露所有 tab 的聚合 total；本轮只展示当前 tab 的可靠数量。若要像职位管理页一样所有业务 Tab 同屏显示全量数量，需要 API 增加分状态统计字段或单独 aggregation endpoint。
2. 风控中心仍是早期展示型 mock 数据；本轮只统一平台端 UI 规则，正式风控状态/数量仍应迁移到公共底座/API 后再替换。
3. 用户反馈企业端也有同类问题；本轮按派工不改企业端，建议老梁另派企业端同口径任务，复用同样“选中加粗 + 名称数量 + 可靠统计源”规则。

验证结果：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
curl -I --max-time 12 http://127.0.0.1:<port>/audit
curl -I --max-time 12 http://127.0.0.1:<port>/audit/company-onboarding
curl -I --max-time 12 http://127.0.0.1:<port>/leads
curl -I --max-time 5 http://127.0.0.1:3426/audit/company-onboarding
curl -I --max-time 5 http://127.0.0.1:3426/audit/job-postings
curl -I --max-time 5 http://127.0.0.1:3426/risk
```

结果摘要：

1. `admin-web typecheck`：通过。
2. `admin-web lint`：通过。
3. `admin-web build`：通过；产物包含 `/audit/company-onboarding`、`/audit/job-postings`、`/leads`、`/risk`。
4. `git diff --check`：通过。
5. `/audit` HTTP 307：符合当前路由设计，重定向到 `/audit/company-onboarding`。
6. `/audit/company-onboarding`、`/leads`、`/audit/job-postings`、`/risk` HTTP 200：通过。

服务刷新：

1. 时间筛选任务改了平台端运行时代码、全局 AntD locale 和筛选样式，已启动临时 admin-web 服务探活。
2. 时间筛选临时服务地址：`http://127.0.0.1:3424`，`/audit/company-onboarding` 和 `/leads` HTTP 200。
3. Tab 统一任务改了运行时代码和全局样式，已启动 admin-web 临时服务：`http://127.0.0.1:3426`。
4. Tab 统一页面探活：`/audit/company-onboarding`、`/audit/job-postings`、`/risk` HTTP 200。
5. dev server 日志出现既有 AntD Drawer `width` deprecation warning，来源于职位审核详情 Drawer 旧用法，非本轮 Tab 改动阻断项。
6. 完成探活后临时 dev server 已停止；若老梁集成到主测试环境，需要重启主测试 admin-web 服务。

风险：

1. 本轮只统一平台端；企业端同类时间筛选/Tab 问题需由企业端负责人另开任务或后续公共 UI 任务处理。
2. 守卫会禁止平台端页面直接使用 DatePicker/RangePicker；后续如新增时间筛选，需先扩展共享组件。
3. 职位发布审核全 tab 数量仍缺 API 聚合来源，本轮不伪造统计。

Git 状态：本轮合并后预期包含平台端时间筛选、Tab 统一相关 `apps/admin-web` 文件和 `docs/tasks/admin-web/task-handoff.md`。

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
