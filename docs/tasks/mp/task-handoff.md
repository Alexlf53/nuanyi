# 小程序端开发交接

更新日期：2026-07-08

维护说明：本文保留历史交接；顶部短快照是恢复入口，小程序最终完成状态以小邓更新本文件后的 handoff 为准。

上下文优化说明：本轮不删除历史、不新建长文档；恢复时先读当前短快照和最近任务，旧段落只在追溯风险/验证来源时补读。

## 当前短快照


- [2026-07-09 在线简历完整编辑主链路](./handoffs/2026-07-09-resume-edit-main-flow.md)
- 负责人：小邓；范围：`apps/mp` + 本 handoff；固定 worktree：`/Users/hada6/.codex/worktrees/44ee/MVP`。
- 最新摘要：`我的` 页面、`公开职位列表`、`我的投递`、`面试详情`、`职位详情` 已完成最近几轮模块级收口。
- 当前主仓：本地 `main` 已到 `c333723e merge: api miniapp public jobs query boundaries`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。

## 小程序我的页求职准备度收口

更新日期：2026-07-08

本轮为“我的 页面做一轮模块级收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`先讲清求职准备度，再引导补资料`
2. 目标：围绕“求职状态理解 / 资料完成度提示 / 弱提示文案”，把求职者进入“我的”页后的第一步判断收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 准备度卡片改名并补摘要：
   - `apps/mp/src/components/profile/ProfileResumeCard.vue`
   - 将“简历完整度”收口为“求职准备度”，并补一行摘要，先把当前完成度和“补齐后再投递更稳妥”说清楚。
2. 大字模式进度提示统一：
   - `apps/mp/src/components/profile/ProfileLargeModeView.vue`
   - 将大字模式里的“简历完整度”同步收口为“求职准备度”，并补一条资料补齐提示；投递记录入口说明改为“查看最近进度，并确认哪些岗位还需要先补资料”。
3. 页面级弱提示补齐：
   - `apps/mp/src/pages/profile/index.vue`
   - 在准备度卡与认证入口之间补一条轻提示，统一“先看准备度，再补认证和简历资料”的阅读顺序。

### 3. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 4. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变“我的”页数据来源。
2. 本轮不是马上验收场景；若最终仅通过本地构建确认，无需额外 dev server 重启。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不碰职位详情、我的投递主链路，也不动会暗示实时数量的入口逻辑。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变“我的”页数据来源。
2. 本轮不是马上验收场景；若最终仅通过本地构建确认，无需额外 dev server 重启。

## 小程序公开职位列表第一轮判断收口

更新日期：2026-07-08

本轮为“公开职位列表做一轮模块级收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`列表卡先帮你做第一轮判断`
2. 目标：围绕“岗位信息扫读 / 投递前理解 / 弱提示文案”，把求职者在职位列表首屏能做的第一轮判断再收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 职位卡岗位要求摘要：
   - `apps/mp/src/components/JobCard.vue`
   - 在公司信息下新增一行 `经验要求 · 学历要求`，让用户在列表页不进详情也能先扫到岗位门槛。
2. 列表页投递前理解提示：
   - `apps/mp/src/pages/jobs/index.vue`
   - 在刷新反馈槽下补一行说明：先看岗位要求和工作地点，投递前会在详情页继续校验资料与岗位条件。
3. 空态 action 口径：
   - `apps/mp/src/pages/jobs/index.vue`
   - 将 empty 态 action 从“筛选联动功能准备中”收口为“当前没有符合条件的职位，稍后下拉刷新再试”，改成求职者视角。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情主链路、我的投递、求职期望或标准岗位字段。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只收口现有 runtime 已稳定存在的职位字段和弱提示文案，不改变职位列表数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序我的投递状态与时间口径收口

更新日期：2026-07-08

本轮为“我的投递再做一轮模块级收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`投递状态不用猜`
2. 目标：围绕“当前进度判断 / 关键时间理解 / 弱提示文案”，把列表和详情里的状态、时间表达再对齐一轮，不扩状态机、不改 API。

### 2. 改动点

1. 详情摘要卡：
   - `apps/mp/src/components/applications/ApplicationSummaryCard.vue`
   - 在职位名/公司信息下新增一行 `当前进度：{{ application.statusText }}`，让详情首屏先把状态说清，不只靠 badge。
2. 时间线摘要口径统一：
   - `apps/mp/src/components/applications/ApplicationTimeline.vue`
   - 将 `当前状态：...` 收口为 `当前进度：...`，与记录列表、详情摘要使用同一套进度表达。
3. 失败弱提示补齐“状态和时间”边界：
   - `apps/mp/src/pages/records/index.vue`
   - 将失败提示从“不伪造投递结果或面试确认结果”收口为“投递状态与关键时间不会被伪造”，把用户最关心的两类信息说完整。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不碰职位详情主链路、求职期望、标准岗位字段。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只收口现有 runtime 已稳定存在的状态和时间文案，不改变投递数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序面试安排可扫读性收口

更新日期：2026-07-08

本轮为“面试详情/面试通知一轮模块收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`面试安排一眼看懂`
2. 目标：围绕“当前面试进展 / 时间地点理解 / 弱提示文案”，把求职者看面试详情时最先要确认的信息收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 面试总览摘要：
   - `apps/mp/src/components/applications/ApplicationInterviewSection.vue`
   - 在面试卡顶部补一行总览：`第 N 轮 · 方式 · 时间`，让用户先扫一行就能抓住这次邀约的核心安排。
2. 事实区聚焦地点与联络：
   - `apps/mp/src/components/applications/ApplicationInterviewSection.vue`
   - 将事实区从“轮次/方式/地点/联系人/备注”收紧为“地点/链接、联系人、备注”，避免和上方总览重复。
3. 弱提示口径统一：
   - `apps/mp/src/pages/applications/detail.vue`
   - fallback 描述、提交后 notice 文案统一成“面试安排和进展”，避免一处讲“安排”、一处只讲“进展”。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情主链路、求职期望或投递主链路。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变面试详情数据来源和状态含义。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序职位详情核心条件可扫读性收口

更新日期：2026-07-08

本轮为“职位详情一轮体验收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`投递前一眼看懂岗位核心条件`
2. 目标：围绕职位详情的“岗位信息 / 工作信息 / 投递前理解”，把求职者最先要判断的核心条件和弱提示收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 岗位信息总览：
   - `apps/mp/src/pages/jobs/detail.vue`
   - 在“岗位信息”标题下新增总览摘要：`工作城市 · 经验要求 · 学历要求 · 招聘人数`，让用户进入详情后先扫一行就能抓住岗位核心条件。
2. 招聘人数归位：
   - `apps/mp/src/pages/jobs/detail.vue`
   - 将 `招聘人数` 从“岗位信息”细项挪到“工作信息”，让“岗位信息”更聚焦要求与判断条件，“工作信息”承接更偏执行层的事实信息。
3. 投递前弱提示口径：
   - `apps/mp/src/pages/jobs/detail.vue`
   - 将底部提示从“校验简历和认证资料”收口为“校验简历、认证资料和当前岗位要求”，把投递前理解说完整。

### 3. 本轮未改

1. 不碰 `standardJobCode`；`standardJobName` 当前仍未稳定接入，继续不硬接。
2. 不改 API/shared-kernel/企业端/平台端。
3. 不新增 tab、不扩状态机、不堆 guard、不假成功。
4. 不跨到“我的投递”主链路、求职期望或投递判断逻辑。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变职位详情数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序我的投递进度可扫读性收口

更新日期：2026-07-08

本轮为“我的投递一轮体验收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`投递进度一眼看懂`
2. 目标：围绕“我的投递”列表/详情/弱提示，把求职者对当前进度、关键时间、刷新提示的理解收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 投递列表卡：
   - `apps/mp/src/components/records/RecordCard.vue`
   - 在投递模式下新增一行 `当前进度：{{ item.statusText }}`，让用户不用只看 badge 或再进详情，也能先扫到当前投递状态。
2. 投递列表时间文案：
   - `apps/mp/src/components/records/RecordCard.vue`
   - 将 `投递：${item.submittedAt}` 收口为 `投递于：${item.submittedAt}`，与详情页“投递于 … · 更新于 …”保持同一时间表达口径。
3. 记录页加载/失败提示：
   - `apps/mp/src/pages/records/index.vue`
   - 加载提示从“正在同步面试进展”改为“正在同步投递和面试进展”。
   - 失败弱提示从“不伪造接受或拒绝结果”改为“不伪造投递结果或面试确认结果”，让“我的投递”主视角更完整。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不碰职位详情主链路、求职期望、标准岗位字段。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只收口现有 runtime 已稳定存在的状态和时间文案，不改变投递数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序我的投递时间线当前状态收口

更新日期：2026-07-08

本轮为“小程序继续改我的投递，只做一个最小真缺口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - 投递详情时间线 `timeline` 已稳定存在，且第一条事件 `timeline[0].statusText` 就是用户最关心的当前进展。
   - `apps/mp/src/components/applications/ApplicationTimeline.vue` 当前只有“进度时间线”标题，用户需要先扫第一条事件内容才能确认当前状态。
   - 相比继续加字段或扩状态，这是一处更白、更轻、直接降低扫读成本的小收口。
2. 本轮实际改动
   - `apps/mp/src/components/applications/ApplicationTimeline.vue`
     - 在标题下新增一行 `当前状态：{{ timeline[0].statusText }}`，仅在时间线有数据时展示。
   - `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
     - 同步记录本轮 runtime 小修、验证和边界。
3. 本轮未改
   - 不改 API/shared-kernel/企业端/平台端。
   - 不新增 tab、不扩状态机、不堆 guard、不假成功。
   - 不碰职位详情、标准岗位字段或投递判断逻辑。

### 2. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

## 小程序我的投递记录最新状态收口

更新日期：2026-07-09

本轮为“我的投递再做一轮模块级收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`记录一眼看懂最新状态`
2. 目标：围绕“列表/详情里的状态与时间层级 / 关键时间或下一步提示一致性 / 空态与失败态口径”，把求职者看投递记录这条链路再收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 列表卡状态与时间：
   - `apps/mp/src/components/records/RecordCard.vue`
   - 把投递模式下的状态说明收成“先看当前进度和投递时间”，面试模式下把说明改成“当前面试进展：...”，让用户先扫到最关键的信息层。
2. 详情摘要时间口径：
   - `apps/mp/src/components/applications/ApplicationSummaryCard.vue`
   - 将时间文案收成“最新同步 ... · 首次投递于 ...”，先把最新状态和首次投递时间讲清楚。
3. 页面级弱提示与空态：
   - `apps/mp/src/pages/records/index.vue`
   - 加载、失败、空态口径统一成“先更新最新进度和时间”，避免只讲同步或只讲状态。
   - `apps/mp/src/pages/applications/detail.vue`
   - 面试详情 fallback 和提交后 notice 统一成“最新进度和时间”，和记录页的时间口径对齐。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不碰职位详情主链路、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变投递数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

### 3. 风险与边界

1. 本轮只复用现有时间线首条状态文案，不改变投递详情数据来源和状态含义。
2. 本轮为 runtime 改动，但只影响小程序构建产物；已执行 `build:mp-weixin` 重建预览目录 `apps/mp/dist/build/mp-weixin`，无需额外 dev server 重启。

## 小程序职位详情岗位信息与工作安排收口

更新日期：2026-07-09

本轮为“职位详情再做一轮模块级收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`先看岗位信息，再看工作安排`
2. 目标：围绕“岗位信息判断 / 工作信息扫读 / 投递前弱提示”，把求职者看职位详情这条链路再收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 岗位信息先聚焦判断条件：
   - `apps/mp/src/pages/jobs/detail.vue`
   - 将岗位信息的默认判断口径收成“先看岗位要求，再看工作安排”，避免空状态下只剩企业视角表述。
2. 工作信息承接时间维度：
   - `apps/mp/src/pages/jobs/detail.vue`
   - 将 `工作时间`、`发布时间` 移入“工作信息”区块，让“岗位信息”更聚焦判断条件，“工作信息”承接执行层事实。
3. 投递前弱提示统一：
   - `apps/mp/src/pages/jobs/detail.vue`
   - 底部提示统一成“先看岗位信息和工作安排，再进入投递条件校验”，和页面上层阅读顺序对齐。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到我的投递、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变职位详情数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序公开职位列表主次信息收口

更新日期：2026-07-09

本轮为“公开职位列表再做一轮模块级收口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`先看主次信息，再看条件和失败口径`
2. 目标：围绕“快速判断 / 条件理解 / 列表弱提示”，把求职者看职位列表这条链路再收紧一轮，不扩状态机、不改 API。

### 2. 改动点

1. 列表主次信息：
   - `apps/mp/src/components/JobCard.vue`
   - 将位置展示收成一行，减少主次信息拆散造成的扫读负担。
2. 条件理解口径：
   - `apps/mp/src/pages/jobs/index.vue`
   - 将列表页弱提示收成“先看岗位要求和工作地点，再决定要不要继续投递”，让用户先判断再动作。
3. 失败口径统一：
   - `apps/mp/src/components/jobs/JobListSection.vue`
   - 更多职位加载失败时保留当前列表，并明确告诉用户稍后重试即可。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情、我的投递、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只重排现有稳定字段和弱提示文案，不改变职位列表数据来源。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序求职者投递主流程收口

更新日期：2026-07-09

本轮为“求职者投递主流程”继续做真正功能，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`投递后直接看结果详情`
2. 目标：围绕“公开职位列表 -> 职位详情 -> 投递条件 -> 发起投递”主链路，补最影响可用性的断点，让投递成功后能稳定进入结果详情，并保留回记录入口。

### 2. 改动点

1. 投递成功后主动作回详情：
   - `apps/mp/src/pages/applications/check.vue`
   - 投递完成后主按钮保持“查看投递详情”，避免停留在前置校验页让用户猜下一步。
2. 投递结果状态口径：
   - `apps/mp/src/adapters/miniapp-application-mapper.ts`
   - 投递创建结果状态文案收口为“已投递”，和记录页里当前进度口径一致。
3. 投递结果页标题：
   - `apps/mp/src/pages/applications/check.vue`
   - 成功态标题改为“投递已完成”，避免把校验页和记录页混成两层成功感。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只调整投递主流程里已存在的成功态和主动作，不改变投递 API 契约。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序求职者投递主链路推进

更新日期：2026-07-09

本轮为“求职者投递主链路”继续推进，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`投递后直接接住结果详情`
2. 目标：围绕“职位列表 -> 职位详情 -> 投递条件 -> 发起投递 -> 回到投递记录”主链路，补最影响可用性的断点，让投递成功后能稳定进入结果详情，并保留回记录入口。

### 2. 改动点

1. 投递成功后主动作回详情：
   - `apps/mp/src/pages/applications/check.vue`
   - 投递完成后主按钮保持“查看投递详情”，避免停留在前置校验页让用户猜下一步。
2. 投递结果状态口径：
   - `apps/mp/src/adapters/miniapp-application-mapper.ts`
   - 投递创建结果状态文案收口为“已投递”，和记录页里当前进度口径一致。
3. 投递结果页标题：
   - `apps/mp/src/pages/applications/check.vue`
   - 成功态标题改为“投递已完成”，避免把校验页和记录页混成两层成功感。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只调整投递主流程里已存在的成功态和主动作，不改变投递 API 契约。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序残疾人认证主链路推进

更新日期：2026-07-09

本轮为“残疾人认证主链路”继续推进，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`提交后立刻回流认证状态`
2. 目标：围绕“进入认证页 -> 提交认证资料 -> 看到提交结果/当前状态 -> 回到我的页或投递前校验”主链路，补最影响可用性的断点，让认证提交真正走到状态回流。

### 2. 改动点

1. 认证页接入材料准备：
   - `apps/mp/src/pages/certification/disability.vue`
   - 本地选图后不再只停在页面本地状态，而是调用已有材料准备 adapter，把图片转成可提交材料。
2. 认证提交接入现有提交 seam：
   - `apps/mp/src/pages/certification/disability.vue`
   - 表单补齐且材料准备完成后，直接调用现有 `submitDisabilityCertification`，不再停留在“准备中”假动作。
3. 提交后刷新认证状态：
   - `apps/mp/src/pages/certification/disability.vue`
   - 提交完成后立即刷新认证 view，让认证页状态和后续从“我的”页重新进入时看到的状态保持一致。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情、我的投递、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮复用现有材料准备和提交 seam，但“我的”页/投递前校验的回流仍依赖它们下次重新读取认证状态。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序认证状态回流到投递校验

更新日期：2026-07-09

本轮继续推进“残疾人认证主链路”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 主题

1. 主题：`认证提交后投递校验能看到同一状态`
2. 目标：把认证页提交后的状态回流接到投递前校验链路，不再让投递校验里的认证项固定停在旧 fixture。

### 2. 改动点

1. 投递校验接入认证真实状态：
   - `apps/mp/src/adapters/application-adapter.ts`
   - `loadApplicationCheckData` 读取认证 view，并把“残疾人认证”校验项改成基于同一份认证状态生成。
2. 校验动作跟随认证状态：
   - `apps/mp/src/adapters/application-adapter.ts`
   - 未提交时保留“去认证”，已提交/已通过时切到“查看认证”，避免投递页继续停留在旧动作。
3. 校验完成标记同步：
   - `apps/mp/src/adapters/application-adapter.ts`
   - 认证状态为 success 时将该项标记为 complete，让投递前校验和认证页看到的是同一判断结果。

### 3. 本轮未改

1. 不改 API/shared-kernel/企业端/平台端。
2. 不新增 tab、不扩状态机、不堆 guard、不假成功。
3. 不跨到职位详情、我的投递、简历编辑或求职期望入口。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 5. 风险与边界

1. 本轮只把投递校验接到认证真实状态读取，不改变投递 precheck API 契约。
2. 本轮不是马上验收场景；已用 `pnpm --filter @nuanyi/mp build` 做本地构建确认，无需额外 dev server 重启。

## 小程序我的投递摘要时间文案收口

更新日期：2026-07-08

本轮为“小程序改我的投递或职位详情相邻链路，只做一个最小真缺口”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `ApplicationRecord.submittedAt` 与 `ApplicationRecord.updatedAt` 已在现有 runtime/adapter 稳定存在。
   - `apps/mp/src/components/applications/ApplicationSummaryCard.vue` 当前只展示“更新于 {{ application.updatedAt }}”，对求职者来说首次投递时间不够直观。
   - 相比继续碰职位详情或扩更多状态，这是一处更白、更轻、能直接减少误解的小收口。
2. 本轮实际改动
   - `apps/mp/src/components/applications/ApplicationSummaryCard.vue`
     - 将摘要时间文案从“更新于 {{ application.updatedAt }}”调整为“投递于 {{ application.submittedAt }} · 更新于 {{ application.updatedAt }}”。
   - `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
     - 同步记录本轮 runtime 小修、验证和边界。
3. 本轮未改
   - 不改 API/shared-kernel/企业端/平台端。
   - 不新增 tab、不扩状态机、不堆 guard、不假成功。
   - 不碰职位列表筛选、标准岗位字段或投递判断逻辑。

### 2. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 3. 风险与边界

1. 本轮只收口现有稳定时间文案，不改变投递详情数据来源和状态含义。
2. 本轮为 runtime 改动，但只影响小程序构建产物；已执行 `build:mp-weixin` 重建预览目录 `apps/mp/dist/build/mp-weixin`，无需额外 dev server 重启。

## 小程序职位详情标准岗位名与最小补位 stop line

更新日期：2026-07-08

本轮为“职位详情继续补 1 个最小真实改动，但优先确认标准岗位名是否终于可用”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点结论

1. `standardJobName` 当前仍未进入职位详情稳定链路：
   - `MiniappJobDto` 未声明。
   - `JobSummary` 未接入。
   - `mapMiniappJob()` / `mapMiniappJobDetailResponse()` 未映射。
   - `detail.vue` 仍无稳定消费来源。
2. 回退到已有稳定字段后，优先候选 `headcountText` 已经在“岗位信息”区块展示。
3. 在不硬接字段、不重复搬已有信息、不新增 guard-only 的约束下，本轮没有新的同级最小 runtime 改动，故 stop line。

### 2. 本轮实际改动

1. 仅更新 `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`。
2. 未改 runtime UI、adapter、verify、API、shared-kernel、企业端或平台端。

### 3. 验证结果

已执行：

```bash
git diff --check
```

结果：

1. `git diff --check`：通过。
2. 本轮为 stop-line docs-only，未重跑 `typecheck/build`。

### 4. 风险与边界

1. 当前缺口仍在 adapter/view model，不在职位详情展示位。
2. 若后续要继续做“标准岗位名弱展示”，必须先把字段通过 adapter/new contract 接入；若继续做详情小修，也应先避免重复搬动已在位字段。

## 小程序标准岗位名称详情弱展示再检查

更新日期：2026-07-08

本轮为“小程序开始吃刚补上的标准岗位名，但只做职位详情一处弱展示”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点结论

1. 当前职位详情链路仍拿不到可安全展示的 `standardJobName`：
   - `apps/mp/src/adapters/miniapp-job-mapper.ts` 里的 `MiniappJobDto` 仍未声明 `standardJobName`。
   - `apps/mp/src/types/models.ts` 里的 `JobSummary` 仍未接入该字段。
   - `mapMiniappJob()` / `mapMiniappJobDetailResponse()` 未把该字段映射到详情 view model。
   - `apps/mp/src/pages/jobs/detail.vue` 当前只消费 `JobSummary`，没有可复用的 `standardJobName` 展示来源。
2. 因此本轮不做 runtime：
   - 不在页面模板里直接猜 API 字段名。
   - 不绕过 adapter/view model 本地透传。
   - 不展示 `standardJobCode`。
3. 后续若要真正落详情弱展示，必须先把字段通过 adapter/new contract 接进 `MiniappJobDto -> JobSummary -> detail.vue` 这条链路，再决定具体 copy。

### 2. 本轮实际改动

1. 仅更新 `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`。
2. 未改 runtime UI、adapter、verify、API、shared-kernel、企业端或平台端。

### 3. 验证结果

已执行：

```bash
git diff --check
```

结果：

1. `git diff --check`：通过。
2. 本轮为 docs-only，未重跑 `typecheck/build`。

### 4. 风险与缺口

1. 当前缺口仍在 adapter/view model，不在页面展示位本身。
2. 在 shared/API 契约真正进入小程序前，不应让页面本地猜测 `standardJobName` 或把它用于筛选、可见性、投递判断。

## 小程序职位详情福利待遇弱展示补位

更新日期：2026-07-08

本轮为“继续沿职位详情岗位信息/工作信息区块，只挑 1 个现成稳定字段做最轻优化”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `benefits` 已在 `apps/mp/src/adapters/miniapp-job-mapper.ts` 通过 `mapMiniappJob()` 稳定落入 `JobSummary.benefits`。
   - 页面层已有 `benefitText` 计算属性，且带安全兜底 `福利待遇待同步`，不需要新增契约、adapter 字段或页面兜底逻辑。
   - 放在“岗位信息”区块更顺手，用户在看岗位基础信息时就能直接看到福利，不必再往下扫到“工作信息”。
2. 本轮实际改动
   - `apps/mp/src/pages/jobs/detail.vue`
     - 在“岗位信息”区块新增 `福利待遇：{{ benefitText }}`。
     - 同时从“工作信息”区块移除重复的 `福利待遇`，避免页面重复展示同一字段。
   - `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
     - 同步记录本轮 runtime 小修、验证和边界。
3. 本轮未改
   - 不碰 `standardJobCode/standardJobName`。
   - 不改职位列表、不改投递确认页、不改本地筛选/可见性/投递判断。

### 2. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 3. 风险与边界

1. 本轮只调整已有字段展示位置，不新增任何新的职位详情契约。
2. `headcountText` 已经在“岗位信息”区块，不再重复搬动。

## 小程序职位详情发布时间弱展示补位

更新日期：2026-07-08

本轮为“继续沿职位详情岗位信息/工作信息区块，只挑一个现成稳定字段做最轻优化”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `publishedAtText` 已在 `apps/mp/src/adapters/miniapp-job-mapper.ts` 通过 `mapMiniappJob()` 稳定落入 `JobSummary.publishedAtText`。
   - 该字段已有安全兜底 `发布时间待同步`，不需要新增契约、adapter 字段或页面兜底逻辑。
   - 放在“岗位信息”区块更顺手，用户在看岗位基础信息时就能直接看到发布时间，不必再往下扫到“工作信息”。
2. 本轮实际改动
   - `apps/mp/src/pages/jobs/detail.vue`
     - 在“岗位信息”区块新增 `发布时间：{{ jobDetail.publishedAtText }}`。
     - 同时从“工作信息”区块移除重复的 `发布时间`，避免页面重复展示同一字段。
   - `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
     - 同步记录本轮 runtime 小修、验证和边界。
3. 本轮未改
   - 不碰 `standardJobCode/standardJobName`。
   - 不改职位列表、不改投递确认页、不改本地筛选/可见性/投递判断。

### 2. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 3. 风险与边界

1. 本轮只调整已有字段展示位置，不新增任何新的职位详情契约。
2. `benefits` 当前仍保留在“工作信息”区块，避免和岗位标签区混在一起，先不做第二处微调。

## 小程序职位详情岗位信息弱展示补位

更新日期：2026-07-08

本轮为“盘一下职位详情页当前岗位信息区块，只挑一个现成稳定字段补最轻展示”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `workTime` 已在 `apps/mp/src/adapters/miniapp-job-mapper.ts` 通过 `mapMiniappJob()` 稳定落入 `JobSummary.workTime`。
   - 该字段已有安全占位 `工作时间待同步`，不需要新增契约、adapter 字段或页面兜底逻辑。
   - 职位详情页“岗位信息”区块已有稳定 facts 展示位，适合补这一条弱信息。
2. 本轮实际改动
   - `apps/mp/src/pages/jobs/detail.vue`
     - 在“岗位信息”区块新增 `工作时间：{{ jobDetail.workTime }}`。
     - 同时从“工作信息”区块移除重复的 `工作时间`，避免页面重复展示同一字段。
   - `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
     - 同步记录本轮 runtime 小修、验证和边界。
3. 本轮未改
   - 不碰 `standardJobCode/standardJobName`。
   - 不改职位列表、不改投递确认页、不改本地筛选/可见性/投递判断。

### 2. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。

### 3. 风险与边界

1. 本轮只调整已有字段展示位置，不新增任何新的职位详情契约。
2. `薪资月数` 仍未有稳定字段来源，因此继续保留“以企业发布信息为准”，不本地猜字段。

## 小程序标准岗位名称详情弱展示预检

更新日期：2026-07-08

本轮为“小程序标准岗位展示第一刀，只做详情弱展示，仍不碰 code”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 1. 盘点结论

1. 当前拿不到可安全展示的 `standardJobName`：
   - `apps/mp/src/adapters/miniapp-job-mapper.ts` 里的 `MiniappJobDto` 仍未声明 `standardJobName`。
   - `apps/mp/src/types/models.ts` 里的 `JobSummary` 也未预留该字段。
   - `mapMiniappJob()` / `mapMiniappJobDetailResponse()` 未把该字段映射到详情 view model。
   - `apps/mp/src/pages/jobs/detail.vue` 当前只消费 `JobSummary`，没有可复用的 `standardJobName` 展示来源。
2. 因此本轮不做 runtime：
   - 不在页面模板里直接猜 API 字段名。
   - 不绕过 adapter/view model 本地透传。
   - 不展示 `standardJobCode`。
3. 后续若补齐字段，最轻展示位仍是职位详情页“岗位信息”区块里的弱补充信息；不进职位列表，不进投递确认页，也不能拿它做本地筛选、可见性或投递判断。

### 2. 本轮实际改动

1. 仅更新 `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`。
2. 未改 runtime UI、adapter、verify、API、shared-kernel、企业端或平台端。

### 3. 验证结果

已执行：

```bash
git diff --check
```

结果：

1. `git diff --check`：通过。
2. 本轮为 docs-only 预检，未重跑 `typecheck/lint/build/build:mp-weixin`。

### 4. 风险与缺口

1. 当前缺口不在页面，而在 adapter/view model 尚未接到 `standardJobName`。
2. 若后续要真正落“详情弱展示”，必须先单开任务，把字段通过 adapter/new contract 接进 `MiniappJobDto -> JobSummary -> detail.vue` 这条链路，再决定具体 copy。

## 小程序标准岗位字段展示位建议

更新日期：2026-07-08

本轮为“标准岗位编码主线配套巡检下一刀预备，不直接改 runtime”，在独立分支 `docs/mp-standard-job-code-display-audit-20260708` 完成。

### 0. 本轮补充结论

1. 若后续只想最轻量地展示 `standardJobName`，建议只放在职位详情页“岗位信息”区块内，作为弱补充信息。
2. 不建议放进职位列表卡片、详情主标题或投递确认页，避免把补充字段抬成求职主判断信息。
3. `standardJobCode` 继续不建议对用户可见。
4. `standardJobCode` / `standardJobName` 仍不能作为本地筛选或职位可见性条件；若未来接入，必须单开任务，通过 adapter/新契约接入。

### 1. 建议展示位

1. 职位详情页：
   - 若后续要接 `standardJobName`，最合适的位置是“岗位信息”区块里的弱信息位，作为职位名称的补充说明，而不是 headline 主标题。
   - 原因：详情页信息密度高，用户已经进入单职位阅读，放弱信息位不会打断当前“职位名 + 薪资 + 公司”的主判断链路。
2. 职位详情页不建议展示 `standardJobCode`：
   - 编码更偏内部识别，不是求职者决策信息；若未来确有运营/客服定位需求，也应走隐藏或开发态信息，不应直接给用户看。

### 2. 不建议展示位

1. 职位列表页：
   - 不建议展示 `standardJobName` 或 `standardJobCode`，避免把列表卡片从“职位标题/薪资/公司/地点”的求职者心智拖成目录感或后台字段感。
2. 投递确认页：
   - 不建议展示 `standardJobName` / `standardJobCode`。该页目标是校验是否可投递，继续聚焦职位标题、公司、薪资和资料状态即可。
3. 本地筛选/可见性：
   - 不能拿 `standardJobCode` / `standardJobName` 做本地筛选或职位可见性条件。
   - 原因：这两个字段是补充契约，不是求职者侧发布真相；职位是否可见仍应由公开职位 API 返回结果和现有发布状态边界决定，不能在小程序端再做一层目录白名单判断。

### 3. 后续接入边界

1. 当前先有字段、当前不用，继续停留在 docs。
2. 后续若要真正展示或消费，只能单开任务，通过 adapter/新契约接入；不能直接把字段散落进页面模板或本地筛选逻辑。
3. 若未来要接 `standardJobName`，优先顺序应是：
   - 先在 adapter/view model 明确字段语义和兜底 copy。
   - 再决定详情页弱信息位是否展示。
   - 最后再讨论是否需要跨端统一展示口径。

### 4. 验证结果

已执行：

```bash
git diff --check
```

结果：

1. `git diff --check`：通过。
2. 本轮为 docs-only，未重跑 `typecheck/lint/build/build:mp-weixin`。

### 5. 风险与边界

1. 本轮只是展示位建议，不代表小程序已经接入标准岗位字段。
2. 若企业端/API 后续把 `standardJobName` 当成用户可见字段推进，小程序仍需通过独立任务评估是否会挤占现有职位标题心智。

## 小程序标准岗位编码只读消费巡检

更新日期：2026-07-08

本轮为“标准岗位编码主线配套巡检，只做小程序端只读消费排查”，在独立分支 `test/mp-standard-job-code-read-consumption-guard-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - API 已新增 `standardJobCode` / `standardJobName`，但 `apps/mp` 运行时代码未直接引用这两个字段。
   - `miniapp-job-mapper.ts` 当前 `MiniappJobDto` 未显式接这两个字段，职位列表/详情仍只映射既有 `JobSummary` 字段，因此当前不会直接暴露新 API 字段。
   - `job-adapter.ts`、`pages/jobs/index.vue`、`pages/jobs/detail.vue`、`pages/applications/check.vue` 都未把标准岗位编码/名称当成展示、筛选或可见性条件。
2. 本轮实际改动
   - `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
     - 记录本轮只读巡检结论：小程序当前不展示、不消费，也不用这两个字段做本地筛选/可见性。
     - 明确后续若要展示或消费，只能单开任务，通过 adapter/新契约接入。
   - 未改 runtime UI、adapter 行为、verify、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
git diff --check
```

结果：

1. `git diff --check`：通过。
2. 本轮为 docs-only，未重跑 `typecheck/lint/build/build:mp-weixin`；沿用上一轮预览目录时间 `2026-07-08 16:08:12 CST`。

### 3. 风险与边界

1. 当前小程序只是“不消费这两个字段”，不是“接入标准岗位展示”；后续如果要展示标准岗位名称，应先明确三端展示口径。
2. 若后续要正式消费 `standardJobCode` / `standardJobName`，必须单开任务，通过 adapter/新契约统一接入，不能直接散落进页面。

## 小程序投递 create 失败 UX 文档收口

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CREATE-FAILURE-DOCS-CLOSEOUT-06`，在独立分支 `docs/mp-application-create-failure-docs-closeout-06-20260708` 完成。

### 1. 收口结论

1. 当前失败 UX 已覆盖：
   - 失败标题：`miniapp-application-api.ts` 的 create request `errorTitle` 固定为 `投递失败`。
   - 安全文案：页面与 request seam 都不展示 raw `statusCode/debug/token/dto/error.code`。
   - 状态释放：`pages/applications/check.vue` 在 `finally` 里释放 `submitting`。
   - 可重试：主按钮文案回到 `确认投递`，disabled 条件解除后可继续点击。
   - 成功词隔离：失败标题 guard 已锁住不得出现“投递成功/已投递”类成功词。
2. 本轮实际改动
   - 仅更新 `docs/tasks/mp/current-snapshot.md` 与 `docs/tasks/mp/task-handoff.md`，不改 runtime、不改 verify。
3. 预览重建
   - 本轮为 docs-only，不重建预览；沿用上一包生成的微信预览目录时间。

### 2. 验证结果

已执行：

```bash
git diff --check
```

结果：

1. `git diff --check`：通过。
2. 本轮为 docs-only，未重跑 `typecheck/lint/build/build:mp-weixin`；沿用上一包 `MP-APPLICATION-CREATE-FAILURE-TOAST-COPY-05` 的验证结论与预览目录时间 `2026-07-08 15:36:35 CST`。

### 3. 风险与边界

1. 本轮只是文档收口，不新增运行时提示。
2. 如果后续要把结构化错误 `message` 映射成更细失败原因，仍需 adapter 提供统一中文 copy。

## 小程序投递 create 失败 toast 文案 guard

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CREATE-FAILURE-TOAST-COPY-05`，在独立分支 `test/mp-application-create-failure-toast-copy-05-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - create 失败时最接近真实用户看到的错误文案锚点仍在 `miniapp-application-api.ts` 的 `errorTitle`。
   - `pages/applications/check.vue` 里的 `投递成功` 仍只在 `created.value` 成功分支出现。
   - 因此只要 request failure title 不带成功词，就能锁住失败 toast 不误带“已投递/投递成功”。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 增加 1 条 source guard：create request 的失败标题不得出现“投递成功/已投递”类成功词。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 预览重建
   - 本轮为 verify/docs-only，仍按门禁执行 `build:mp-weixin` 重建预览目录。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
5. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
6. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 15:36:35 CST`。

### 3. 风险与边界

1. 本轮不改 runtime；失败提示仍主要依赖 `mpRequest` 的安全中文标题。
2. 若后续要消费结构化错误 message，本轮 guard 仍只能锁标题不漂移，不能替代更细的 adapter 中文映射。

## 小程序投递 create 失败文案 guard

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CREATE-FAILURE-COPY-GUARD-04`，在独立分支 `test/mp-application-create-failure-copy-guard-04-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `pages/applications/check.vue` 里成功文案 `投递成功` 仍只在 `created.value` 存在后展示。
   - 最接近真实失败 toast 的 runtime 锚点在 `miniapp-application-api.ts`：`createMiniappApplication()` 通过 `mpRequest` 使用 `errorTitle: '投递失败'`。
   - 只要这个 request 标题保持失败态，create 失败时就不会从 request 层冒出“投递成功/已投递”类误导文案。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 增加 1 条 source guard：create request 的 `errorTitle` 必须保持 `投递失败`，不能漂移成成功态或“已投递”类文案。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 预览重建
   - 本轮为 verify/docs-only，仍按门禁执行 `build:mp-weixin` 重建预览目录。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
5. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
6. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 15:27:45 CST`。

### 3. 风险与边界

1. 本轮不改 runtime；失败提示仍主要依赖 `mpRequest` 的安全中文标题。
2. 如果后续要把结构化错误 message 进一步映射成页面内细分文案，仍需要 adapter 层统一提供安全 copy。

## 小程序投递 create 失败重试 UX smoke

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CREATE-RETRY-UX-SMOKE-03`，在独立分支 `test/mp-application-create-retry-ux-smoke-03-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `pages/applications/check.vue` 的 `submitApplication()` 继续只在 `canApply` 后调用 create，并在 `finally` 中释放 `submitting`。
   - 主按钮文案已由 `primaryActionText` 在失败后回到 `确认投递`。
   - 主按钮禁用态已由 `primaryActionDisabled` 绑定 `loading/submitting/!canApply`，因此 create 失败后只要 `submitting` 释放，就会恢复可点击重试。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 增加 1 条 source guard：create 失败释放 `submitting` 后，主按钮 disabled 条件必须一并解除，不能卡死为不可点击。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 预览重建
   - 本轮为 verify/docs-only，仍按门禁执行 `build:mp-weixin` 重建预览目录。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
5. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
6. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 15:21:21 CST`。

### 3. 风险与边界

1. 本轮不改 runtime；失败反馈仍主要依赖现有安全中文 toast。
2. 如果后续要展示更显式的页面级失败提示或重试次数状态，仍需要产品确认后再补运行时交互。

## 小程序投递 create 失败文案/重试 smoke

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CREATE-FAILURE-COPY-SMOKE-02`，在独立分支 `test/mp-application-create-failure-copy-smoke-02-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `pages/applications/check.vue` 的 `submitApplication()` 继续只在 `canApply` 后调用 create，并在 `finally` 里释放 `submitting`。
   - 主按钮文案已通过 `primaryActionText` 在非成功态走 `submitting ? '投递中' : '确认投递'`，因此 create 失败后会回到 `确认投递`，不会卡死在 loading 文案。
   - 成功文案 `投递成功` 仍只在 `created.value` 存在后展示。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 增加 1 条 source guard：create 失败释放 `submitting` 后，主按钮文案必须回到 `确认投递`，不能停留在 `投递中` 或误带成功文案。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 预览重建
   - 本轮为 verify/docs-only，仍按门禁执行 `build:mp-weixin` 重建预览目录。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
5. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
6. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 15:13:23 CST`。

### 3. 风险与边界

1. 本轮不改 runtime；失败反馈仍主要依赖 `mpRequest` 的安全中文 toast 标题。
2. 如果后续需要页面内常驻失败提示或更细错误分类，应由 adapter 提供安全中文 copy，再决定是否加运行时交互。

## 小程序投递 create 失败 UX smoke guard

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CREATE-FAILURE-UX-SMOKE-01`，在独立分支 `test/mp-application-create-failure-ux-smoke-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `miniapp-application-mapper.ts` 继续把 `{ success:false, error:{ code,message } }` 解包为 `undefined`，不会生成投递成功 view model。
   - `pages/applications/check.vue` 继续只在 `canApply` 后调用 create；`finally` 释放 `submitting`；只在 `created.value` 后展示 `投递成功`。
   - `application-adapter.ts` 继续只在 create 返回数据后 `rememberCreatedApplicationRecord()`，失败不会写入本地投递记录。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 增加 1 条更贴近失败 UX 的 source guard：投递 create 失败不能被 `catch` 转成成功态、投递详情跳转或投递记录页跳转。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 预览重建
   - 本轮为 verify/docs-only，仍按门禁执行 `build:mp-weixin` 重建预览目录。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：首次因本机 API 3001 未启动，真实 API preview smoke 报 `ECONNREFUSED`；启动本机 API 后重跑通过。测试职位标题 `小程序预览联调职位 1783493684150`，职位 ID `job-15`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 14:55:07 CST`。

### 3. 风险与边界

1. 本轮不改 runtime；失败 toast 仍由 `mpRequest` 的安全中文标题承接。
2. 如果后续产品要在页面内展示更细的失败原因，应由 adapter 提供安全中文 copy，页面不能直接展示 raw code/status/debug。

## 小程序投递 HTTP 错误安全文案消费 guard

更新日期：2026-07-08

本轮为 `MP-APPLICATION-HTTP-ERROR-COPY-CONSUMPTION-GUARD-01`，在独立分支 `test/mp-application-http-error-copy-consumption-guard-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `miniapp-application-api.ts` 继续通过 `mpRequest` 调 `/api/v1/miniapp/applications`，非 2xx toast 使用 `投递失败` 等安全中文标题。
   - `miniapp-application-mapper.ts` 的 `unwrapResponse()` 已把 `{ success:false, error:{ code,message } }` 解包为 `undefined`。
   - `pages/applications/check.vue` 仅在 `created.value` 后展示 `投递成功`；`finally` 会释放 `submitting`，create 失败不会进入成功态。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 增加 guard：create mapper 必须把结构化 API 失败包络转成 `undefined`，不能生成成功 view model。
     - 增加 guard：投递校验/记录/详情页不得展示 `MINIAPP_APPLICATION_*`、`statusCode`、`debug/token/dto` 等工程词。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-job-api-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783491702171`，职位 ID `job-35`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 14:22:46 CST`。

### 3. 风险与边界

1. 本轮是 verify/docs-only，不改 runtime。
2. 如果 API 后续把 create 失败改成非 2xx 或其他包络，仍应通过 `mpRequest`/mapper seam 映射为安全中文，不让页面消费 raw code/status/debug。

## 小程序 job verify ponytail 瘦身 06

更新日期：2026-07-08

本轮为 `MP-JOB-VERIFY-PONYTAIL-SLIM-06`，在独立分支 `refactor/mp-job-verify-slim-06-20260708` 完成。

### 1. 盘点与改动

1. 盘点范围
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
   - `apps/mp/scripts/verify-miniapp-application-record-source.ts`
2. 保留边界
   - 职位详情不展示未发布/下架：保留 `mapMiniappJobDetailResponse` 的 `isPublished` guard。
   - 投递只在 `canApply` 后 create，create 失败释放 `submitting` 且不假成功：保留 `verify-miniapp-application-api-source.ts` 的 canApply/create/finally guard。
   - 职位列表不依赖本地标准岗位 catalog：保留 `jobVisibilitySource` catalog forbidden guard。
3. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-record-source.ts`
     - 删除记录页裸 `<RecordCard>` 检查；后续 `RecordStatusSection` 与 `RecordCard` 具体渲染断言已覆盖。
     - 删除 `submitInterviewAction` 裸函数名检查；后续非 pending/重复提交/API 分支刷新断言已覆盖。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
4. 净减少
   - 目标 3 文件行数：`267 -> 265`，净减少 2 行。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783489521700`，职位 ID `job-14`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 13:46:32 CST`。

### 3. 风险与边界

1. 本轮是 verify/docs-only 瘦身，不改 runtime。
2. 三个目标脚本继续保留本轮点名的四条硬边界；后续再删很容易碰到真实门禁，建议只在发现明确重复时继续。

## 小程序 job verify ponytail 瘦身 05

更新日期：2026-07-08

本轮为 `MP-JOB-VERIFY-PONYTAIL-SLIM-05`，在独立分支 `refactor/mp-job-verify-slim-05-20260708` 完成。

### 1. 盘点与改动

1. 盘点范围
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
   - `apps/mp/scripts/verify-miniapp-application-record-source.ts`
2. 保留边界
   - 职位详情不展示未发布/下架：保留 `mapMiniappJobDetailResponse` 的 `isPublished` guard。
   - 投递只在 `canApply` 后 create，create 失败释放 `submitting` 且不假成功：保留 `verify-miniapp-application-api-source.ts` 的 canApply/create/finally guard。
   - 职位列表不依赖本地标准岗位 catalog：保留 `jobVisibilitySource` catalog forbidden guard。
3. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-record-source.ts`
     - 删除 `openCreatedApplicationDetail` 裸函数名检查；后续更具体断言已覆盖“API-created applicationId 导航详情”。
     - 删除 `detailSource /onLoad/` 裸检查；详情加载/刷新链路已有更具体断言覆盖。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
4. 净减少
   - 目标 3 文件行数：`269 -> 267`，净减少 2 行。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：首次因本机 API 3001 未启动，真实 API preview smoke 报 `ECONNREFUSED`；启动本机 API 后重跑通过。测试职位标题 `小程序预览联调职位 1783487311211`，职位 ID `job-13`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 13:09:36 CST`。

### 3. 风险与边界

1. 本轮是 verify guard 瘦身，不改 runtime。
2. 目标 3 文件里剩余断言多数已直接绑定任务边界；继续削减要优先考虑 docs-only，避免误删职位可见性和投递安全门禁。

## 小程序 job/application verify 瘦身 04

更新日期：2026-07-08

本轮为 `MP-PONYTAIL-JOB-VERIFY-SLIM-04`，在独立分支 `refactor/mp-ponytail-job-verify-slim-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `verify-miniapp-application-record-source.ts` 中单独 `onShow` 存在检查，已被下一条完整 `onShow -> getRecordData -> refreshRecordData` 检查覆盖。
   - `statusText: '已投递'` mapper 检查重复出现；保留第一条“created record candidate-facing submitted status”，删除第二条重复文案。
   - `verify-miniapp-application-api-source.ts` 中 canApply/create/finally 安全 guard 是投递失败可重试、不伪成功的关键边界，本轮保留。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-record-source.ts`
     - 删除 2 条重复断言。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 净减少
   - 相关 job/application/coverage guard 文件行数：`748 -> 746`，净减少 2 行。

### 2. 验证结果

已执行：

```bash
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-record-source.ts`、`verify-miniapp-coverage-source.ts`、`verify-miniapp-application-api-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783486393915`，职位 ID `job-12`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 12:55:17 CST`。

### 3. 风险与边界

1. 本轮是 verify guard 瘦身，不改 runtime。
2. 未删除 canApply/create/finally 投递安全 guard，也未删除职位列表/详情、投递成功、记录刷新、平台线索池状态等关键边界。
3. 可安全删除的重复断言已经很少，继续削减需要逐条确认 coverage guard 不失效。

## 小程序 job/application guard 瘦身 03

更新日期：2026-07-08

本轮为 `MP-PONYTAIL-JOB-APPLICATION-GUARD-SLIM-03`，在独立分支 `refactor/mp-ponytail-job-application-guard-slim-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `verify-miniapp-application-api-source.ts` 负责 miniapp application API seam 与 mapper 最小检查。
   - 页面不直连 `uni.request` 已在 `verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts` 和其他页面级 guard 中覆盖。
   - 平台线索池状态不外露已在 application record、accessibility/request boundary 等更宽范围 guard 中覆盖。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 删除 `jobDetailSource` 重复源码读取。
     - 删除 3 个重复页面断言：application check 不直连 request、job detail 不直连 request、application check 不展示平台线索池状态。
     - 保留 precheck/create API path、POST、`resumeCompletion`、`existingApplicationId` 核心 seam 检查。
     - 保留第 2 包新增的 canApply/create/finally 安全 guard，确保投递失败可重试且不伪成功。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。
3. 净减少
   - 重点 job/application guard 文件保持净减；因合并第 2 包后保留安全 guard，实际净减少于原分支独立统计。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-coverage-source.ts`、`verify-miniapp-application-record-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783483567081`，职位 ID `job-9`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 12:07:10 CST`。

### 3. 风险与边界

1. 本轮不改 runtime，不改 API/shared-kernel/企业端/平台端，不新增状态、DTO 或权限码。
2. 投递成功仍由 API create 结果驱动；投递失败后的可重试按钮释放 guard 已保留。
3. 后续继续瘦身时，不要删除 canApply/create/finally 这条与真实用户体验相关的安全 guard。

## 小程序投递校验页 UX 收尾

更新日期：2026-07-08

本轮为 `MP-APPLICATION-CHECK-UX-CLOSEOUT-01`，在独立分支 `test/mp-application-check-ux-closeout-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - 职位详情页主按钮仍是 `查看投递条件`，只跳转 `/pages/applications/check?jobId=...`，不直接提交投递。
   - 投递校验页进入后先读取 `jobId`，加载职位展示数据，再调用 `precheckApplication(jobId)`。
   - `primaryActionDisabled` 已在 loading/submitting/`!canApply` 时禁用确认投递；简历不完整走完善简历，重复投递走已投递记录。
   - `submitApplication()` 已有 `!jobId || submitting || !canApply` gate，只有 precheck 允许时才调用 `createApplication(jobId)`。
2. 本轮实际改动
   - `apps/mp/src/pages/applications/check.vue`
     - 用 `try/finally` 包住 `createApplication(jobId)`，create 失败时释放 `submitting`，不显示 `投递成功`。
   - `apps/mp/scripts/verify-miniapp-application-api-source.ts`
     - 新增 1 条 guard：校验页必须只在 `canApply` 后 create，失败释放 submitting，且成功文案只在 create 返回数据后展示。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-api-mapper.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783483293694`，职位 ID `job-8`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 12:02:29 CST`。

### 3. 风险与边界

1. 本轮不改 API/shared-kernel/企业端/平台端，不新增状态、DTO 或权限码。
2. 正式投递成功仍依赖 `/api/v1/miniapp/applications` create seam 返回数据；失败只保留请求层安全 toast 和按钮可重试，不伪成功。
3. 重复投递策略仍依赖 precheck 返回 `existingApplicationId`。

## 小程序职位详情可见性契约 guard

更新日期：2026-07-08

本轮为 `MP-JOB-DETAIL-VISIBILITY-CONTRACT-GUARD-01`，在独立分支 `test/mp-job-detail-visibility-contract-guard-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `apps/mp/src/pages/jobs/detail.vue` 只通过 `loadJobDetailWithState(jobId)` 消费职位详情 adapter，不直接请求 API，也不读取 raw DTO。
   - `apps/mp/src/adapters/job-adapter.ts` 对缺少 jobId、未发布/下架、404/空响应走 `职位信息暂不可用`，网络/API 失败走 `职位详情加载失败` + 重试。
   - `apps/mp/src/adapters/miniapp-job-mapper.ts` 的 `mapMiniappJobDetailResponse()` 已在生成 view model 前检查 `isPublished(dto)`；未发布/下架 DTO 会变成 `undefined`，再由 adapter 转成安全不可用态。
   - 详情页可见模板不暴露 `API/DTO/mock/fallback/token/statusCode/raw backend/undefined/null`，也不新增 tab、不触碰“我的”求职期望。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
     - 新增 1 条 guard：详情 mapper 必须先用 `isPublished(dto)` 过滤未发布/下架职位，再给详情页 view model。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：普通严格循环因沙箱拦截本机 `127.0.0.1:3001` preview smoke 报 `EPERM`；提权重跑时发现 3001 未启动，报 `ECONNREFUSED`；启动本机 API 后，提权重跑同一严格全量命令通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783482832179`，职位 ID `job-7`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 11:55:15 CST`。

### 3. 风险与边界

1. 本轮是 test/docs-only，不改运行时代码。
2. 详情页“已上架，可投递”仍来自 mapper 的已发布 view model；未发布/下架状态不会进入详情成功态。
3. 若后续 API 增加更细的下架原因或审核状态文案，应在 mapper/adapter 层转成候选人安全中文，不应让页面读取 raw status/statusCode。

## 小程序职位列表刷新分页体验收尾

更新日期：2026-07-08

本轮为 `MP-JOB-LIST-REFRESH-PAGINATION-CLOSEOUT-02`，在独立分支 `fix/mp-job-list-refresh-pagination-closeout-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `apps/mp/src/pages/jobs/index.vue` 已用 `onLoad` 首屏加载第 1 页。
   - `onShow` 在首次展示后、且已有首屏数据时刷新第 1 页，避免 `onLoad` 和首次 `onShow` 双请求。
   - `onPullDownRefresh` 刷新第 1 页，并在 finally 调用 `uni.stopPullDownRefresh()`；刷新成功后显示 `职位已更新`。
   - `onReachBottom` 触发 `loadMoreJobs()`，按 `homeData.value.page + 1` 追加下一页。
   - `JOB_LIST_PAGE_SIZE = 20` 仍由 `job-adapter.ts` 统一导出，页面请求继续传 `pageSize: JOB_LIST_PAGE_SIZE`。
   - `isRefreshing/isLoadingMore` 已拦截重复刷新和重复加载；`jobListRequestVersion` 已判废旧 refresh/loadMore 响应。
   - 刷新失败进入安全错误态；loadMore 失败保留已有列表、展示安全 toast 和 `重试加载更多`。
   - 职位列表仍不按求职期望或标准岗位本地枚举过滤；搜索栏位置和现有视觉未改。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
     - 新增 1 条 guard：职位页必须拦截重复 refresh/loadMore，请求被挡时不能让原生下拉刷新挂住。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：普通严格循环因沙箱拦截本机 `127.0.0.1:3001` preview smoke 报 `EPERM`；提权重跑时发现 3001 未启动，报 `ECONNREFUSED`；启动本机 API 后，提权重跑同一严格全量命令通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783482148760`，职位 ID `job-6`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 11:43:25 CST`。

### 3. 风险与边界

1. 本轮是 test/docs-only，不改运行时代码，不新增职位过滤逻辑。
2. 职位分页仍依赖 miniapp jobs API 返回分页信息；前端只按现有 `pagination.hasMore` 判断是否继续加载。
3. 真实 API preview smoke 的 `127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。

## 小程序职位列表标准岗位 catalog 可见性 guard

更新日期：2026-07-08

本轮为 `MP-JOB-LIST-STANDARD-CATALOG-VISIBILITY-GUARD-01`，在独立分支 `test/mp-job-list-standard-catalog-visibility-guard-20260708` 完成。

### 1. 盘点与改动

1. 盘点结果
   - `apps/mp/src/adapters/miniapp-job-api.ts` 的职位列表/详情仍读取 `/api/v1/miniapp/jobs` 和 `/api/v1/miniapp/jobs/:jobId`。
   - `apps/mp/src/adapters/miniapp-job-mapper.ts` 只保留 API 返回的已发布职位映射，不读取求职期望或标准岗位 catalog。
   - `apps/mp/src/adapters/job-adapter.ts` 只保留 `publishedAt desc`、同时间 `companyId desc` 的排序兜底，不按求职期望或岗位枚举过滤。
   - 职位 tab 未恢复求职期望 tab/入口；“我的”里的求职期望逻辑保持不变。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
     - 新增 `jobVisibilitySource` 聚合，只覆盖职位 adapter/API/mapper/page/filter 源码。
     - 新增 1 条 guard：小程序公开职位可见性不得依赖本地 `standardJob/jobCatalog/standardCatalog/标准岗位/岗位目录/jobCode` 等 catalog 枚举或白名单。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：第一次普通循环因 `127.0.0.1:3001` 未启动，真实 API preview smoke 报 `ECONNREFUSED`；启动本机 API 后，严格全量循环被沙箱拦截本机 `127.0.0.1:3001`，报 `EPERM`；提权重跑同一严格全量命令通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783481211783`，职位 ID `job-5`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 11:27:21 CST`。

### 3. 风险与边界

1. 本轮是 test/docs-only，不新增职位过滤逻辑，不改 API/shared-kernel/企业端/平台端。
2. 企业端标准岗位 catalog 可以继续辅助企业发布职位标题；小程序端必须展示公开职位 API 返回结果，不能复制 catalog 数组或用岗位枚举隐藏公开职位。
3. 若后续产品要基于标准岗位做搜索/筛选，需要另开任务并先确认 API 契约；不得在小程序页面本地维护岗位白名单。

## 小程序残疾人认证上传准备 seam 收尾

更新日期：2026-07-08

本轮为 `MP-DISABILITY-CERTIFICATION-UPLOAD-READINESS-SEAM-02`，在独立分支 `test/mp-disability-certification-upload-readiness-seam-20260708` 完成。

### 1. 盘点与改动

1. 上传准备 seam 现状
   - `apps/mp/src/adapters/miniapp-disability-certification-api.ts` 已有三个正式认证 client seam：`current`、`submissions`、`upload-preparations`。
   - `apps/mp/src/adapters/disability-certification-upload-flow.ts` 已有 `prepareDisabilityCertificationMaterialUpload()`，会先走上传准备，再走 dev upload handoff，最后生成可提交材料 view。
   - `apps/mp/src/adapters/disability-certification-upload-adapter.ts` 已有 `hasSubmittableDisabilityCertificationMaterials()`，要求材料具备候选人可见的 `fileName` / `fileUrl` 后才允许提交。
   - `apps/mp/src/adapters/disability-certification-adapter.ts` 的 `submitDisabilityCertification()` 已先检查 material readiness，不满足时返回 `material_upload_pending`，不会直接提交空材料。
2. 精简页现状
   - `apps/mp/src/pages/certification/disability.vue` 仍只做本地 `uni.chooseImage` / `uni.previewImage` 和 `提交审核能力准备中` readiness toast。
   - 页面没有正式材料 payload，没有调用 submit seam，没有调用 material action 或 upload preparation seam。
   - 因页面当前没有正式材料 payload，本轮不接 submit、不改 API、不改 shared-kernel、不改 DTO。
3. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
     - 收紧已有认证页 guard：认证精简页不得直接调用 `submitDisabilityCertification`、`handleDisabilityCertificationMaterialAction`、`prepareDisabilityCertificationMaterialUpload`。
     - 同一条 guard 锁住页面不得本地拼 `materials` payload，不能读取 `fileUrl/objectKey/bucket/signedUrl/internalPath` 等材料内部字段。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 认证相关 `verify-miniapp-disability-cert-entry-source.ts`、`verify-miniapp-demo-empty-state-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-accessibility-empty-state-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：首次普通严格循环到真实 API preview smoke 时被沙箱拦截本机 `127.0.0.1:3001`，报 `EPERM`；提权重跑同一全量命令通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783480518988`，职位 ID `job-4`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 11:16:09 CST`。

### 3. 风险与边界

1. 本轮不改运行时代码，不改 API/shared-kernel/企业端/平台端，不新增跨端状态、DTO 或权限码。
2. 认证精简页目前仍不提交正式材料，只给本地选图与 readiness 反馈；真实材料 payload 接入需要 API/shared-kernel 契约确认后另开任务。
3. API dev server 为验证真实 preview smoke 临时启动在 `127.0.0.1:3001`；本轮代码不依赖新增服务状态。
4. 未重启小程序服务：本轮只改 verify/docs，不改运行时页面、接口、路由、环境变量或构建配置；无需刷新小程序验收服务。

## 小程序职位详情申请入口 ponytail 收尾

更新日期：2026-07-08

本轮为 `MP-JOB-DETAIL-APPLY-READINESS-PONYTAIL-CLOSEOUT-02`，在独立分支 `fix/mp-job-detail-apply-readiness-closeout-20260708` 完成。

### 1. 盘点与改动

1. 运行时盘点
   - `apps/mp/src/pages/jobs/detail.vue` 已展示 `查看投递条件`，并有说明 `进入投递前会先校验简历和认证资料，当前页面不会直接提交投递。`
   - 详情页未出现 `立即投递`、`立即申请`、`申请成功`、`投递成功`、`已提交投递`、`沟通成功` 等假成功文案。
   - 点击申请入口时，详情页先判断 `job.value`，再用 `job.value.id` 跳转 `/pages/applications/check?jobId=...`，不会在无职位数据时打开校验页。
   - `apps/mp/src/pages/applications/check.vue` 读取 route `jobId` 后，用同一 `jobId` 执行 `loadApplicationCheckData()`、`precheckApplication()` 和 `createApplication()`。
   - `createApplication(jobId)` 已经通过 `miniapp-application-api.ts` 调用正式 `/api/v1/miniapp/applications` seam；校验页的 `投递成功` 只在 API create 返回 `created.value` 后显示，不是详情页本地伪成功。
2. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
     - 复用已有 `applicationCheckSource` 读取，避免重复 `readSource()`。
     - 新增详情页申请入口 guard：必须用 adapter job id 跳转校验页，且缺少职位数据时显示安全不可用提示。
     - 新增校验页 jobId guard：route `jobId` 必须贯穿详情读取、precheck、正式 create seam。
   - 未改 runtime UI、adapter、API、shared-kernel、企业端或平台端。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-request-boundary.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过；真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位标题 `小程序预览联调职位 1783479698584`，职位 ID `job-34`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 11:02:12 CST`。

### 3. 风险与边界

1. 本轮不改运行时代码，不改 API/shared-kernel/企业端/平台端，不新增跨端状态、DTO 或权限码。
2. 详情页仍只是申请前置入口；正式投递发生在投递校验页并依赖 miniapp application API create seam。
3. 若后续产品要把详情页主按钮改成直接投递，需要先确认正式投递 UX、重复投递、失败态和简历/认证阻断规则，不能在详情页本地伪成功。
4. 未重启服务：本轮只改 verify/docs，不改运行时页面、接口、路由、环境变量或构建配置；无需刷新本地验收服务。

## 小程序职位/认证 guard 二次瘦身

更新日期：2026-07-08

本轮为 `MP-PONYTAIL-JOB-CERT-GUARD-SLIM-02`，在独立分支 `refactor/mp-ponytail-job-cert-guard-slim-20260708` 完成。

### 1. 改动

1. `apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts`
   - 删除 4 个重复源码读取：`job-adapter.ts`、`jobs/index.vue`、`JobHomeFilters.vue`、`profile.fixture.ts`。
   - 删除已由 `verify-miniapp-job-api-source.ts` / `verify-miniapp-request-boundary.ts` 覆盖的职位列表本地 fallback、API 失败不转空态、刷新失败、loadMore 失败、`jobListRequestVersion` 竞态保护重复断言。
   - 删除已由 `verify-miniapp-job-api-source.ts` / `verify-miniapp-accessibility-empty-state-source.ts` 覆盖的职位 tab 不展示求职期望入口、“我的”保留求职期望入口重复断言。
   - 保留最小 smoke：职位空态安全中文文案、残疾人认证精简表单结构、旧认证卡片不回流、不直连上传/提交、不伪成功。
2. 净减少
   - 重点 5 个 guard 文件总行数：`1166 -> 1121`，净减少 45 行。
   - 本轮没有继续删除 `verify-miniapp-disability-cert-entry-source.ts` 的材料 provider、提交 readiness、共享 DTO 边界断言；这些仍是认证主门禁，硬删会削弱关键边界。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-demo-empty-state-source.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过；真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位标题 `小程序预览联调职位 1783479175943`，职位 ID `job-33`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 10:54:21 CST`。

### 3. 风险与边界

1. 本轮是 verify guard 瘦身，不改小程序 runtime UI，不改 API/shared-kernel/企业端/平台端。
2. 关键边界仍保留在更贴近职责的脚本：职位 API/source/分页/详情在 `verify-miniapp-job-api-source.ts`，请求和 fake success 边界在 `verify-miniapp-request-boundary.ts`，求职期望“我的”入口与全局可见文案在 `verify-miniapp-accessibility-empty-state-source.ts`，认证提交/材料边界在 `verify-miniapp-disability-cert-entry-source.ts`。
3. 未重启服务：本轮只改 verify/docs，不改运行时页面、接口、路由、环境变量或构建配置；无需刷新本地验收服务。

## 小程序职位详情申请 readiness 收尾

更新日期：2026-07-08

本轮为 `MP-JOB-DETAIL-APPLY-READINESS-CLOSEOUT-01`，在独立分支 `feat/mp-job-detail-apply-readiness-closeout-20260708` 完成。

### 1. 盘点与改动

1. 详情页字段与状态盘点
   - `apps/mp/src/pages/jobs/detail.vue` 已通过 `loadJobDetailWithState(jobId)` 从 adapter 拉取真实职位详情，支持列表进入的 `id` 和直达 `jobId`，不依赖列表缓存。
   - mapper 已为职位名称、企业名称、薪资、城市/地址、经验/学历、标签/福利、职位描述、企业说明、发布时间、上架状态、招聘人数、工作时间、距离等字段提供安全占位。
   - 404/下架/网络失败走 adapter 提供的 `RuntimeState`：不可用态返回职位首页，错误态可重试；页面不展示 raw undefined/null/statusCode/token/session。
2. 申请入口盘点
   - 底部主按钮仍是 `查看投递条件`，点击进入 `/pages/applications/check?jobId=...` 做投递前置校验。
   - 页面已有说明：`进入投递前会先校验简历和认证资料，当前页面不会直接提交投递。`
   - 当前未接正式投递 API；本轮不伪造投递、申请或沟通成功。
3. 本轮实际改动
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts`
     - 扩展详情页字段 guard：锁住 `jobDetail.statusText`、`jobDetail.workTime`、`benefitText`、`jobDetail.workAddress` 继续从 adapter view model 展示。
     - 新增反向 guard：详情页不得出现 `立即投递`、`立即申请`、`申请成功`、`投递成功`、`已提交投递`、`沟通成功` 等伪成功文案。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过；真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位标题 `小程序预览联调职位 1783477433032`，职位 ID `job-31`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 10:24:18 CST`。

### 3. 风险与边界

1. 本轮不改 API/shared-kernel/企业端/平台端，不新增跨端状态、DTO、权限码。
2. 正式投递/立即沟通 API 仍未在详情页接入；当前详情页只进入投递条件校验，不直接提交投递。
3. 若后续 API 补充薪资月数、工作时间结构化字段、企业认证展示细则或正式投递动作，需要在 adapter/mapper 层接入，不应散落到页面。

## 小程序职位列表刷新分页功能收尾

更新日期：2026-07-08

本轮为 `MP-JOB-LIST-PAGINATION-REFRESH-FINAL-01`，在独立分支 `feat/mp-job-list-pagination-refresh-final-20260708` 完成。

### 1. 盘点与改动

1. 运行时盘点
   - `apps/mp/src/pages/jobs/index.vue` 已支持 `onLoad` 首屏请求第 1 页、`onShow` 回到底部职位 tab 后刷新第 1 页、`onPullDownRefresh` 下拉刷新第 1 页、`onReachBottom` 下滑加载下一页。
   - `refreshJobs()` 使用 `loadJobHomePageData({ page: 1, pageSize: JOB_LIST_PAGE_SIZE })` 替换当前列表；下拉刷新 finally 调用 `uni.stopPullDownRefresh()`。
   - `loadMoreJobs()` 使用 `page: homeData.value.page + 1` 和 `pageSize: JOB_LIST_PAGE_SIZE` 加载下一页并追加，失败时保留已有列表并显示安全重试。
   - `jobListRequestVersion` 继续判废旧 refresh/loadMore 响应，避免旧请求污染新列表。
   - `JOB_LIST_PAGE_SIZE = 20` 仍由 `job-adapter.ts` 统一导出，页面不散落魔法数字。
2. 本轮改动
   - `apps/mp/scripts/verify-miniapp-job-api-source.ts` 增加 1 条最小 guard：锁住职位页 `onLoad` 必须触发 `refreshJobs({ source: 'initial' })`，确保首屏走真实职位列表第 1 页加载。
   - 未改运行时页面；现有运行时已满足本轮真实职位列表刷新分页功能收尾要求。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过；真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位标题 `小程序预览联调职位 1783476942722`，职位 ID `job-30`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 10:17:33 CST`。

### 3. 风险与边界

1. 本轮不改 API/shared-kernel/企业端/平台端，不新增跨端状态、DTO、权限码。
2. 职位列表分页依赖当前 `/api/v1/miniapp/jobs` 返回 pagination；若后续 API 分页字段变化，需要同步更新 `miniapp-job-mapper.ts` 的分页解析。
3. 职位展示不按求职期望过滤；求职期望功能仍保留在“我的”入口。

## 小程序 demo guard ponytail 瘦身

更新日期：2026-07-08

本轮为 `MP-PONYTAIL-DEMO-GUARD-SLIM-01`，在独立分支 `refactor/mp-ponytail-demo-guard-slim-20260708` 完成。

### 1. 改动

1. `apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts`
   - 删除 3 个重复源码读取：`JobListSection.vue`、`profile/index.vue`、`mp-navigation.ts`。
   - 删除已由 `verify-miniapp-job-api-source.ts` 覆盖的 RuntimeState、raw backend/fallback/mock、jobList 失败态重复断言。
   - 删除已由 `verify-miniapp-accessibility-empty-state-source.ts` 覆盖的“我的”页 action grid/navigation facade 重复断言。
   - 删除已由认证专项 guard 覆盖的本地 chooseImage/previewImage 细节断言，仅保留精简表单和不伪成功/不直连 API 的关键边界。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 删除 1 条与上一行完全相同的材料类别 fixture 断言。
   - 删除 1 条已由更宽旧卡片文案断言覆盖的 `认证进度` 单项断言。
3. 净减少
   - 四个重点 guard 文件总行数：878 -> 843，净减少 35 行。
   - 没有继续删除 `verify-miniapp-job-api-source.ts` 和 `verify-miniapp-accessibility-empty-state-source.ts` 的主断言，因为它们分别承接职位 API/分页/详情和全局空态/入口边界；硬删会削弱合并门禁。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-demo-empty-state-source.ts`：通过。
2. 定向 `verify-miniapp-disability-cert-entry-source.ts`：通过。
3. 全量 `apps/mp/scripts/verify-miniapp-*`：通过；真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位标题 `小程序预览联调职位 1783476322645`，职位 ID `job-29`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
8. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 10:06:27 CST`。

### 3. 风险与边界

1. 本轮是 verify guard 瘦身，不改小程序 runtime UI，不改 API/shared-kernel/企业端/平台端。
2. 关键检查仍保留在更贴近职责的脚本里：职位 API/source 在 `verify-miniapp-job-api-source.ts`，全局空态/入口在 `verify-miniapp-accessibility-empty-state-source.ts`，认证页主边界在 `verify-miniapp-disability-cert-entry-source.ts`。
3. 未继续合并大型 guard 文件，避免在演示前把职位分页、详情、认证上传边界门禁剪弱。

## 小程序演示空态与关键入口 guard

更新日期：2026-07-08

本轮为 `MP-DEMO-JOB-CERTIFICATION-EMPTY-STATE-GUARD-01`，在独立分支 `test/mp-demo-job-certification-empty-state-guard-20260707` 完成。

### 1. 改动

1. `apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts`
   - 新增演示复盘聚合 guard，只读源码，不改运行时 UI。
   - 锁住职位首页空态：清空职位数据后必须显示 `暂无匹配职位` 等安全中文，不出现 raw null/undefined、statusCode、token/session，也不把 mock/fallback 职位伪装成真实上架职位。
   - 锁住职位首页失败态：refresh 失败进入 error runtime，loadMore 失败保留已加载列表并显示 `更多职位加载失败，请稍后重试` / `重试加载更多`，继续保留 `jobListRequestVersion` 竞态保护。
   - 锁住求职期望入口：职位 tab / `JobHomeFilters` 不出现求职期望 tab 或入口，“我的”常用功能仍通过 navigation facade 保留 `求职期望` 入口。
   - 锁住残疾人认证页：只保留 `残疾人认证` 标题/状态、残疾证正反面上传、残疾人姓名、证件号和 `提交审核`，不回流 `账号资质`、`认证进度`、`暂不能提交认证资料`、`后续能力`、`待上传材料` 等旧卡片。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-demo-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-demo-empty-state-source.ts`：通过。
2. 相邻 `verify-miniapp-job-api-source.ts`、`verify-miniapp-accessibility-empty-state-source.ts`、`verify-miniapp-disability-cert-entry-source.ts`、`verify-miniapp-request-boundary.ts`：通过。
3. 全量 `apps/mp/scripts/verify-miniapp-*`：通过。首次全量循环中 `verify-miniapp-job-real-api-preview-smoke.ts` 因本机 API 3001 未监听失败；随后启动 `pnpm dev:api`，`/api/v1/health` 返回 200 后重跑单独 preview smoke 和带 `set -e` 的全量 verify，全部通过。真实 API preview smoke 使用本机 `http://127.0.0.1:3001`，测试职位标题 `小程序预览联调职位 1783474112364`，职位 ID `job-3`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
8. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-08 09:29:20 CST`。

### 3. 风险与边界

1. 本轮是 guard/docs 小包，不改变用户可见运行时 UI。
2. 不改 API/shared-kernel/企业端/平台端，不新增跨端状态、DTO、权限码。
3. 真实材料上传、真实 OCR、真实提交审核仍未接入；职位真实 API 本机预览仍依赖 `http://127.0.0.1:3001`，真机需要 LAN `VITE_MP_API_BASE_URL`。

## 小程序残疾人认证页精简表单

更新日期：2026-07-07

本轮为 `MP-DISABILITY-CERTIFICATION-SIMPLE-FORM-UX-01`，在独立分支 `feat/mp-disability-certification-simple-form-20260707` 完成。

### 1. 改动

1. `apps/mp/src/pages/certification/disability.vue`
   - 移除页面对 `CertificationStatusHero`、`CertificationProgressPanel`、`RuntimeState`、`SafeMaterialPreview`、`CertificationCapabilityGaps` 的组合渲染。
   - 顶部改为 `残疾人认证` 标题和 `StatusBadge` 状态标签，状态仍来自 `loadDisabilityCertificationView()` 的 adapter view model。
   - 新增残疾证正面、反面两个上传卡片；当前只用 `uni.chooseImage` 做本地图片选择，并用 `uni.previewImage` 预览，不接真实上传。
   - 新增 `残疾人姓名`、`证件号` 两个可编辑输入框，默认值作为 OCR 识别占位，用户可修改。
   - 底部按钮文案固定为 `提交审核`；点击时校验正反面图片、姓名、证件号，未完整时给安全中文提示，完整时提示 `提交审核能力准备中`，不伪造提交成功。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 更新认证页结构 guard：锁住精简表单、正反面上传、姓名/证件号输入、底部提交审核。
   - 反向锁住旧卡片文案和组件不回流。
   - 保留不直连 API、不暴露 raw 材料字段、不伪造上传/提交/认证成功的安全 guard。
3. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 更新认证页无障碍/空态 guard，要求大字模式下仍是可读表单，并禁止旧 pending/progress/future capability 卡片回流。
4. `apps/mp/scripts/verify-miniapp-bottom-action-bar-source.ts`
   - 更新认证页底部按钮 guard 为 `提交审核`。
5. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 更新认证页请求边界：页面只允许本地 `chooseImage`/`previewImage`，不得直接 `downloadFile`、`uploadFile`、`request` 或拼 API path。

### 2. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-bottom-action-bar-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do ...; done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-disability-cert-entry-source.ts`、`verify-miniapp-accessibility-empty-state-source.ts`、`verify-miniapp-bottom-action-bar-source.ts`、`verify-miniapp-request-boundary.ts`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`：通过；真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位标题 `小程序预览联调职位 1783424618641`，职位 ID `job-3`。`127.0.0.1:3001` 仅适用于本机预览，真机仍需 LAN `VITE_MP_API_BASE_URL`。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍为既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；微信预览配置 normalize/verify 通过；Sass legacy JS API warning 仍为既有非阻断。
7. `git diff --check`：通过。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-07 19:44:38 CST`。

### 3. 风险与边界

1. 本轮是演示优先的页面精简，不代表真实 OCR、真实材料上传、真实提交审核或认证生产闭环完成。
2. 本地图片只存在页面运行态，不提交、不保存材料地址、不展示 objectKey/signedUrl/bucket/internalPath/auditLog 等 provider 内部字段。
3. 提交按钮保留入口和前端完整性提示，但完整后只提示 `提交审核能力准备中`，不显示 `提交成功`。
4. 不改 API/shared-kernel/企业端/平台端，不新增跨端状态、DTO、权限码。

## 小程序我的页求职期望入口 guard

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `test/mp-my-job-expectation-entry-guard-20260707` 完成 `MP-MY-JOB-EXPECTATION-ENTRY-GUARD-01`：

1. 锁住求职期望入口只保留在“我的”页常用功能。
2. 锁住职位 tab / `JobHomeFilters` 不再出现求职期望 tab、管理入口或路由入口。
3. 保留求职期望页面、adapter、编辑 readiness 文案和保存不可用逻辑，不删除功能本身。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 新增 `ProfileActionGrid`、`mp-navigation`、职位首页 source 读取。
   - 断言 `profile.fixture` 中 `id: 'expectations'` / `label: '求职期望'` 仍通过 `target: { type: 'jobExpectations' }` 暴露。
   - 断言“我的”页 `ProfileActionGrid` 通过 `runMockNavigation(item.target)` 走统一 navigation facade。
   - 断言 `mp-navigation` 的 `jobExpectations` 只跳转 `/pages/jobs/expectations`。
   - 断言职位首页 source 不含 `jobExpectations`、`求职期望`、`管理求职期望`、`openExpectations`、`:expectations`。
2. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 加强职位首页 guard：职位 tab 不得保留求职期望入口文案或 navigation target。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 纳入“我的页保留唯一求职期望入口”的 coverage guard。

### 3. 验证结果

1. 定向 job API/source、request-boundary、mapper、accessibility、coverage guard 均通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*` 通过；真实 API preview smoke 通过，测试职位标题 `小程序预览联调职位 1783419188384`、职位 ID `job-24`，本机 API base `http://127.0.0.1:3001`。
3. `@nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过。
4. `git diff --check` 通过。
5. `build` / `build:mp-weixin` 仍有 Sass legacy JS API warning，为既有非阻断提示。

预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
预览目录生成时间：`2026-07-07 18:13:22 CST`。

### 4. 风险与边界

1. 本轮是 guard/docs 小包，不改变运行时用户可见业务行为。
2. 后续如调整“我的”页常用功能或职位首页导航，必须继续保证求职期望入口不回到职位 tab。
3. 真机预览仍不能使用 `127.0.0.1:3001`，需要 LAN `VITE_MP_API_BASE_URL`。

## 小程序职位卡片密度小修

更新日期：2026-07-07

本轮为 `MP-JOB-CARD-DENSE-SPACING-POLISH-01`：普通模式 `--jobs-list-top-gap` 收紧到 `8rpx`，大字模式收紧到 `12rpx`，并保留 `职位已更新` 刷新反馈槽、分页、loadMore retry 与 `jobListRequestVersion` 保护。定向 verify、全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin` 均通过，预览目录时间 `2026-07-07 18:08:35 CST`。

## 小程序职位列表刷新反馈 smoke

更新日期：2026-07-07

本轮为 `MP-JOB-LIST-REFRESH-FEEDBACK-SMOKE-02` source guard：锁住下拉刷新成功后显示 `职位已更新`、刷新失败不清空旧列表、回 tab 静默刷新不显示成功反馈槽、顶部反馈槽高度和文案不回退。定向 verify、全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin` 均通过，预览目录时间 `2026-07-07 18:02:54 CST`。

## 小程序职位详情字段安全展示

更新日期：2026-07-07

本轮为 `MP-JOB-DETAIL-FIELD-SAFE-COPY-01`：职位详情缺失招聘人数、详细地址、距离、企业说明等字段时继续走 mapper/view model 安全占位，不显示 raw null/undefined，也不编造具体数据。定向 verify、全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin` 均通过，预览目录时间 `2026-07-07 17:59:55 CST`。

## 小程序职位首页筛选 readiness polish

更新日期：2026-07-07

本轮为 `MP-JOB-FILTER-READINESS-POLISH-01`：城市、筛选、quick filter 点击后都给出 readiness 提示，并说明当前职位列表不会改变；不接真实筛选 API，不改变职位列表 query。定向 verify、全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin` 均通过，预览目录时间 `2026-07-07 17:55:30 CST`。

## 小程序职位首页搜索栏 readiness polish

更新日期：2026-07-07

本轮为 `MP-JOB-HOME-SEARCH-READINESS-POLISH-01`：搜索栏继续位于 quick filter 下方，显示 `稍后开放` readiness，不做假搜索。定向 verify、全量 `verify-miniapp-*`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin` 均通过，预览目录时间 `2026-07-07 17:52:55 CST`。

## 小程序职位列表加载更多失败重试

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `feat/mp-job-list-loadmore-retry-ux-20260707` 完成 `MP-JOB-LIST-LOADMORE-RETRY-UX-01`：

1. 职位列表下一页 loadMore 失败时保留已加载职位，不清空列表，不回退 mock。
2. 底部失败区显示安全中文文案和明确动作 `重试加载更多`。
3. 点击重试继续走同一个下一页 `loadMoreJobs()` seam，不重置到第一页。
4. 保持刷新/下拉刷新/回 tab 静默刷新原行为，继续由 `jobListRequestVersion` 判废旧响应。

### 2. 实际改动

1. `apps/mp/src/components/jobs/JobListSection.vue`
   - 在 loadMore 失败 footer 内增加 `重试加载更多` 按钮。
   - 按钮带 `aria-label="重试加载更多职位"`，普通模式最小高度 `88rpx`，大字模式 `96rpx`。
   - 仍保留 `更多职位加载失败，请稍后重试` 文案，状态不只靠颜色表达。
2. `apps/mp/src/pages/jobs/index.vue`
   - 新增 `retryLoadMoreJobs()`，仅在 `loadMoreFailed` 为 true 时调用 `loadMoreJobs()`。
   - `JobListSection` 通过 `@load-more-retry="retryLoadMoreJobs"` 触发重试。
   - 未改 `refreshJobs()` 与 `loadMoreJobs()` 主流程；`jobListRequestVersion` 判废保护继续生效。
3. verify
   - `verify-miniapp-job-api-source.ts` 锁住重试动作不重置第一页、组件暴露可见可访问按钮。
   - `verify-miniapp-request-boundary.ts` 锁住重试仍走同一 loadMore 下一页流程。
   - `verify-miniapp-accessibility-empty-state-source.ts` 锁住加载更多失败文案、aria label 和按钮文案。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
```

结果：

1. 定向 `job-api-source` / `request-boundary` / `job-api-mapper` / `accessibility-empty-state-source`：通过。
2. 全量 `verify-miniapp-*`：通过。
3. 真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783416872329`、职位 ID `job-17`、本机预览 API base `http://127.0.0.1:3001`。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍是既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 17:34:59 CST`。

### 4. 风险与下一步

1. 本轮重试复用当前 `homeData.value.page + 1` 计算下一页；在失败后列表未被清空且 `page` 未推进，因此会重试同一下一页。
2. 如果用户在失败后触发下拉刷新或切回 tab 刷新，`refreshJobs()` 会清除 `loadMoreFailed` 并递增 `jobListRequestVersion`，旧 loadMore 响应仍会被判废。
3. 真实 API base 仍按小程序预览约束：本机预览可用 `127.0.0.1:3001`，真机需要 LAN `VITE_MP_API_BASE_URL`。
4. Sass legacy JS API warning 仍是既有非阻断。

## 小程序职位详情投递入口反馈 smoke

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `feat/mp-job-detail-action-feedback-smoke-20260707` 完成 `MP-JOB-DETAIL-ACTION-FEEDBACK-SMOKE-01`：

1. 职位详情页底部主按钮仍保持投递前置校验入口，不在详情页伪造投递成功。
2. 用户点击 `查看投递条件` 后给出安全反馈，导航中禁用重复点击，避免多次打开投递前置页。
3. 详情页补充说明：进入投递前会先校验简历和认证资料，当前页面不会直接提交投递。
4. verify 锁住按钮动态文案、重复点击 guard、safe toast 和说明文案。

### 2. 实际改动

1. `apps/mp/src/pages/jobs/detail.vue`
   - 新增 `openingCheck` guard 与 `primaryActionText`。
   - `goCheck()` 在无职位详情时提示 `职位信息暂不可用` 并返回职位首页。
   - `goCheck()` 在导航投递前置页前提示 `正在打开投递条件`，导航过程中主按钮禁用并显示 `正在打开`，`navigateTo.complete` 后复位。
   - 新增说明卡片：`进入投递前会先校验简历和认证资料，当前页面不会直接提交投递。`
2. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 将详情页底部按钮断言改为动态 `primaryActionText`。
   - 新增 `openingCheck`、safe toast、`complete` 复位和说明文案 guard。
3. `apps/mp/scripts/verify-miniapp-bottom-action-bar-source.ts`
   - 更新详情页 `BottomActionBar` 断言，要求 `:primary-disabled="openingCheck"` 与 `:primary-text="primaryActionText"`。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-bottom-action-bar-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
```

结果：

1. 定向 `job-api-source` / `request-boundary` / `job-api-mapper` / `bottom-action-bar-source`：通过。
2. 全量 `verify-miniapp-*`：通过。
3. 真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783415673974`、职位 ID `job-13`、本机预览 API base `http://127.0.0.1:3001`。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍是既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 17:14:43 CST`。

### 4. 风险与下一步

1. 真实投递创建仍由 `/pages/applications/check` 的 create API 结果表达，详情页只提供前置校验入口。
2. 真机预览不能使用 `127.0.0.1:3001`，需要 LAN `VITE_MP_API_BASE_URL`。
3. 地图查看仍是 readiness toast，未接真实地图定位/导航。

## 小程序职位详情收尾重放（分页后）

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `feat/mp-job-detail-closeout-after-pagination-20260707` 完成 `MP-JOB-DETAIL-CLOSEOUT-REBASE-AFTER-PAGINATION-01`：

1. 基于 `main@c98d3b4` 重放详情页收尾，避免旧详情分支覆盖刷新/分页主线。
2. 保留职位页下拉刷新、回 tab 静默刷新、20 条分页追加、顶部刷新反馈槽和 `jobListRequestVersion` 竞态判废。
3. 详情直达支持 `id/jobId`，按真实 miniapp detail API 拉取，不依赖列表缓存。
4. 详情页展示职位名、企业名、薪资、薪资月数安全说明、城市/地址、经验/学历、标签/福利、职位描述、企业说明、发布时间、上架状态说明。
5. 字段缺失时由 mapper/view model 提供安全占位，不展示 raw `undefined/null`；API 失败/404/下架不 fallback mock。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-job-mapper.ts`
   - 保留分页主线的 `mapMiniappJobListPageResponse()` 与 `extractPagination()`。
   - 为详情 view model 增加 `companyDescription/statusDescription/publishedAtText`。
   - `companyDescription` 支持 `companyDescription/companyIntro/companyIntroduction/businessDescription` 多种来源，缺失显示 `企业说明待同步`。
   - `publishedAtText` 格式化为 `YYYY-MM-DD 发布`，缺失或不可解析显示 `发布时间待同步`。
   - `distanceText` 缺失显示 `距离待同步`。
2. `apps/mp/src/pages/jobs/detail.vue`
   - `onLoad` 同时接受 `id` 与 `jobId` query。
   - 补岗位标签、无障碍标签、福利缺省、薪资月数安全说明、发布时间、企业说明、状态说明。
   - 地图按钮显示 `地图查看能力准备中` readiness toast。
   - 底部操作改为 `查看投递条件` + `返回职位首页`，主按钮进入投递前置校验，不在详情页伪造投递成功。
3. `apps/mp/src/adapters/application-adapter.ts`
   - 同步 `missingJobSummary` 的新增安全字段，避免投递前置页 fallback 缺字段。
4. verify
   - `verify-miniapp-job-api-source.ts` 同时锁住分页主线 guard 和详情页新 guard：分页 API/page seam、`jobListRequestVersion`、详情 `id/jobId` 直达、核心字段展示、无 raw `undefined/null/statusCode/token/session`。
   - `verify-miniapp-job-api-mapper.ts` 同时保留分页 mapper 断言，并新增详情安全占位和发布时间断言。
   - `verify-miniapp-bottom-action-bar-source.ts` 更新详情底栏预期为 `查看投递条件`，防止误写为详情页本地投递成功。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `job-api-source` / `request-boundary` / `job-api-mapper`：通过。
2. 全量 `verify-miniapp-*`：通过。
3. 真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783413344950`、职位 ID `job-11`、本机预览 API base `http://127.0.0.1:3001`。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍是既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 16:35:56 CST`。
8. `git diff --check`：通过。

### 4. 风险与下一步

1. 薪资月数目前 API 未给稳定字段，本轮只展示 `以企业发布信息为准` 的安全说明；后续如 API 提供 `salaryMonths` 或等价字段，应只在 mapper/view model 接入。
2. 地图查看仍是 readiness toast，未接真实地图定位/导航。
3. 详情页投递入口仍进入投递前置校验；真实投递成功只由 `applications/check` 的 create API 结果表达。
4. 真机预览不能使用 `127.0.0.1:3001`，需要 LAN `VITE_MP_API_BASE_URL`。

## 小程序职位列表刷新 / 分页 / 顶部反馈槽

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `feat/mp-job-list-refresh-pagination-20260707` 完成 `MP-JOB-LIST-REFRESH-PAGINATION-01`：

1. 职位页支持下拉刷新，刷新时重新请求第 1 页并替换当前列表。
2. 从其他底部 tab 切回职位页时，静默刷新第 1 页，避免企业新上架职位不可见，同时规避 `onLoad` 和首次 `onShow` 双请求。
3. 职位页支持 20 条分页追加；首屏 20 条，触底后请求下一页并追加，不清空既有列表。
4. 缩小搜索栏和首个 JobCard 之间的灰色空隙，并补一个克制的顶部刷新反馈槽：刷新中显示青绿色 spinner，刷新成功后短暂显示 `职位已更新`。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-job-mapper.ts`
   - 保留原 `mapMiniappJobListResponse()` 兼容返回数组。
   - 新增 `mapMiniappJobListPageResponse()`，把 `pagination.page/pageSize/totalItems/totalPages` 保留下来，并计算 `hasMore`。
2. `apps/mp/src/adapters/miniapp-job-api.ts`
   - 新增 `fetchMiniappJobPage()`，让职位页分页 seam 直接消费分页 view model。
   - 兼容 `fetchMiniappJobs()` 仍可返回纯数组给旧调用方。
3. `apps/mp/src/adapters/job-adapter.ts`
   - 新增 `JOB_LIST_PAGE_SIZE = 20` 常量。
   - 新增 `loadJobHomePageData({ page, pageSize })`，让页面只消费 `items/page/pageSize/hasMore` 的安全 view model。
   - 排序兜底仍保留 `publishedAt desc`、同时间 `companyId desc`。
4. `apps/mp/src/pages/jobs/index.vue`
   - 接入 `onPullDownRefresh`、`onReachBottom`、`onShow`。
   - 首次 `onShow` 只做一次跳过，避免和 `onLoad` 重复；后续回到职位页静默刷新第 1 页。
   - 下拉刷新和回 tab 刷新都走同一个 `refreshJobs()` seam；loadMore 走 `loadMoreJobs()` seam。
   - 刷新中不重复刷新；loadMore 中不重复加载；刷新时重置 `loadMoreFailed`。
   - 下拉刷新成功后才显示 `职位已更新`，展示约 `1000ms` 后自动收回；失败时不显示成功文案。
   - 使用 `onHide` + `onBeforeUnmount` 清理 timer，避免页面切走后顶部提示残留。
5. `apps/mp/src/components/jobs/JobListSection.vue`
   - 追加页脚反馈：加载更多时显示小型 spinner + `正在加载更多职位`，加载更多失败时显示 `更多职位加载失败，请稍后重试`。
   - 失败态不清空已有职位卡。
   - 大字模式和普通模式都收紧了静止态列表顶部间距，避免形成整块灰色留白。
6. `apps/mp/src/pages.json`
   - 为 `pages/jobs/index` 开启 `enablePullDownRefresh`。
7. CR 竞态修复
   - `apps/mp/src/pages/jobs/index.vue` 新增 `jobListRequestVersion` 轻量请求版本号。
   - `refreshJobs()` 开始时递增版本，并在成功、失败和 finally 阶段确认版本仍有效；旧 refresh 返回后不能覆盖更新后的列表状态。
   - `loadMoreJobs()` 捕获当前版本，若刷新已开始导致版本变化，则丢弃旧 loadMore 响应，不再追加过期页、重复页或错序职位。
8. verify
   - `verify-miniapp-job-api-source.ts`：新增 `onPullDownRefresh / uni.stopPullDownRefresh() / onReachBottom / pageSize 20 / refreshFeedbackState / 职位已更新 / loadMore append / 间距收紧` 断言。
   - `verify-miniapp-job-api-source.ts`：追加 CR guard，锁住 refresh 递增请求版本、loadMore 只在版本仍有效时追加、旧 refresh 响应会被判废。
   - `verify-miniapp-request-boundary.ts`：锁住分页 page seam、下拉刷新 stop、loadMore safe toast、静默回 tab 刷新。
   - `verify-miniapp-request-boundary.ts`：追加 guard，锁住职位列表 refresh/loadMore 重叠时旧响应失效。
   - `verify-miniapp-job-api-mapper.ts`：补分页 mapper 的 `hasMore`/fallback 断言。
   - `verify-miniapp-accessibility-empty-state-source.ts`：补 loadMore feedback 与顶部间距 source guard。

### 3. 视觉 / 交互口径

1. 静止态
   - 搜索栏下方到首张卡片顶部的默认间距收紧到 `12rpx`。
   - 大字模式对应顶部间距收紧到 `16rpx`，不再保留一整块灰色空隙。
2. 下拉刷新反馈槽
   - 默认高度为 0。
   - 下拉刷新开始后扩展为可见区域，展示青绿色 spinner。
   - 刷新成功后切换为文字 `职位已更新`，约 `1000ms` 后收回。
   - 回到职位 tab 的自动刷新是静默刷新，不弹成功提示。
3. 已知限制
   - 当前没有伪装“真实拖拽距离进度”；因为 uni 生命周期拿不到稳定拖拽距离，本轮只实现“刷新中 / 刷新完成”反馈槽。

### 4. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `job-api-source` / `request-boundary` / `job-api-mapper`：通过。
2. 全量 `verify-miniapp-*`：通过。
3. 真实 API preview smoke 同时通过，测试职位标题 `小程序预览联调职位 1783411336733`、职位 ID `job-6`、本机预览 API base `http://127.0.0.1:3001`。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；`build:preflight` 正常构建 `@nuanyi/shared-kernel`；Sass legacy JS API warning 仍是既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 16:02:29 CST`。
8. `git diff --check`：通过。

### 5. 风险与下一步

1. 本轮分页停止条件依赖 API 分页响应里的 `pagination.totalPages`；如果后续 API 改分页口径，需要优先在 adapter seam 收口，不把 response shape 散到页面。
2. loadMore 失败当前只保留安全 toast 和列表底部失败文案，不提供单独“重试加载更多”按钮；如果用户反馈需要更强恢复动作，可在下一刀补独立按钮。
3. 回到职位 tab 的刷新目前是静默刷新，不显示成功提示；这是为了避免频繁切 tab 时顶部提示干扰阅读。
4. CR 已补 refresh/loadMore 请求版本判废，避免旧 loadMore 在新 refresh 成功后继续追加过期页；后续如果改成可取消请求，也应保留 adapter/page 层的失效保护。

## 小程序职位列表 undefined 筛选修复

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `fix/mp-job-runtime-diagnostics-20260707` 修复用户反馈“小程序还是看不到职位”：

1. 已确认 API `GET http://127.0.0.1:3001/api/v1/miniapp/jobs?page=1&pageSize=20` 返回用户新建职位 `萨达`，`jobId=job-2`，`status=published`。
2. 小程序页面显示空态 `暂无匹配职位`，说明运行时拿到了空列表而不是网络错误。
3. 本轮只修小程序职位列表请求参数，不改 API、shared-kernel、企业端、平台端，不恢复职位页求职期望入口。

### 2. 根因与实际改动

根因：`fetchMiniappJobs()` 把未选择的可选筛选项直接放进 `uni.request` 的 `data`：

```ts
keyword: query.keyword,
city: query.city,
experienceRequirement: query.experienceRequirement,
educationRequirement: query.educationRequirement
```

在微信小程序 GET 请求链路中，这类 `undefined` 可选字段可能被序列化为字符串筛选值。已用本地 API 复现：

```bash
curl -sS 'http://127.0.0.1:3001/api/v1/miniapp/jobs?page=1&pageSize=20&keyword=undefined&city=undefined'
```

结果为 `success=true` 但 `items=[]`，因此页面显示普通空态，用户已上架职位被过滤掉。

实际改动：

1. 新增 `apps/mp/src/adapters/miniapp-job-list-query.ts`。
2. `buildMiniappJobListRequestData()` 默认只发送 `page/pageSize`。
3. `keyword/city/experienceRequirement/educationRequirement` 只有在 trim 后有真实值时才追加到请求数据。
4. `apps/mp/src/adapters/miniapp-job-api.ts` 改为通过该 builder 生成职位列表请求参数。
5. `apps/mp/scripts/verify-miniapp-job-api-mapper.ts` 增加参数构造断言。
6. `apps/mp/scripts/verify-miniapp-job-api-source.ts` 增加 source guard，防止未来再次把可选筛选字段直传给 `uni.request`。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build:mp-weixin
curl -sS 'http://127.0.0.1:3001/api/v1/miniapp/jobs?page=1&pageSize=20'
curl -sS 'http://127.0.0.1:3001/api/v1/miniapp/jobs?page=1&pageSize=20&keyword=undefined&city=undefined'
```

结果：

1. 小程序 job API source/mapper/request boundary 验证均通过。
2. `@nuanyi/mp typecheck` 通过。
3. `@nuanyi/mp lint` 通过。
4. `@nuanyi/mp build:mp-weixin` 通过；Sass legacy JS API warning 为既有非阻断警告。
5. 不带 undefined 筛选的 API 返回 `萨达`：`jobId=job-2`、`status=published`。
6. 带 `keyword=undefined&city=undefined` 的 API 返回 `items=[]`，已验证空态根因。

### 4. 风险与下一步

1. 微信开发者工具需要重新编译或重新导入最新 `apps/mp/dist/build/mp-weixin`，否则仍可能运行旧包。
2. 真机预览仍不能用 `127.0.0.1:3001`，后续真机验收需要局域网可访问的 `VITE_MP_API_BASE_URL`。
3. 本轮没有接真实搜索功能；搜索栏仍是 readiness 入口，不会主动附加 keyword。

## 小程序微信开发者工具 subPackages 热更新兼容修复

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `fix/mp-weixin-preview-devtools-subpackages-20260707` 修复微信开发者工具模拟器启动失败：

1. 错误现象：模拟器报 `TypeError: Cannot read property 'subPackages' of undefined`。
2. 已有 `app.json.subPackages = []` 仍不能覆盖 DevTools hot reload/启动页链路。
3. 本轮只修预览配置生成脚本，不改小程序业务页面/API。

### 2. 根因与实际改动

1. 从 DevTools 日志看到同类错误出现在 `hotreload error TypeError: Cannot read property 'subPackages' of undefined`，说明不是单纯 app.json 缺字段，而是 DevTools 热更新/启动页链路拿到了 undefined 对象。
2. `apps/mp/scripts/normalize-miniapp-weixin-preview-config.mjs`
   - 保留 `appJson.subPackages = []`。
   - 额外补 `appJson.subpackages = []`，兼容旧/不同大小写读取路径。
   - 规范 `dist/build/mp-weixin/project.config.json` 的 `condition.miniprogram.current = 0`，并补默认启动项 `pages/jobs/index`。
   - 如果 `project.private.config.json` 不存在，则创建最小兼容 private config，并补同样的默认启动项。
3. `apps/mp/scripts/verify-miniapp-weixin-preview-config.mjs`
   - 不再只检查 `app.json.subPackages`。
   - 同时检查 `subpackages`、`project.config.json`、`project.private.config.json` 和默认启动页。

### 3. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp build:mp-weixin
```

结果：

1. `build:mp-weixin` 通过，输出 `normalized mp-weixin preview config` 和 `miniapp weixin preview config verification passed`。
2. 生成产物确认：
   - `apps/mp/dist/build/mp-weixin/app.json` 含 `subPackages: []` 和 `subpackages: []`。
   - `apps/mp/dist/build/mp-weixin/project.config.json` 含 `condition.miniprogram.current = 0`，默认 `pathName = pages/jobs/index`。
   - `apps/mp/dist/build/mp-weixin/project.private.config.json` 已生成同样的默认启动页。
3. Sass legacy JS API warning 为既有非阻断警告。

### 4. 风险与下一步

1. 这次已把 DevTools 启动页空 condition 纳入验证；如果模拟器仍失败，下一步不再改业务代码，直接继续查 DevTools 最新日志和缓存状态。
2. 若微信开发者工具已有旧项目缓存，可能需要关闭/重新导入最新预览目录；本轮生成产物已经把配置兼容字段写入目录本身。

## 小程序职位页搜索栏与上架后刷新修复

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `fix/mp-job-home-search-bar-no-expectation-entry-20260707` 完成 `MP-JOB-HOME-SEARCH-BAR-NO-EXPECTATION-ENTRY-01`：

1. 职位页不再展示“求职期望”入口；求职期望只保留在“我的”入口和原页面逻辑里。
2. 职位页搜索从右上角图标按钮改成完整搜索栏，位置在 `全部/附近/最新` quick filter 行下方。
3. 职位 tab 回到前台时重新加载公开职位，避免企业上架后小程序仍停留在旧空列表。

### 2. 根因与实际改动

1. 根因：本地 API 已返回新职位，但职位页只在 `onLoad` 拉取一次；如果用户已经打开过职位 tab，再从企业端/平台端完成审核上架后切回小程序，页面不会触发刷新，容易继续显示旧的空列表。
2. `apps/mp/src/pages/jobs/index.vue`
   - 新增 `onShow` 刷新；首次 `onLoad` 完成后，后续回到职位 tab 会再次 `refreshJobs()`。
   - 移除职位页 `openJobExpectations()` 和 `@open-expectations` 绑定。
3. `apps/mp/src/components/jobs/JobHomeFilters.vue`
   - 移除“求职期望”管理按钮和 `openExpectations` emit。
   - 保留 `全部/附近/最新` quick filter、城市、筛选入口。
   - 在 quick filter 下方新增完整搜索栏，文案与无障碍标签均为 `搜索职位、公司或关键词`。
4. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 锁住职位 tab 必须 `onShow` 刷新。
   - 锁住职位页和 filters 不得再出现 `求职期望/openExpectations` 入口。
   - 锁住搜索栏必须位于 quick filter 下方。
5. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 把旧的“管理求职期望 + 搜索图标”无障碍断言更新为“搜索栏 + 城市/筛选 pending copy + 不暴露求职期望入口”。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build:mp-weixin
curl -sS 'http://127.0.0.1:3001/api/v1/miniapp/jobs?page=1&pageSize=50'
```

结果：

1. 小程序 source/request/accessibility/mapper 验证均通过。
2. `@nuanyi/mp typecheck` 通过。
3. `@nuanyi/mp lint` 通过。
4. `@nuanyi/mp build:mp-weixin` 通过；Sass legacy JS API warning 为既有非阻断警告。
5. 本地 API 3001 返回 `萨达`：`jobId=job-2`、`status=published`、`publishedAt=2026-07-07T06:51:53.800Z`。
6. 生成包反查：`pages/jobs/index.js` 含 `onShow` 刷新；`components/jobs/JobHomeFilters.wxml` 含搜索栏 `搜索职位、公司或关键词`；职位页生成包不含 `管理求职期望/openExpectations`。

### 4. 风险与下一步

1. 搜索栏当前仍是 readiness 入口，点击提示“搜索职位功能准备中”，本轮不接真实搜索查询。
2. 如果用户在微信开发者工具仍看不到 `萨达`，优先确认导入目录是否为本轮预览目录，并重新编译/清缓存；API 当前已确认能返回该职位。
3. 真机预览不能用 `127.0.0.1:3001`，需要后续改为局域网可访问 API base。

## 小程序微信开发者工具预览配置修复

更新日期：2026-07-07

### 1. 本轮目标

在独立分支 `fix/mp-weixin-preview-subpackages-config-20260707` 处理微信开发者工具导入 `mp-weixin` 后模拟器启动失败的问题：

1. 复核截图错误 `Cannot read property 'subPackages' of undefined` 与当前构建产物。
2. 不改业务页面、不改职位接口、不新增 mock/fallback，只修构建产物预览配置。
3. 给 `build:mp-weixin` 增加产物自检，防止后续再次生成缺少 `subPackages` 的 `app.json`。

### 2. 根因与实际改动

1. 当前 `apps/mp/dist/build/mp-weixin/app.json` 是合法 JSON，但缺少 `subPackages` 字段；微信开发者工具当前版本在预览启动链路读取该字段时崩溃。
2. 新增 `apps/mp/scripts/normalize-miniapp-weixin-preview-config.mjs`：构建后读取 `dist/build/mp-weixin/app.json`，如果没有 `subPackages`，补为 `[]`。
3. 新增 `apps/mp/scripts/verify-miniapp-weixin-preview-config.mjs`：校验 `app.json` 存在且 `subPackages` 是数组。
4. `apps/mp/package.json` 的 `build:mp-weixin` 串联 `uni build -p mp-weixin`、normalize、verify，确保每次生成的预览目录都带兼容字段。

### 3. 行为边界

1. 本轮只影响小程序微信预览产物配置，不改变 H5 构建、页面运行态、API base、职位列表/详情业务逻辑。
2. 不新增分包、不移动页面、不改变 `pages.json` 路由结构；`subPackages: []` 只是显式声明当前没有分包。
3. 这只是用户验收前置自检修复；最终能否在用户本机微信开发者工具启动成功，仍以用户重新导入/编译结果为准。

### 4. 验证结果

已执行：

```bash
pnpm --filter @nuanyi/mp build:mp-weixin
node apps/mp/scripts/verify-miniapp-weixin-preview-config.mjs
```

结果：

1. 修复前：`verify-miniapp-weixin-preview-config.mjs` 失败，原因是 `app.json` 没有 `subPackages` 数组。
2. 修复后：`build:mp-weixin` 通过，并输出 `normalized mp-weixin preview app.json` 与 `miniapp weixin preview config verification passed`。
3. 修复后产物 `apps/mp/dist/build/mp-weixin/app.json` 包含 `"subPackages": []`。

### 5. 风险与下一步

1. 如果用户仍无法预览，下一步优先排查导入目录是否为最新主仓 `/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/dist/build/mp-weixin`，以及微信开发者工具缓存/项目私有配置。
2. Sass legacy JS API warning 仍是既有非阻断警告，本轮不处理。

## 当前边界

小邓负责 `apps/mp`，不改企业端、平台端、API 或公共底座。职位可见性切片不改 shared-kernel 契约/状态/DTO/权限码，不新增小程序本地职位 fixture；status adapter 切片不接真实微信/OSS，不改变用户可见业务行为，只把既有状态展示 tone 决策从页面组件收回到 adapter/view model。

小程序后续继续遵守：

1. 视觉采用 Figma `配色方案 3 / 通用简约版`。
2. 主 tab 仍为 `职位`、`记录`、`我的`，消息不是主 tab。
3. mock 数据集中在小程序 adapter，不散落页面。
4. 行业、学历、经验、残疾类别、职位状态、投递状态等公共字典不得页面硬编码。
5. 表单和状态必须有文字说明，不能只靠颜色表达。

## 小程序职位排序改直出并去掉 expectation 展示 tab

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `fix/mp-job-ranking-no-expectation-tabs-20260707` 完成 `MP-JOB-RANKING-NO-EXPECTATION-TABS-01`：

1. 职位首页不再按求职期望 tab 展示或过滤公开职位，改为直接展示公开职位排序结果。
2. 当前排序兜底规则固定为 `publishedAt desc`，若相同则 `companyId desc`，即使 API 返回顺序异常也保持稳定。
3. 去掉职位首页和 `JobHomeFilters` 里与 expectation tab 展示相关的 UI/代码，但保留求职期望页面、入口能力和编辑逻辑本身。

### 2. 实际改动

1. `apps/mp/src/pages/jobs/index.vue`
   - 去掉职位首页对 `expectations` prop 的消费，不再把求职期望作为职位展示 tab。
   - 保留 `openJobExpectations()` 入口能力，仍可跳转 `/pages/jobs/expectations`。
2. `apps/mp/src/components/jobs/JobHomeFilters.vue`
   - 移除 expectation scroll/tab 区块、`expectations` props 和相关渲染代码。
   - 保留城市、筛选、快捷筛选提示，以及一个独立的“求职期望”管理入口；该入口不再参与职位展示排序或过滤。
3. `apps/mp/src/pages/jobs/job-view.ts`
   - 删除只为 expectation tab 展示服务的 `getExpectationAriaLabel()`。
   - 保留 quick filter 的安全提示文案函数。
4. `apps/mp/src/adapters/job-adapter.ts`
   - 去掉 `JobHomeViewModel` 中与职位展示 tab 绑定的 `expectations` / `activeExpectation` 字段。
   - 新增 `parsePublishedTimestamp()` 与 `sortRankedJobs()`，在小程序端对公开职位列表增加稳定排序兜底：`publishedAt desc`，若相同则 `companyId desc`。
5. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 锁住 job adapter 不再依赖 expectation tab 状态。
   - 锁住职位列表排序兜底必须继续保留 `publishedAt desc`、`companyId desc`。
   - 锁住职位首页不再渲染 expectation tab。
6. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 锁住公开职位 list/detail seam 不再依赖 `activeExpectation`、`expectation-scroll`、`getExpectationAriaLabel` 一类 expectation tab 展示痕迹。
   - 锁住排序兜底继续停留在 adapter seam，不把排序状态散到页面。
7. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 把职位首页 filters 的无障碍断言从“新增求职期望 + 搜索职位”改为“管理求职期望 + 搜索职位”。
   - 锁住 filters 不再渲染 expectation scroll/tab，但仍保留用户可达的求职期望入口和城市/筛选文案。

### 3. 行为边界

1. 只改 `apps/mp` 职位首页、filters、job adapter、相关 verify 和本 handoff/current-snapshot；不改 API、shared-kernel、企业端、平台端。
2. 求职期望页面、adapter、保存/编辑逻辑保留，不删除。
3. 不新增状态/权限码/DTO，不恢复 mock，不引入重依赖。

### 4. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-job-api-source.ts`：通过。
2. `verify-miniapp-request-boundary.ts`：通过。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；先执行 `build:preflight`，显式构建 `@nuanyi/shared-kernel`，Sass legacy JS API warning 仍是既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；包含既有 preview config normalize/verify；Sass legacy JS API warning 仍是既有非阻断。
7. `git diff --check`：通过。
8. 预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 14:31:51 CST`。

### 5. 风险与下一步

1. 当前“附近/最新/筛选”仍是预留入口和安全提示，不变成 expectation tab 的替代筛选状态机。
2. 排序兜底只保证小程序端展示稳定，不替代 API 侧正式算法；后续如接入真实算法字段，应优先从 API/shared-kernel 契约进入，而不是在页面里新增本地排序状态机。
3. 本轮保留求职期望页面、入口和编辑逻辑，但职位首页不再展示 expectation tab；如果后续产品需要把求职期望再次参与推荐或过滤，应从正式算法/查询契约进入，而不是恢复页面本地 tab 驱动。

## 小程序真实 API 预览 smoke / 用户验收包

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `test/mp-job-real-api-preview-smoke-20260707` 完成 `MP-JOB-REAL-API-PREVIEW-SMOKE-01`：

1. 盘点 `verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`miniapp-job-api.ts`、`mp-config.ts` 的真实 API 预览边界。
2. 补一条本机 `VITE_MP_JOB_DATA_SOURCE=api`、`VITE_MP_API_BASE_URL=http://127.0.0.1:3001` 条件下的真实 API 验收前置自检脚本。
3. 交付“待用户验收”步骤：微信开发者工具里的列表/详情/错误态/重试态手动路径、应见现象、以及本机预览与真机 LAN API base 的边界说明。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-job-real-api-preview-smoke.ts`
   - 新增本机真实 API 预览 smoke：先检查 `http://127.0.0.1:3001/api/v1/health` 返回 HTTP 200 且 `ok=true`。
   - 通过 enterprise/admin/public HTTP 路径真实创建、提审、审核通过并发布一个唯一职位，再用小程序公开 `/api/v1/miniapp/jobs` 与 `/api/v1/miniapp/jobs/:id` 读取。
   - 读取结果继续通过 `mapMiniappJobListResponse()`、`mapMiniappJobDetailResponse()` 校验，确认小程序 list/detail seam 能消费真实已发布职位。
   - 输出测试职位标题、职位 ID、API base 和“`127.0.0.1:3001` 仅适用于本机预览，真机需 LAN API base”提示。
   - 缺失详情继续要求保持 HTTP 404，不把失败态伪装成 mock/fallback 或成功职位。
2. 现有 `verify-miniapp-job-api-source.ts` / `verify-miniapp-request-boundary.ts`
   - 本轮仅复用现有 source guard，不新增 runtime 页面逻辑。
3. 文档
   - 本轮 handoff/current-snapshot 改成交付“验收前置自检通过 / 待用户验收”，不写“用户验收完成/验收通过/生产闭环完成”。

### 3. 行为边界

1. 本轮只改小程序 scripts/docs，不改 API、shared-kernel、企业端、平台端。
2. 不新增 DTO、状态、权限码，不接真实微信/OSS，不伪造投递成功。
3. 真实 API smoke 只覆盖本机预览契约：`127.0.0.1:3001` 适合本机开发者工具预览，不是手机真机方案；真机仍需把 `VITE_MP_API_BASE_URL` 指向可访问的 LAN 地址。

### 4. 待用户验收

验收前置自检通过后，用户在微信开发者工具中可按下面步骤手动确认：

1. 导入目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`。
2. 预览环境：
   - `VITE_MP_JOB_DATA_SOURCE=api`
   - `VITE_MP_API_BASE_URL=http://127.0.0.1:3001`
   - 说明：`127.0.0.1:3001` 只适合本机开发者工具预览；真机需要改成局域网可访问的 API base。
3. 打开路径：
   - 底部 tab 进入“职位”页。
   - 在职位列表中查找本轮 smoke 生成的测试职位标题。
   - 点击职位卡进入 `/pages/jobs/detail?id=<jobId>`。
4. 预期现象：
   - 列表页可看到真实 API 返回的职位卡，不显示 mock/fallback/模拟成功文案。
   - 卡片点击后进入详情页，标题、薪资、公司、地址等信息与列表一致。
   - 详情页不暴露 `statusCode/raw backend/token/session` 等工程字段。
5. 错误态/重试态预期：
   - 若列表接口失败，职位页进入“职位列表暂时加载失败 / 请检查网络或稍后重试 / 重试”这一类错误态，而不是普通空列表。
   - 若详情接口失败，详情页进入“职位详情加载失败 / 重试”。
   - 若职位 ID 不存在或职位不可见，详情页进入“职位信息暂不可用 / 该职位可能未发布、已下线，或当前网络暂时不可用 / 返回职位首页”。

本轮自检生成的测试职位标题、职位 ID、预览目录时间与验证结果在本节验证完成后回填。

- 测试职位标题：`小程序预览联调职位 1783403690949`
- 测试职位 ID：`job-6`
- 本机预览 API base：`http://127.0.0.1:3001`
- 说明：上面这组数据来自本轮 `verify-miniapp-job-real-api-preview-smoke.ts` 的真实 API 验收前置自检；它证明本机预览条件下 list/detail seam 能消费 API 3001 的已发布职位，但不等于“用户验收完成”。

### 5. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-real-api-preview-smoke.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-job-real-api-preview-smoke.ts`：通过；本机 API 3001 health 200，真实创建/提审/审核通过/发布后，小程序公开 list/detail seam 成功消费测试职位 `小程序预览联调职位 1783403690949`（`job-6`）。
2. 全量 `verify-miniapp-*`：通过；其中包含新的真实 API 预览 smoke，自检结果仍保持本机预览口径。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；先执行 `build:preflight`，显式构建 `@nuanyi/shared-kernel`，Sass legacy JS API warning 仍是既有非阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；先执行 `build:preflight`，Sass legacy JS API warning 仍是既有非阻断。
7. `git diff --check`：通过。
8. 预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 13:55:18 CST`。

### 6. 风险与下一步

1. 本轮是真实 API 的本机预览 smoke，不是真机验收；`http://127.0.0.1:3001` 只适用于当前机器上的微信开发者工具，真机或他人机器必须换成局域网可达的 `VITE_MP_API_BASE_URL`。
2. 全量 verify 也会再次运行这条真实 API smoke，所以测试职位标题/ID 每次都会刷新；交付给用户验收时，应以 handoff 中最后一次 fresh 验证记录的职位标题/ID 为准。
3. 当前仍不改小程序 runtime 页面逻辑、不引入 mock/fallback 兜底成功态；若用户手动预览时仍看不到职位，优先排查开发者工具环境变量、导入目录是否是本轮 `dist/build/mp-weixin`、以及本机 API 3001 是否仍然 health 200。

## 小程序职位详情错误运行态收口

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `fix/mp-job-detail-error-runtime-state-20260707` 完成 `MP-JOB-DETAIL-ERROR-RUNTIME-STATE-01`：

1. 盘点 `loadJobDetail()` 在 detail API 失败时 catch 后回落成 `undefined` 的旧行为。
2. 让职位详情页区分 `loading / unavailable / error` 三种安全运行态，不再把 404 或网络失败静默成普通“无职位”。
3. 补 verify/source guard，锁住错误态必须继续走 adapter/runtime copy，不暴露 raw backend、statusCode、token、session 等工程字段。

### 2. 实际改动

1. `apps/mp/src/adapters/job-adapter.ts`
   - 新增 `LoadableJobDetailViewModel` 与 `loadJobDetailWithState()`，把职位详情读取统一收口为 `api / unavailable / error` 三态。
   - 新增 `jobDetailUnavailableRuntimeCopy`，用于职位不存在、未发布、下线或当前不可达时的安全中文不可用态。
   - 新增 `createJobDetailErrorRuntimeCopy()`，用于请求失败时的安全中文重试态。
   - 保留 `loadJobDetail()` 兼容层，但它现在只从 `loadJobDetailWithState()` 取 `data`，不再在 catch 后直接吞成 `undefined`。
2. `apps/mp/src/pages/jobs/detail.vue`
   - 页面改为消费 `loadJobDetailWithState()`，通过 `runtimeCopy` 与 `runtimeActionKind` 显式区分加载、不可用、错误三个运行态。
   - `RuntimeState` 继续作为唯一的 loading/error/unavailable 展示壳；详情页不回退本地 mock，也不直接渲染 raw error。
   - 不可用态提供“返回职位首页”，错误态提供“重试”，都由 adapter seam 提供安全 copy。
3. `apps/mp/src/adapters/mp-adapter.ts`
   - 透传 `loadJobDetailWithState` 与 `LoadableJobDetailViewModel`，保持小程序 adapter facade 一致。
4. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 锁住职位详情 adapter 必须继续保留 unavailable/error 两条安全 runtime seam。
   - 锁住 detail 页必须消费 `loadJobDetailWithState()`，并显式区分 retry/back 动作。
   - 锁住 detail failure 不得再 `catch { return undefined }`。
5. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 锁住职位详情错误运行态继续停留在 adapter seam，不能暴露 `statusCode/raw backend/token/session/header/permissionCode/stack`。
6. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 同步更新可访问性/空态断言：职位详情页继续使用共享 `RuntimeState`，但不可用/错误 copy 改由 adapter 提供，而不是页面本地 `unavailableStateCopy`。

### 3. 行为边界

1. 本轮只改小程序 jobs detail adapter/page 与 verify/docs；不改 API、shared-kernel、平台端、企业端。
2. 不新增 DTO、状态、权限码，不接真实微信/OSS，不伪造投递成功。
3. 这包不是职位/投递生产闭环，只是把真实 jobs detail API 的失败态做成候选人可理解、可重试的安全运行态。

### 4. 验证结果

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`：通过。
2. 定向 `verify-miniapp-request-boundary.ts`：通过。
3. 定向 `verify-miniapp-accessibility-empty-state-source.ts`：通过。
4. 全量 `verify-miniapp-*`：通过。
5. `pnpm --filter @nuanyi/mp typecheck`：通过。
6. `pnpm --filter @nuanyi/mp lint`：通过。
7. `pnpm --filter @nuanyi/mp build`：通过；先执行 `build:preflight`，显式构建 `@nuanyi/shared-kernel`，Sass legacy JS API warning 仍是既有非阻断。
8. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；先执行 `build:preflight`，Sass legacy JS API warning 仍是既有非阻断。
9. `git diff --check`：通过。
10. 预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 13:36:56 CST`。

### 5. 风险与下一步

1. 当前错误态 description 仍来自 request seam 的安全中文 message；如果后续要区分 404、网络异常、接口不可用的更细文案，优先继续放在 adapter/request provider，不在页面里自行拼装。
2. `loadJobDetail()` 兼容层仍返回 `JobSummary | undefined`，因此旧调用方如果绕过新 seam，仍拿不到结构化错误态；当前 detail 页已切到新 seam，后续若有其他消费位应优先接 `loadJobDetailWithState()`。
3. 本轮仍不引入本地职位 fallback，不把 `127.0.0.1` 或真机 LAN API base 写成生产方案。

## 小程序已上架职位 source guard

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `fix/mp-published-job-list-source-guard-20260707` 完成 `MP-PUBLISHED-JOB-LIST-SOURCE-GUARD-01`：

1. 盘点职位列表、职位详情、job adapter/request provider 当前如何消费 API source、空态、失败态和 readiness。
2. 补 2-3 个薄 guard，防止本地 mock、fallback、API failure 或 publicationState 本地判断被误读成企业端已上架真实职位。
3. 如果 runtime 已满足，则继续交 verify/docs 小包，不为了“看起来有功能”去改页面。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 补职位列表/详情 API seam guard：`fetchMiniappJobs()`、`fetchMiniappJobDetail()` 必须继续走 `/api/v1/miniapp/jobs` 与 `/api/v1/miniapp/jobs/:id`，并使用安全中文错误提示。
   - 补 mapper/source guard：已上架过滤必须继续留在 `miniapp-job-mapper` 的 `isPublished` / `mapMiniappJobListResponse()`，页面和 adapter 不得本地复刻。
   - 补列表渲染 guard：`JobListSection` 必须继续在 `runtimeCopy` 激活时渲染 `RuntimeState`，而不是同时渲染职位卡；错误态 runtime copy 不得写成“已上架/已发布/真实职位”。
   - 补页面/卡片文案 guard：`pages/jobs/index.vue`、`pages/jobs/detail.vue`、`components/JobCard.vue` 不得硬编码“已上架，可投递”“企业已上架职位”“mock/fallback/兜底职位”等来源误导文案。
2. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 新增 `publishedJobSource` 聚合，覆盖职位列表、职位详情、JobCard、JobListSection、job adapter、miniapp job API、miniapp job mapper、job runtime fixture。
   - 锁住 mock/fallback/兜底/模拟不得被表述成“已上架/已发布/真实职位”。
   - 锁住 `publicationState/approved/offline` 一类本地字段不得直接推导“已上架/已发布/可投递”成功口径。
   - 锁住 runtime state 与 JobCard 渲染互斥，错误/不可用文案附近不得混入“已上架/已发布/可投递”成功提示。

### 3. 行为边界

1. 本轮只改 verify/scripts/docs，不改 `apps/mp/src/pages/jobs/*`、`apps/mp/src/adapters/job*`、API 或 shared-kernel。
2. 不新增本地职位 mock，不新增状态/权限码/DTO，不接真实微信或 OSS。
3. 本轮不是职位/投递生产闭环，只是进一步锁住“小程序公开职位必须来自 API + mapper 安全视图”的消费边界。

### 4. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-job-api-source.ts`：通过。
2. 定向 `verify-miniapp-request-boundary.ts`：通过。
3. 全量 `verify-miniapp-*`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；先执行 `build:preflight`，显式构建 `@nuanyi/shared-kernel`，Sass legacy JS API warning 仍是既有非阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；先执行 `build:preflight`，Sass legacy JS API warning 仍是既有非阻断。
8. `git diff --check`：通过。
9. 预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 13:13:13 CST`。

### 5. 风险与下一步

1. 本轮继续是 source guard，小程序职位列表/详情 runtime 行为未改；如果后续要进一步收紧“真实职位来源”展示，应优先从 adapter/view model 补结构化 source 字段，而不是在页面里散落“真实/已上架”判断。
2. 当前 `miniapp-job-mapper` 仍负责把 API `published/approved` 兼容映射为候选人可见的已上架职位视图；若公共底座后续统一职位公开态 meta，应迁到 shared-kernel/API 契约，不在端内新增第二套状态字典。
3. 真机联调若仍看不到职位，优先排查 API base、企业职位是否已通过审核并进入公开列表接口，以及开发者工具导入的是否是本轮 `dist/build/mp-weixin`，而不是在小程序端补本地职位 fallback。

## 最近负责人交接摘要

## 小程序企业端上架职位可见性修复

更新日期：2026-07-07

### 1. 本轮目标

在独立 worktree `feat/mp-enterprise-published-jobs-visibility-20260707` 完成 `MP-ENTERPRISE-PUBLISHED-JOBS-VISIBILITY-01`：

1. 排查“小程序看不到企业端上架职位”的真实断点。
2. 补企业端职位上架后小程序可见的 API 应用层回归守卫。
3. 修复小程序职位页 API 加载失败时静默变成普通空态的问题，让联调失败可见、可重试。

### 2. 根因与修复

1. 真实 HTTP smoke 已通过：企业端保存草稿、提交审核、平台审核通过、企业上架后，`/api/v1/miniapp/jobs?city=杭州市` 能返回同一职位。
2. 现有 API domain/service 已支持 `approved/published` 进入小程序公开职位流，并统一投影为 `published`。
3. 小程序 `loadJobHomeData()` 之前会 catch 职位列表 API 错误并返回空列表，页面因此展示“暂无匹配职位”，用户无法判断是 API/base/预览目录问题还是确实没有职位。
4. 本轮移除 job adapter 对列表 API 错误的静默兜底；`pages/jobs/index.vue` 新增 `refreshJobs()`，初次加载和错误态重试共用同一路径，失败时显式 `setRuntimeState('error')`。

### 3. 实际改动

1. `apps/api/test/job-posting-flow.test.ts`
   - 新增 `runEnterprisePublishedJobVisibleToMiniappApplicationService()`，覆盖企业 service 保存草稿、提交审核、domain 平台审核、企业上架后，小程序 service list/detail 均可见。
2. `apps/mp/src/adapters/job-adapter.ts`
   - `loadJobHomeData()` 不再把 API 异常转换成 `createJobHomeData(emptyJobItems)`。
3. `apps/mp/src/pages/jobs/index.vue`
   - 新增 `refreshJobs()`，加载失败进入 error runtime state。
   - 错误态按钮复用 `refreshJobs()` 真实重试，不再只是 toast。
4. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - source guard 锁住职位 API 失败不得被转成普通空态，职位页必须保留错误态和重试入口。

### 4. 验证结果

已执行并通过：

```bash
node # 真实 HTTP smoke: enterprise draft -> submit -> admin approve -> enterprise publish -> miniapp list
pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts
pnpm --filter @nuanyi/api typecheck
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. HTTP smoke：通过，新增职位 `链路可见性测试-*` 在小程序公开列表中返回，状态 `published`。
2. API job-posting flow：通过。
3. 小程序 request/job API source/job mapper guard：通过。
4. `@nuanyi/mp typecheck/lint/build/build:mp-weixin`：通过；build 先执行 `@nuanyi/shared-kernel build`，Sass legacy JS API warning 仍为既有非阻断。
5. 预览目录 `apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 11:32:42 CST`。

### 5. 风险与下一步

1. 本轮修的是“请求失败不再伪装成空列表”和可见性回归守卫；如果微信开发者工具仍看不到职位，优先确认导入目录是否是本轮 `apps/mp/dist/build/mp-weixin`，以及小程序运行时能否访问 `http://127.0.0.1:3001`。
2. 小程序仍默认 `VITE_MP_API_BASE_URL ?? 'http://127.0.0.1:3001'`；真机/非本机调试需要配置可访问的局域网 API base。
3. 本轮不新增本地职位 mock，不改状态机，不声明职位/投递完整生产闭环。

## 小程序 status adapter boundary slim

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `refactor/mp-status-adapter-boundary-slim-20260707` 完成 `MP-STATUS-ADAPTER-BOUNDARY-SLIM-01`：

1. 盘点小程序状态展示散点，选择一个小而稳的状态边界切口。
2. 让状态展示规则从页面组件回收到 adapter/view model，不在页面里继续硬编码状态 tone。
3. 跑全量 miniapp 验证、回填 handoff/current-snapshot，并在半小时内交一个小 commit。

### 2. 本轮切口与原因

1. 本轮没有碰职位、投递、面试、残疾人认证和求职期望的主流程状态机，也不改用户可见业务结果。
2. 选择的最小切口是 `我的` 页两个展示面：
   - `ProfileAccountCard`
   - `ProfileLargeModeView`
3. 这两个组件此前都把认证 badge tone 直接写成 `warning`，导致状态展示规则仍散落在页面组件里；本轮将其收回到 `ProfileOverview` view model，由 `profile.fixture.ts` / `profile-adapter.ts` 统一提供。

### 3. 实际改动

1. `apps/mp/src/types/models.ts`
   - 为 `ProfileOverview` 新增 `realNameAuthStatusTone`、`disabilityAuthStatusTone`。
2. `apps/mp/src/adapters/fixtures/profile.fixture.ts`
   - 为 profile fixture 补齐上述两个 tone 字段，保持当前视觉结果不变。
3. `apps/mp/src/adapters/profile-adapter.ts`
   - 将残疾人认证 tone 映射结果同时写入 `disabilityAuthStatusTone` 与 `disabilityCertificationEntry.statusTone`。
   - fallback 场景继续回退到 `warning`，保持可读中文状态降级不变。
4. `apps/mp/src/components/profile/ProfileAccountCard.vue`
   - 去掉写死的 `tone="warning"`，改为消费 `profile.realNameAuthStatusTone` / `profile.disabilityAuthStatusTone`。
5. `apps/mp/src/components/profile/ProfileLargeModeView.vue`
   - 去掉写死的 `tone="warning"`，改为消费 `profile.disabilityAuthStatusTone`。
6. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 新增 guard：profile 相关 badge tone 必须来自 profile view model，不允许组件重新硬编码 `tone="warning"`。

### 4. 行为边界

1. 认证 badge 的可见中文文案、颜色结果和交互都保持不变。
2. 不新增状态、权限、DTO，不接真实微信/OSS，不碰 API/shared-kernel/平台/企业。
3. 只是把“状态展示用什么 tone”的决定位置从页面组件收回到 adapter/view model。

### 5. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 定向 `verify-miniapp-accessibility-empty-state-source.ts`：通过。
2. 定向 `verify-miniapp-adapter-facade-source.ts`：通过。
3. 全量 `verify-miniapp-*`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；仍有既有 Sass legacy JS API warning，非本轮阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有既有 Sass legacy JS API warning，非本轮阻断。
8. `git diff --check`：通过。
9. 预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 11:32:43 CST`。

### 6. 风险与下一步

1. 本轮只切到 `我的` 页认证 badge tone 边界，职位、投递、面试、残疾人认证主页面和求职期望里的状态展示仍有后续瘦身空间。
2. 这次没有引入新的 shared-kernel 状态 meta 依赖，只是把既有状态展示规则收回到小程序 adapter/view model；后续若继续扩到更多状态展示面，仍要避免在页面里重新散落 tone/label 决策。
3. Sass legacy JS API warning 仍是仓库既有非阻断项，本轮未处理。

## 小程序 build shared-kernel preflight

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `refactor/mp-job-expectation-shell-slim-20260707` 完成 `MP-BUILD-SHARED-KERNEL-PREFLIGHT-01`：

1. 修复干净 worktree 中 `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 对未跟踪 `packages/shared-kernel/dist` 残留的隐式依赖。
2. 不提交 `packages/shared-kernel/dist` 产物，不改小程序运行时代码，不改 shared-kernel 契约/状态/DTO/权限码。
3. 回填根因、验证证据与预览目录时间，保证 handoff 与实际 diff 一致。

### 2. 根因与修复

1. `packages/shared-kernel/package.json` 的 runtime 入口指向 `./dist/index.js` 与 `./dist/index.d.ts`，但 `dist/` 被 `.gitignore` 忽略，不是 git 跟踪文件。
2. 主仓本地之所以能通过 `pnpm --filter @nuanyi/mp build`，是因为机器上残留了未跟踪的 `packages/shared-kernel/dist`；当前 worktree 若没有这批残留，`uni build -p h5` / `uni build -p mp-weixin` 会报 `[commonjs--resolver] Failed to resolve entry for package "@nuanyi/shared-kernel"`。
3. 本轮在 `apps/mp/package.json` 新增 `build:preflight`，并让 `build` / `build:mp-weixin` 在执行 `uni build` 前显式跑 `pnpm --filter @nuanyi/shared-kernel build`，把 shared-kernel `dist` 变成本地可重建前置，而不是依赖历史残留。

### 3. 实际改动

1. `apps/mp/package.json`
   - 新增 `build:preflight`：`pnpm --filter @nuanyi/shared-kernel build`。
   - 将 `build` 与 `build:mp-weixin` 改为先跑 `build:preflight` 再执行各自 `uni build`。
2. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 回填本轮根因、修复策略、验证结果、预览目录时间与风险说明。

### 4. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

补充证据：

1. 验证前已明确删除本地忽略产物 `packages/shared-kernel/dist/index.js`、`index.d.ts`、`index.d.ts.map`，模拟干净 worktree。
2. 删除后执行 `pnpm --filter @nuanyi/mp build` / `build:mp-weixin`，日志已显示先跑 `pnpm --filter @nuanyi/shared-kernel build`，随后 `uni build` 成功，证明本轮修复不再依赖本地残留。

结果：

1. 定向 `verify-miniapp-request-boundary.ts`：通过。
2. 定向 `verify-miniapp-accessibility-empty-state-source.ts`：通过。
3. 全量 `verify-miniapp-*`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；仍有既有 Sass legacy JS API warning，非本轮阻断。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有既有 Sass legacy JS API warning，非本轮阻断。
8. `git diff --check`：通过。
9. 预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-07 11:04:37 CST`。

### 5. 风险与下一步

1. 本轮只修复小程序构建前置，不改运行时页面、adapter 或业务逻辑；求职期望页面壳瘦身的行为边界保持不变。
2. `packages/shared-kernel/dist` 仍是本地构建产物，不进 git；其它依赖该 workspace runtime entry 的端如果也需要“干净 worktree 直接 build”，应各自检查是否需要同类前置。
3. Sass legacy JS API warning 仍是仓库既有非阻断项，本轮未处理。

## 小程序 job expectation shell slim

更新日期：2026-07-07

### 1. 本轮目标

在当前分支 `refactor/mp-job-expectation-shell-slim-20260707` 完成 `MP-JOB-EXPECTATION-SHELL-SLIM-01`：

1. 收缩求职期望页面壳：保留 `createJobExpectationEditorViewModel()` 为唯一数据来源，缩薄页面本地状态和重复 toast 包装。
2. readiness 文案归位：把页面里直写的新增/section/tag 文案尽量回收到 adapter/view model。
3. 验证与 handoff：跑定向和全量 guard、`typecheck`、`lint`、`build`、`build:mp-weixin`、`git diff --check`，并记录真实结果。

### 2. 实际收缩点

1. `apps/mp/src/adapters/job-expectation-adapter.ts`
   - 为 view model 补 `currentSectionTitle`、`editorSectionTitle`、`statusSectionTitle`、`boundaryRulesTitle`、`addAction`、`tagText`。
   - 将 `saveAction` 收敛到统一 `JobExpectationEditAction` 结构。
   - 新增 `cloneJobExpectationFormFields()`，让页面不再内联 `map(...spread...)` 克隆逻辑。
2. `apps/mp/src/pages/jobs/expectations.vue`
   - 用 `cloneJobExpectationFormFields(viewModel.formFields)` 代替页面本地克隆实现。
   - 将 `showSaveUnavailable()` / `showActionUnavailable()` 合并为统一 `showUnavailableToast()`。
   - 页面直接消费 `viewModel.addAction`、section 标题和 `item.tagText`，减少直写文案与薄壳分叉。
3. `apps/mp/scripts/verify-miniapp-request-boundary.ts`、`apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 断言更新到新的页面壳结构，继续锁住 adapter-driven readiness、禁止伪保存成功、禁止直连 API / RBAC / diagnostics。

### 3. 行为不变边界

1. `createJobExpectationEditorViewModel()` 仍是页面唯一数据来源。
2. `新增期望`、`编辑`、`删除`、`保存期望` 按钮仍然是 disabled + toast readiness，不变成 silent disabled，也不伪造保存/提交/删除成功。
3. 求职状态、薪资方式、至少 1 条/最多 3 条/必填/面议、多城市、就业支持/无障碍偏好缺口等展示内容保持原口径。
4. 不接新 API，不新增 shared-kernel 字典、推荐算法文案或生产闭环口径。

### 4. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-request-boundary.ts`：通过。
2. `verify-miniapp-accessibility-empty-state-source.ts`：通过。
3. 全量 `verify-miniapp-*`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `git diff --check`：通过。
7. `pnpm --filter @nuanyi/mp build`：失败，错误为 `[commonjs--resolver] Failed to resolve entry for package "@nuanyi/shared-kernel"`；同时仍有既有 Sass legacy JS API warning。
8. `pnpm --filter @nuanyi/mp build:mp-weixin`：失败，错误同上；当前分支未生成新的 `apps/mp/dist/build/mp-weixin` 目录，因此无新预览时间可记录。

### 5. 风险与下一步

1. 本轮页面壳已变薄，但 `pages/jobs/expectations.vue` 仍保留较多结构性模板；后续如果继续瘦身，应优先考虑只读渲染片段复用，避免引入新的页面局部状态。
2. 当前 `build` / `build:mp-weixin` 失败指向仓库级 `@nuanyi/shared-kernel` 入口解析，不像本轮求职期望壳瘦身引入；需要后续单独排查构建依赖/包导出配置。
3. 派工要求的 `docs/lead/code-thickness-prevention.md` 在当前仓库不存在，本轮已按现有 handoff、公共底座和简化代码规则执行，未额外假设缺失文档内容。

## 小程序 job expectation edit guard pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-job-expectation-edit-guard-pack-20260706` 完成整包 `MP-JOB-EXPECTATION-EDIT-GUARD-PACK-02`：

1. 求职期望编辑交互 seam：在既有 `pages/jobs/expectations` 上补新增、编辑、删除、薪资方式、求职状态和字段 helper 的更完整编辑态，但不接真实 API。
2. 字段校验与无障碍文案 guard：把至少 1 条、最多 3 条、必填项、面议、多城市等边界保留为 adapter view model 提示，不升级为跨端业务状态机。
3. preview evidence + handoff：重建 mp-weixin 预览并记录目录生成时间。

### 2. Edit Guard 矩阵

| 链路 | 本轮接入 | 当前边界 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 新增期望 | 页面展示“新增期望”入口，但按钮禁用并提示 3 条上限/readiness。 | 不创建本地新记录，不伪造新增成功。 | 真实新增 API、数量上限结构化错误。 |
| 编辑/删除 | 每条期望展示编辑、删除动作，动作禁用并由 adapter 提供不可用提示。 | 不改账号资料，不删除本地 fixture；删除最后 1 条只做文字说明。 | 真实编辑/删除 API、删除二次确认、至少 1 条后端约束。 |
| 表单字段 | 工作城市、期望职位、其他感兴趣城市、薪资要求、期望行业都展示 helper；多城市提示用顿号分隔。 | helper 只是前端说明，不作为跨端字典或校验契约。 | 城市/行业选择器、岗位方向字典、薪资结构。 |
| 薪资/面议 | 增加“薪资方式”展示：填写区间 / 面议。 | 面议只做文案提示，不用特殊数值表达真实业务状态。 | `salaryMode` 等跨端契约需要 shared-kernel/API 任务。 |
| 到岗/偏好 | 到岗时间沿用求职状态展示；就业支持/无障碍偏好只记录为缺口。 | 不新增本地跨端字典，不声明完整求职期望生产闭环。 | 就业支持/无障碍偏好字段、推荐/匹配算法。 |

### 3. 实际改动

1. `apps/mp/src/adapters/job-expectation-adapter.ts`
   - 扩展 editor view model：新增 `modeText`、`salaryMode`、`boundaryRules`、字段 helper、编辑/删除 action readiness。
   - 至少 1 条、最多 3 条、必填项、面议边界全部以 copy-only view model 形式存在，不新增公共字典/状态。
2. `apps/mp/src/pages/jobs/expectations.vue`
   - 展示新增期望入口、每条期望的编辑/删除按钮、薪资方式、填写边界、字段 helper。
   - 所有写动作均禁用或只 toast readiness，不产生保存/提交/删除成功态。
3. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`、`apps/mp/scripts/verify-miniapp-request-boundary.ts`、`apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 guard：求职期望 edit guard 必须覆盖新增/编辑/删除、薪资方式、至少 1 条、最多 3 条、必填项、面议、多城市、就业支持/无障碍偏好缺口。
   - 继续禁止页面直连 API、auth status、平台/企业 RBAC/audit diagnostics、推荐算法/生产闭环/伪保存成功文案。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 edit guard、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 18:08:07 CST`。

### 5. 风险与下一步

1. 本轮只做小程序端求职期望编辑交互 seam 和 source guard，不接真实推荐算法、不接真实保存 API、不改 API/shared-kernel/平台/企业。
2. 求职状态选项、城市/行业选择、岗位方向、薪资面议结构、就业支持/无障碍偏好仍需要公共底座/API 契约，不能在页面临时散落为跨端字典。
3. 求职期望当前不会写入账号资料，也不会驱动职位推荐或智能匹配；后续真实 API 稳定后只替换 adapter/provider seam。

## 小程序 job expectation module seam pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-job-expectation-module-seam-pack-20260706` 完成整包 `MP-JOB-EXPECTATION-MODULE-SEAM-PACK-01`：

1. 求职期望页面/表单与 adapter seam：按小程序 PRD/字段清单建立最小入口和页面 seam，页面不直连 API，不散落 mock。
2. 字段边界与 source guard：锁住页面/组件不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics；求职期望公共字典缺口只在 handoff 记录。
3. preview evidence + handoff：重建 mp-weixin 预览并记录目录生成时间。

### 2. 求职期望 seam 矩阵

| 链路 | 本轮接入 | 当前边界 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 职位页入口 | `JobHomeFilters` 加号 emit `openExpectations`，`pages/jobs/index.vue` 通过 `runMockNavigation({ type: 'jobExpectations' })` 跳转。 | 入口只打开求职期望页面，不触发筛选刷新或保存成功。 | 后续需要真实保存后与职位流筛选联动。 |
| 我的页入口 | `profile.fixture.ts` 将“求职期望”入口改为 `jobExpectations` 导航目标。 | 我的页仍只消费 profile adapter/facade 普通 view model。 | 后续真实求职期望 current/read API 稳定后再接。 |
| 求职期望页面 | 新增 `pages/jobs/expectations.vue`，展示工作城市、期望职位、其他感兴趣城市、薪资要求、期望行业、求职状态、最多 3 项/至少 1 项。 | 页面只消费 `job-expectation-adapter` view model；保存按钮禁用，只提示保存能力正在接入，不改账号资料。 | 真实新增/编辑/删除、当前选中切换、城市/行业选择器、薪资面议结构。 |
| Adapter seam | 新增 `job-expectation-adapter.ts`，把文档字段、求职状态文案、不可用保存提示和公共底座缺口集中在 adapter view model。 | 不直连 `/api/v1`，不新增 shared-kernel 字典，不声明推荐算法或生产闭环。 | 求职状态、城市、行业、薪资面议、就业支持/无障碍偏好需要公共底座/API 契约。 |

### 3. 实际改动

1. `apps/mp/src/adapters/job-expectation-adapter.ts`
   - 新增求职期望 editor view model，集中字段清单、求职状态文案、保存不可用提示和公共底座缺口。
2. `apps/mp/src/pages/jobs/expectations.vue`
   - 新增最小求职期望页面，展示当前期望、表单 seam、求职状态和保存不可用提示。
3. `apps/mp/src/types/models.ts`、`apps/mp/src/adapters/mp-navigation.ts`
   - 新增 `jobExpectations` 导航目标，由统一导航 facade 跳转 `pages/jobs/expectations`。
4. `apps/mp/src/components/jobs/JobHomeFilters.vue`、`apps/mp/src/pages/jobs/index.vue`、`apps/mp/src/adapters/fixtures/profile.fixture.ts`、`apps/mp/src/pages.json`
   - 接入职位页与我的页入口，注册页面；主 tab 仍为 `职位 / 记录 / 我的`。
5. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`、`apps/mp/scripts/verify-miniapp-request-boundary.ts`、`apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 guard：求职期望页面必须消费 adapter view model，不直连 API、不判断 auth status、不消费平台/企业 RBAC/audit diagnostics、不出现推荐算法/生产闭环/伪保存成功文案。
6. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 seam、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 17:53:43 CST`。

### 5. 风险与下一步

1. 本轮只做小程序端求职期望页面/adapter seam，不接真实推荐算法、不接真实保存 API、不改 API/shared-kernel/平台/企业。
2. 求职状态选项、城市/行业选择、薪资面议结构、就业支持/无障碍偏好仍需要公共底座/API 契约，不能在页面临时散落为跨端字典。
3. 求职期望当前不会写入账号资料，也不会驱动职位推荐或智能匹配；后续真实 API 稳定后只替换 adapter/provider seam。

## 小程序 login/material runtime consumption smoke pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-login-material-runtime-consumption-smoke-pack-20260706` 完成整包 `MP-LOGIN-MATERIAL-RUNTIME-CONSUMPTION-SMOKE-PACK-02`：

1. real login provider consumption smoke：基于上一包 `miniapp-session` provider contract，证明默认 provider 仍是 `dev-header`，不会返回 `code/sessionKey/openId/unionId` 等真实登录标识。
2. material provider runtime failure/access smoke：针对认证材料上传/查看、材料过期、材料查看失败、投递材料引用，证明 provider failure 输入里的 storage/audit 细节不会进入用户反馈。
3. preview evidence + RBAC isolation truth：继续锁住小程序不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics，并重建 mp-weixin 预览。

### 2. Runtime Consumption Smoke 矩阵

| 链路 | 本轮 smoke | 锁住的边界 | 剩余硬缺口 |
| --- | --- | --- | --- |
| Candidate session provider | Source guard 检查 `miniappSessionProvider.mode = 'dev-header'`、`login()` 返回 `undefined`、`resolveCandidateSession()` 只解析 dev header context。 | 真实 `uni.login/wx.login/code/sessionKey/openId/unionId` 只能停留 provider/adapter seam；页面、组件、业务 mapper、用户文案不持有登录态细节。 | 真实微信登录 provider、真实 session source。 |
| 本人态 request failure | 现有 request seam 继续把 401/403/过期转安全中文。 | 页面不直接判断 401/403/statusCode，不展示 token/session/header/raw backend/error stack。 | 真实登录失效后的产品化重新进入流程。 |
| Material provider failure | `createMiniappMaterialProviderFailureFeedback()` 接收 signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics 输入时，只返回“材料查看暂不可用”。 | upload token、signedUrl、objectKey、bucket、internalPath、auditLog、diagnostics 只能停留 provider/adapter；不进入页面文案或业务 mapper。 | 真实材料 provider、真实 upload token/material session、API foundation audit-log。 |
| RBAC/audit isolation | Guard 继续覆盖页面/组件/业务 mapper 不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics。 | 小程序只消费本人态普通业务响应，不自行推导权限或生产闭环。 | 平台/企业 RBAC 与 API audit-log 由对应端/服务闭环。 |

### 3. 实际改动

1. `apps/mp/src/adapters/miniapp-material-provider.ts`
   - 新增 `MINIAPP_MATERIAL_PROVIDER_UNAVAILABLE_TITLE`、`MiniappMaterialProviderFailureFeedback`、`createMiniappMaterialProviderFailureFeedback()`。
   - Provider failure 输入可以包含 storage/audit boundary 字段，但输出只保留安全中文不可用反馈。
2. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 real login provider consumption smoke，锁住默认 provider 为 dev header 且不返回真实登录标识。
3. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补 material provider runtime failure/access smoke，证明 signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics 不会被 echo 到反馈。
4. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 session/material runtime consumption smoke 纳入全量 miniapp source guard。
5. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 smoke matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 17:35:34 CST`。

### 5. 风险与下一步

1. 本轮只补小程序 provider/adapter seam runtime consumption smoke 与 source guard，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope、availableActions、disabledReason 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API foundation audit-log。

## 小程序 real login/material seam pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-real-login-material-seam-pack-20260706` 完成整包 `MP-REAL-LOGIN-MATERIAL-SEAM-PACK-01`：

1. real WeChat login provider seam：在现有 miniapp session/request seam 后补可替换 provider contract，明确未来 `uni.login` / `wx.login` / `code` / `sessionKey` / `openId` / `unionId` 只能停留 provider/adapter 内。
2. material upload/view provider seam：为残疾人认证材料上传/查看补 provider/adapter contract，锁住 upload token、signedUrl、objectKey、bucket、internalPath、auditLog、diagnostics 不进入页面文案或业务 mapper。
3. preview evidence + handoff：重建 mp-weixin 预览并记录产物时间；继续说明 dev header/dev upload/fallback 不是生产微信登录、生产材料 provider 或 audit-log 闭环完成。

### 2. Seam 矩阵

| 链路 | 本轮新增 seam | 当前默认实现 | 禁止扩散 |
| --- | --- | --- | --- |
| Candidate session provider | `MiniappSessionProviderContract` 暴露 `login()` / `resolveCandidateSession()`，`MiniappWechatLoginProviderResult` 只在 provider seam 表达 future login 字段。 | `miniappSessionProvider.mode = 'dev-header'`，`login()` 返回 `undefined`，`createMiniappSessionHeader()` 仍走 dev header。 | 页面、组件、业务 mapper 不持有 token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend；不声明真实登录完成。 |
| 本人态 request seam | 简历、投递、面试、残疾人认证继续只经 adapter/request seam 取 session header。 | 未接真实微信登录；401/403 仍由 request seam 转安全中文。 | 页面不直接判断 401/403/statusCode，不消费平台/企业 RBAC、dataScope、availableActions、disabledReason。 |
| Material upload provider | `MiniappMaterialUploadPreparationProviderContract` 描述 upload method、URL、token、headers、大小和 MIME 限制；upload flow 只用运行时字段进入 dev upload handoff。 | 仍消费 API upload-preparation + dev upload endpoint，`fileUrl` 仅作为当前 submit 临时兼容输入。 | upload token、OSS secret、signedUrl、objectKey、bucket、internalPath 不进页面文案或业务 mapper；dev upload 不显示生产上传成功。 |
| Material view/audit boundary | `MiniappMaterialProviderContract` 描述 `prepareUpload()` / `createAccessRequest()`，storage/audit 名称只停留 provider boundary type。 | 材料查看仍走受控 `/api/v1/materials/:materialId/miniapp` request + session header，失败安全中文。 | auditLog、diagnostics、provider storage 坐标不进 view model 或用户文案；不写成 audit-log 生产闭环。 |

### 3. 实际改动

1. `apps/mp/src/adapters/miniapp-session.ts`
   - 新增 `MiniappSessionProviderContract`、`MiniappWechatLoginProviderResult`、`miniappSessionProvider`。
   - 默认 provider 仍为 `dev-header`，不调用 `uni.login` / `wx.login`，不声明真实登录完成。
2. `apps/mp/src/adapters/miniapp-material-provider.ts`
   - 新增材料 upload/access provider contract，以及 storage/audit boundary type。
   - 只描述 provider seam，不接真实 OSS 密钥、不调用真实 uploadFile。
3. `apps/mp/src/adapters/disability-certification-material-view.ts`、`apps/mp/src/adapters/disability-certification-upload-flow.ts`
   - 将材料 access request 与 upload preparation runtime 字段绑定到 provider seam contract；现有 dev upload handoff 和受控材料查看行为不变。
4. `apps/mp/scripts/verify-miniapp-request-boundary.ts`、`apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`、`apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 guard：允许登录/材料敏感字段只在 provider seam contract 出现，继续禁止页面、组件、业务 mapper、用户文案和当前 dev provider 生产完成口径。
5. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 seam matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 17:23:26 CST`。

### 5. 风险与下一步

1. 本轮只补小程序 provider/adapter seam 与 source guard，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope、availableActions、disabledReason 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 wechat/material production readiness delta pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-wechat-material-production-readiness-delta-pack-20260706` 完成整包 `MP-WECHAT-MATERIAL-PRODUCTION-READINESS-DELTA-PACK-01`：

1. 真实微信登录 provider 差距矩阵：盘点职位、简历、投递、面试、残疾人认证本人态 request seam，锁住真实微信登录细节只能进入 provider/adapter seam。
2. 真实材料 upload/view provider 差距矩阵：盘点认证材料上传/查看、材料过期、材料查看失败、投递材料引用，锁住材料 provider、OSS、audit-log 内部字段不进入页面文案或业务 mapper。
3. preview evidence + handoff：重建 mp-weixin 预览并记录产物时间；继续说明 dev header/dev upload/fallback 不是生产微信登录、生产材料 provider 或 audit-log 闭环完成。

### 2. Production Readiness Delta 矩阵

| 链路 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 真实微信登录 provider | 职位走普通 miniapp API seam；简历、投递、面试、残疾人认证经 adapter/request seam 带 dev/header 本人态上下文。 | `uni.login`、`wx.login`、`code`、`sessionKey`、`openId`、`unionId`、token/header/session/raw status 不进入页面、组件或业务 mapper；dev header/fallback 不写成真实登录完成。 | 真实微信登录 provider、真实 session source。 |
| 本人态失败/权限响应 | `mpRequest` 与 adapter mapper 继续把 401/403/过期转安全中文。 | 页面不直接判断 `401/403/statusCode`，不展示 raw backend、权限码、RBAC、dataScope 或 error stack。 | 真实登录失效后的产品化重新进入流程。 |
| 认证材料 upload/view | 上传准备/dev upload 与受控 material view 仍在 adapter/API seam；`fileUrl` 仅作为当前 submit 临时兼容输入，UI 只展示安全摘要。 | upload token、signedUrl、objectKey、bucket、internalPath、OSS secret、auditLog、diagnostics 不进页面文案或业务 mapper；dev upload/fallback 不显示生产上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| 材料查看/投递材料引用 | 材料查看只走 adapter 生成的受控 request，失败展示安全中文；投递侧不消费 provider storage 坐标。 | provider/OSS/audit-log 完成态不得写成小程序生产闭环；小程序不消费平台/企业 RBAC、dataScope、availableActions、disabledReason。 | API audit-log、跨端材料审计闭环。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补真实微信登录 production readiness delta guard，确保当前 dev header session seam 与 mp config 不实现、不声明真实微信登录完成。
   - 补 adapter/request seam guard，避免 dev header/fallback 被页面或业务 mapper 写成生产登录完成。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补材料安全摘要 guard，确保 public material summary 只含 materialId、fileName、fileSize、uploadedAt 等安全字段。
   - 补材料 provider/OSS/audit-log completion guard，避免 view/upload/API adapter 泄露 upload token、signedUrl、objectKey、bucket、internalPath、auditLog、diagnostics 或真实 provider 完成口径。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮登录/material production readiness delta guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 delta matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 17:04:49 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope、availableActions、disabledReason 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 material/session runtime smoke pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-material-session-runtime-smoke-pack-20260706` 完成整包 `MP-MATERIAL-SESSION-RUNTIME-SMOKE-PACK-01`：

1. 本人态 401/403 runtime copy smoke：盘点职位、简历、投递、面试、残疾人认证本人态接口失败态，锁住运行时只 toast/reject 安全中文。
2. 材料上传/查看失败运行态 guard：盘点认证材料上传/查看、材料过期、材料查看失败、投递材料引用，锁住运行态反馈不泄露 provider/audit 内部字段。
3. preview evidence + handoff：重建 mp-weixin 预览并记录产物时间；继续说明 dev header/dev upload/fallback 不是生产登录或生产材料 provider 完成。

### 2. Runtime Smoke 矩阵

| 链路 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| `mpRequest` 401/403 | request seam 运行时根据 statusCode 映射 errorTitle，并只 toast/reject 映射后的安全中文。 | 页面不拿 `statusCode`、raw response、errMsg、stack；不向用户展示 token/session/header/openId/unionId/code/sessionKey/raw backend。 | 真实微信登录 provider、真实 session source。 |
| 本人态接口失败 | 职位、简历、投递、面试、认证接口提供候选人可理解 errorTitle。 | dev header/fallback 不写成真实登录完成；失败态不展示接口、后端、权限码等工程词。 | 真实登录失效后的产品化重新进入流程。 |
| 材料上传运行态 | 上传准备与 dev upload handoff 仍在 adapter/API seam；`fileUrl` 仅作为当前 submit 临时兼容输入。 | upload token、signedUrl、objectKey、bucket、internalPath、auditLog、diagnostics 不进页面/业务 mapper；dev upload 不显示生产上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| 材料查看运行态 | 页面只转发 adapter 受控 request，download fail 展示“材料查看暂不可用”。 | adapter action feedback 不携带 request status、provider storage 坐标或 audit diagnostics；页面不展示 session/header/token/statusCode/raw backend。 | 真实材料访问 provider、API audit-log。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 `mpRequest` 运行时 smoke：toast/reject 只能使用安全映射后的 errorTitle。
   - 补 raw response/statusCode 只停留在 request seam 内，页面和用户可见错误不得展示 status/backend。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补材料 action runtime guard：view/unavailable/prepare-upload 均通过 adapter seam 处理。
   - 补材料 prepared view state 不展示生产上传成功；dev upload 的 public `fileUrl` 仅保留为 submit 临时兼容输入。
   - 补认证 current fallback 文案安全中文，不展示工程词或平台内部审核状态。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 runtime smoke guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 runtime smoke matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 16:49:07 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope、availableActions、disabledReason 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 material/session UX smoke guard pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-material-session-ux-smoke-guard-pack-20260706` 完成整包 `MP-MATERIAL-SESSION-UX-SMOKE-GUARD-PACK-01`：

1. candidate session failed UX smoke：盘点职位、简历、投递、面试、残疾人认证本人态接口的 401/403/过期/未登录文案，锁住只显示安全中文。
2. material view/upload failed UX smoke：盘点认证材料上传/查看、材料过期、材料查看失败、投递材料引用，锁住 provider/audit 内部字段不进入页面文案或业务 mapper。
3. preview evidence + handoff：重建 mp-weixin 预览并记录产物时间；继续说明 dev header/dev upload/fallback 不是生产登录或生产材料 provider 完成。

### 2. Failed UX Smoke 矩阵

| 链路 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 401/403/过期 | request seam 统一把 401 转为“请重新进入小程序后再试”，403 转为“当前账号暂不能进行此操作”。 | 职位、简历、投递、面试、认证接口均不得展示 token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend。 | 真实微信登录 provider、真实 session source。 |
| 普通失败态 | 职位/简历/投递/面试/认证各 adapter 提供候选人可理解中文 errorTitle。 | 页面不自行判断 401/403，不展示接口、后端、堆栈、权限码等工程词。 | 真实登录失效后的产品化重新进入流程。 |
| 材料上传失败 | 上传准备和 dev upload handoff 仍在 adapter/API seam；失败由 adapter 安全降级。 | upload token、signedUrl、objectKey、bucket、internalPath、auditLog、diagnostics 不进页面文案或业务 mapper；dev upload 不显示生产上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| 材料查看失败/过期 | 页面只转发 adapter 受控 request，download fail 展示“材料查看暂不可用”。 | 不展示材料过期 URL、session/header/token/statusCode/raw backend/audit diagnostics。 | 真实材料访问 provider、API audit-log。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 401/403 函数级 smoke 断言，覆盖职位、简历、投递、面试、残疾人认证本人态接口。
   - 补用户可见文案禁词，避免登录 provider、request metadata、backend 或 permission 工程词进入失败态。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补材料上传失败 UX guard，确保 upload adapter view state 不暴露 provider/audit 内部字段或生产完成口径。
   - 补材料上传失败 copy 保持在 adapter fallback mapping 内；材料查看/过期/不可用文案保持安全中文。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 failed UX smoke guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 smoke matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 16:36:02 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope、availableActions、disabledReason 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 material/session provider adapter smoke pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-material-session-provider-adapter-smoke-pack-20260706` 完成整包 `MP-MATERIAL-SESSION-PROVIDER-ADAPTER-SMOKE-PACK-01`：

1. candidate session provider adapter smoke：盘点职位、简历、投递、面试、残疾人认证的候选人本人态 request seam，锁住页面/业务 mapper 不持有登录态、header、raw status 或权限细节。
2. material upload/view provider adapter smoke：盘点残疾人认证材料上传/查看、投递材料引用、材料查看失败/过期，锁住 provider/audit 内部字段不进入页面文案或业务 mapper。
3. preview evidence + non-production boundary：明确 dev header/dev upload/fallback 仍是 readiness/seam，不是生产微信登录、材料 provider、OSS 或 audit-log 闭环完成。

### 2. Smoke 矩阵

| 链路 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| Candidate session request seam | 职位走普通 miniapp API seam；简历、投递、面试、残疾人认证经 adapter/request seam，带 dev/header 本人态上下文。 | 页面/业务 mapper 不持有 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend`；401/403/过期只展示安全中文。 | 真实微信登录 provider、真实 session source。 |
| 投递/面试本人态动作 | precheck/create、记录/详情、面试接受/拒绝继续消费本人态普通业务响应。 | 不消费平台/企业 RBAC、dataScope、availableActions、disabledReason；fallback/dev session 不写成真实成功。 | API UOW 后续验收、真实 session provider。 |
| 认证材料上传 | 上传准备与 dev upload handoff 仍在 upload flow/API adapter seam；页面只展示准备态和确认提交边界。 | `upload token`、OSS secret、signedUrl、objectKey、bucket、internalPath 不进页面/业务 mapper；dev upload 不显示生产上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| 材料查看/过期失败 | 材料查看只走 adapter 生成的受控 request，UI 只展示文件名、大小、上传时间摘要。 | 页面不展示 session/header/token/statusCode/raw backend/auditLog/diagnostics；失败只提示安全中文。 | 真实材料访问 provider、API audit-log。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补职位、简历、投递、面试、认证 request failure 的安全中文 smoke guard。
   - 补 candidate session provider adapter smoke，确保 job/resume/application/interview/certification/material access 继续经 adapter/request seam，不变成登录或 RBAC policy consumer。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补 material access route + session header 只能在 provider seam 内构造的 guard。
   - 补 material prepared copy 只能来自 adapter success branch，材料查看失败/过期不暴露 auth/backend/audit 工程词。
   - 补 upload preparation/dev upload handoff 不泄露 OSS/provider/audit 内部字段，也不写成生产完成。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 session/material provider adapter smoke guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 smoke matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 16:25:47 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope、availableActions、disabledReason 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 material/session/audit viewmodel seams

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `feat/mp-material-session-audit-viewmodel-seams-20260706` 完成整包 `MP-MATERIAL-SESSION-AUDIT-VIEWMODEL-SEAMS-01`：

1. candidate session safe UX matrix：盘点职位、简历、投递、面试、残疾人认证对候选人本人态/session 失败的展示边界，锁住 401/403/过期只经 request seam 转安全中文。
2. material access/audit view model seam：盘点认证材料上传/查看、投递材料引用、材料查看失败/过期、未来 audit-log evidence，锁住内部字段不进页面文案或业务 mapper。
3. miniapp RBAC isolation + preview evidence：小程序不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics；重建预览并记录产物时间。

### 2. Safe UX / View Model 矩阵

| 链路 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 职位/简历/session 失败 | 职位读取走普通 API seam；简历 current/save 带 dev/header session。 | 页面/业务 mapper 不持有 token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend；失败只显示安全中文。 | 真实微信登录 provider。 |
| 投递/面试本人态 | precheck/create、记录/详情、面试接受/拒绝经 adapter/API seam。 | 不消费平台/企业 RBAC、dataScope、availableActions、disabledReason，不自行判断 401/403。 | API UOW 后续验收、真实 session source。 |
| 认证材料 view model | 上传准备/dev upload 与受控 material view 仍在 adapter seam；UI 只展示文件名、大小、上传时间。 | upload token、signedUrl、objectKey、bucket、internalPath、auditLog、diagnostics 不进入页面文案或业务 mapper；dev upload/fallback 不显示生产上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| Audit evidence | 小程序当前不展示 audit-log evidence。 | audit-log diagnostics、平台 actor/operator、review log 不进入 view model；不把审计 readiness 写成生产闭环。 | API audit-log、跨端材料审计闭环。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 candidate session UX API seams 不暴露 login token、raw backend、permission code 的 guard。
   - 补业务 mapper 不建模 material audit evidence、upload/material session 或 storage 坐标的 guard。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补 material view model seam 不暴露 audit-log evidence 或平台 actor diagnostics 的 guard。
   - 补认证页不持有 material audit evidence、provider session 或 storage 坐标的 guard。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 session/material/audit viewmodel seam guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 16:10:42 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC、dataScope 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 RBAC session material audit pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `test/mp-rbac-session-material-audit-pack-20260706` 完成整包 `MP-RBAC-SESSION-MATERIAL-AUDIT-PACK-01`：

1. candidate session UX/source guard：盘点登录/session/request seam、候选人本人态接口、401/403/会话过期文案，锁住页面/业务 mapper 不持有登录态和 raw status 细节。
2. material audit/access readiness：盘点残疾人认证材料上传/查看、投递材料引用、材料查看失败/过期，锁住 readiness 不得写成 OSS/material provider/audit-log 生产完成。
3. miniapp RBAC isolation + smoke matrix：小程序只消费候选人本人态普通业务响应，不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics。

### 2. Smoke 矩阵

| 链路 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| Candidate session UX | `miniapp-session` 仍是 dev/header seam；request seam 统一映射 401/403。 | 页面/组件/业务 mapper 不持有 token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend；用户只看到安全中文失败提示。 | 真实微信登录 provider。 |
| 本人态接口 | 简历、投递、面试、认证 current/submit/material view 经 adapter/API seam 带本人态上下文。 | 页面不直连 `/api/v1`，不自行判断 401/403/statusCode，不新增登录态常量。 | 真实 session source 接入后替换 provider/adapter。 |
| 材料上传/查看 | 上传准备/dev upload 与受控 material view 仍只在 adapter seam；UI 只展示文件名、大小、上传时间等安全摘要。 | upload token、signedUrl、objectKey、bucket、internalPath 不进页面文案；材料查看失败/过期只显示安全中文。 | 真实材料 provider、真实 upload token/material session。 |
| RBAC/audit 隔离 | 小程序不承担平台/企业 RBAC。 | 不消费 policy source、dataScope、availableActions、disabledReason、audit-log diagnostics；不把 audit-log readiness 写成生产完成。 | API audit-log、跨端材料审计闭环。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补页面/组件和业务 mapper 不消费平台 RBAC policy source 或 audit-log diagnostics 的 guard。
   - 补 auth/material failure visible copy 不出现 status/backend/RBAC/audit diagnostics 工程词的 guard。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补材料查看不可用和 download failure 必须使用安全中文文案的 guard。
   - 补材料显示面不得暴露 provider secret，且不得把 provider/audit readiness 写成生产完成。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 session/material/audit/RBAC guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 smoke matrix、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 15:56:48 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC 或 audit-log diagnostics 展示。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 wechat/material provider seam pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `test/mp-wechat-material-provider-seam-pack-20260706` 完成整包 `MP-WECHAT-MATERIAL-PROVIDER-SEAM-PACK-01`：

1. 真实微信登录 provider adapter seam：盘点 `miniapp-session`、request seam、页面调用边界，锁住真实微信登录细节只能进入 provider/adapter。
2. 材料上传/查看 provider seam：盘点残疾人认证材料上传、材料摘要、受控查看、投递材料引用，锁住 provider secret/storage 坐标不得进入页面、用户文案或业务 mapper。
3. 认证/投递材料预览 smoke 矩阵：明确残疾人认证小程序端仍是页面/adapter/provider seam/readiness，不是微信登录、材料 provider、OSS、audit-log 生产闭环完成。

### 2. Provider Seam 矩阵

| 能力 | 当前小程序状态 | 本轮锁住 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 微信登录 provider | `miniapp-session` 仍是 dev/header seam；request 只转发 adapter 提供的 header。 | 页面/组件/业务 mapper 不持有 `code/sessionKey/openId/unionId/token/session/header/userId/raw backend`，session provider 不承担 request/RBAC policy。 | 真实微信登录 provider。 |
| 材料上传 provider | 上传准备态与 dev upload handoff 只留在 upload flow/API adapter seam。 | `upload token`、OSS secret、signedUrl、objectKey、bucket、internalPath 不进入页面、用户文案或业务 mapper；dev upload/fallback 不写成生产上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| 材料查看 provider | 材料查看只走 adapter 提供的受控 request，UI 只展示文件名/大小/上传时间摘要。 | 页面不展示 header/session 文案，不直读 fileUrl、signedUrl、objectKey、bucket、internalPath、storageRef。 | 真实材料访问 provider。 |
| 投递材料引用 | 投递资料准备区只消费候选人普通 view model 和认证入口。 | 不消费平台/企业 RBAC、dataScope、availableActions、disabledReason，不把材料 readiness 写成生产闭环。 | API audit-log、跨端材料审计闭环。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 session provider 不得变成 request client/RBAC policy consumer 的 guard。
   - 补业务 mapper 不持有真实微信登录细节、dev session request metadata 的 guard。
   - 补材料 provider secret/storage 坐标不得进入页面、组件、业务 mapper 或用户文案的 guard。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补 upload flow seam 不得持有 OSS secret/storage 坐标或生产 provider 完成文案的 guard。
   - 补 material view provider seam 只暴露安全摘要和受控 request metadata 的 guard。
   - 补认证页不持有材料 provider secret/storage 字段或生产完成文案的 guard。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 provider seam guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新本轮 provider seam pack 当前事实、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 15:35:49 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 残疾人认证在小程序端仍是页面/adapter/provider seam/readiness，不是材料 provider、微信登录、OSS 或 audit-log 生产闭环完成。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 wechat/material readiness pack

更新日期：2026-07-06

### 1. 本轮目标

在当前分支 `test/mp-wechat-material-provider-readiness-guard-20260706` 完成整包 `MP-WECHAT-MATERIAL-READINESS-PACK-01`：

1. 微信登录 provider readiness guard：盘点登录/session/provider seam，锁住 dev session/header/fallback 不得写成真实微信登录完成；页面/adapter 不得直读 token/session/raw backend/userId/header 作为生产成功依据。
2. 材料上传/查看 provider readiness guard：盘点残疾人认证材料上传/查看、投递材料引用，锁住 OSS secret/upload token/raw backend/permissionCode/permissions/roles/dataScope 不进入页面、业务 mapper 或用户文案；材料上传成功文案必须来自真实 API/provider success branch。
3. 小程序端材料/认证验收矩阵文档化：明确当前是页面/adapter/guard/readiness，不是材料 provider、微信登录或 OSS 生产闭环完成。

### 2. Readiness 矩阵

| 能力 | 当前小程序状态 | 禁止项 | 剩余硬缺口 |
| --- | --- | --- | --- |
| 微信登录 provider | `miniapp-session` 仍是 dev/header seam；页面只消费 adapter/facade view model。 | 不得写成真实微信登录已接入，不得在页面/业务 mapper 直读 token/session/header/userId/raw backend。 | 真实微信登录 provider。 |
| 材料上传 provider | 上传准备与 dev upload handoff 只留在 upload flow/API adapter seam；页面只展示安全状态。 | 不得暴露 upload token、OSS secret、authorization 细节；dev upload/fallback 不得写成材料上传成功。 | 真实材料 provider、真实 upload token/material session。 |
| 材料查看 provider | 材料查看只走 adapter 提供的受控 request，UI 只展示文件名/大小/上传时间摘要。 | 不得展示 fileUrl/objectKey/bucket/signedUrl/internalPath/storageRef 或 session header 文案。 | 真实材料访问 provider。 |
| 投递材料引用 | 投递前置资料准备区只消费候选人普通 view model 和认证入口。 | 不得引用平台/企业 RBAC、permissionCode、roles、dataScope。 | API audit-log、跨端材料审计闭环。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补页面/组件不持有 upload token、OSS secret、authorization 细节的 guard。
   - 补业务 adapter/mapper 不把 upload token、OSS secret 当候选人业务状态的 guard。
   - 补用户可见文案不出现 upload token、OSS、上传密钥、材料上传成功或生产完成口径的 guard。
   - 扩 runtime 完成度禁词，避免把真实材料服务/正式上传写成已接入。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补 upload token readiness 只能留在 upload flow seam 的 guard。
   - 补认证页、材料展示面不得暴露 upload token、OSS secret、authorization 或宣称生产材料 provider 完成。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮微信登录/材料 provider readiness guard 进入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新整包当前事实、验证占位、预览目录占位和剩余硬缺口。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 15:12:49 CST`。

### 5. 风险与下一步

1. 本轮只做 source guard/docs，不接真实微信登录、不接真实 OSS 密钥、不改 API/shared-kernel/平台/企业。
2. 残疾人认证在小程序端仍是页面/adapter/guard/readiness，不是材料 provider、微信登录或 OSS 生产闭环完成。
3. 剩余硬缺口：真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。

## 小程序 reinvite readiness copy guard

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-reinvite-readiness-copy-guard-20260706`，完成 `MP-REINVITE-READINESS-COPY-GUARD-01`：

1. 盘点小程序面试记录/详情对“企业再次邀约后新 `pending_confirmation` 面试”的展示边界。
2. 补 source/copy guard：不得把再次邀约 UOW 写成面试模块生产闭环完成；fallback/dev header/session 不能伪成功；页面不直接判断 401/403/statusCode/session/token/header/userId/raw backend/permissionCode。
3. 写清真实微信登录仍只替换 provider/adapter seam，小程序不新增权限码，不消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason。

### 2. 再次邀约展示边界

| 链路 | 小程序当前消费 | 本轮锁住 |
| --- | --- | --- |
| 面试列表读取 | `fetchMiniappInterviews()` 经 request seam 带本人态 dev session header，返回普通面试列表业务响应。 | 再次邀约产生的新 `pending_confirmation` 面试只能通过列表/详情 view model 展示。 |
| 记录页展示 | `mergeInterviewRecordsFromApi()` 将 API 面试记录合并或创建为候选人记录。 | 新待确认面试进入记录/面试 tab，但不展示平台线索池或企业/平台 RBAC 字段。 |
| 详情页操作区 | `ApplicationInterviewSection` 仍只在 `pending_confirmation` 显示接受/拒绝。 | 页面不自行推导再次邀约规则，不把 UOW 写成完整生产闭环。 |
| fallback/dev seam | API 不可用时只展示安全中文失败/稍后重试。 | fixture/fallback/dev session 不能出现“再次邀约成功”或动作伪成功。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-interview-read-api-source.ts`
   - 补再次邀约读路径 guard：API 面试列表可创建或合并记录，新 `pending_confirmation` 面试通过安全 view model 展示。
   - 补记录页/详情页/组件不消费 scoped RBAC 字段、不宣称再次邀约生产闭环的 guard。
2. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 补再次邀约相关 action copy guard，防止 UOW、fixture、fallback 或 dev session 被写成生产成功。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保再次邀约 read/action 边界进入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位、预览目录占位和剩余风险。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 14:44:20 CST`。

### 5. 风险与下一步

1. 当前只锁住小程序消费再次邀约结果的展示边界，不新增再次邀约发起入口。
2. 面试仍不是完整生产闭环；消息全量同步/已读、真实微信登录、跨端面试生产验收继续以后端/公共底座为准。
3. 本轮不改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 action UOW smoke checklist

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-action-uow-smoke-checklist-20260706`，完成 `MP-ACTION-UOW-SMOKE-CHECKLIST-01`：

1. 补投递 create、投递详情刷新、面试接受/拒绝动作后的 smoke/预览清单和 source guard。
2. 锁住成功必须来自 API action result branch；fixture/fallback/dev session 只能安全降级，不能伪成功。
3. 真实微信登录后仍只替换 provider/adapter seam；小程序不新增权限码，不消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason。

### 2. UOW Smoke 清单

| 链路 | 必须成立 | 禁止项 |
| --- | --- | --- |
| 投递 precheck/create | `loadApplicationCheckData()` 继续经 `loadJobDetail()`、`precheckMiniappApplication()`、`createMiniappApplication()` 走 adapter/API seam。 | 页面直连 API、跳过 precheck、自造本地投递成功。 |
| 投递详情刷新 | `loadApplicationDetailWithState()` 保持 API refresh 与 fallback branch 显式分离，fallback 只给安全中文提示。 | 把 fallback/fixture 写成刷新成功或生产闭环。 |
| 面试接受/拒绝 | action 成功后读取 `fetchMiniappInterviewDetail()` fresh detail，并合并记录/详情；成功 copy 只在 `source: 'api'` branch。 | fallback/mock/dev session 返回“已接受/已拒绝”等伪成功。 |
| 权限与登录边界 | 真实微信登录只替换 provider/adapter；页面只消费普通业务 view model。 | 新增权限码，消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 补投递 precheck/create 仍在 adapter/API seam 的 smoke guard。
   - 补投递详情 API refresh 与 fallback branch 显式分离 guard。
   - 补面试 action success 必须绑定 API branch 和详情刷新 guard。
2. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 补面试 action result、fresh detail refresh、fallback branch 显式分离 guard。
   - 补 runtime source 不展示 UOW/dev seam/fixture fallback 伪成功文案 guard。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保本轮 UOW smoke guard 进入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位、预览目录占位和剩余风险。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 14:25:47 CST`。

### 5. 风险与下一步

1. 当前投递/面试仍不是完整生产闭环，只是 precheck/create、记录/详情刷新和面试接受/拒绝动作切片。
2. 真实微信登录、消息全量同步/已读、跨端投递/面试生产验收、真实材料 provider 仍是后续债务。
3. 本轮不改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 action refresh readiness

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-action-refresh-readiness-20260706`，完成 `MP-ACTION-REFRESH-READINESS-01`：

1. 盘点投递 precheck/create、投递记录/详情刷新、面试接受/拒绝后的刷新/失败态；未来 API UOW 合入后，小程序只消费本人态普通业务响应，不消费平台/企业线索池或 RBAC/dataScope 字段。
2. 补 source/copy guard：成功文案只能来自 API action result；fallback/dev header/session/dev upload 不能写成生产成功；动作成功后必须刷新记录/详情或展示安全中文刷新失败提示；页面不直接判断 `401/403/statusCode/session/token/header/userId/raw backend/permissionCode`。
3. 写清仍等待 API UOW、真实微信登录、真实材料 provider，重建 mp-weixin 预览并记录时间。

### 2. Action Refresh 边界

| 链路 | 当前小程序消费 | 刷新/失败态 | 等待项 |
| --- | --- | --- | --- |
| 投递 precheck | `precheckMiniappApplication()` 经 adapter/request seam 带 dev session header，页面只消费 precheck view model。 | 页面不判断 401/403/statusCode；失败由 request seam 给候选人中文提示。 | API UOW 后继续只消费本人态普通业务响应。 |
| 投递 create | `createMiniappApplication()` 返回后才写入 created record；页面只在 `created.value` 存在时展示“投递成功”。 | 成功后提供 `openCreatedApplicationDetail()` 详情入口；失败不生成本地成功记录。 | 完整投递生产验收仍等待后端 UOW 与跨端状态闭环。 |
| 记录/详情读取 | `loadRecordDataWithState()`、`loadApplicationDetailWithState()` 优先读取 API 面试列表/详情并合并。 | 记录页 `onShow` 刷新；详情页成功 notice 与 fallback error copy 分离，fallback 只提示稍后重试。 | 消息全量同步/已读、平台线索池语义不由小程序消费。 |
| 面试接受/拒绝 | API action 成功后 `fetchMiniappInterviewDetail(actionInterview.interviewId)` 读取 fresh detail 并合并。 | 页面仅在 `result.source === 'api'` 时展示成功 toast 和刷新成功 notice；fallback 只显示失败/稍后重试。 | API UOW 合入后仍只消费普通业务响应，不消费 RBAC/dataScope 字段。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 补投递成功详情入口 guard，确认详情跳转只来自 API-created application id。
   - 补记录页 `onShow` 刷新 guard。
   - 补详情页 API 成功 notice 与 fallback error copy 分离 guard。
   - 补面试 action fallback 不复用 API 刷新成功 notice 的 guard。
2. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 补面试 action 成功后读取 fresh detail 的 guard。
   - 补详情页刷新失败安全中文提示 guard。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 action refresh readiness 进入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、等待项、验证占位和预览目录占位。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 14:03:32 CST`。

### 5. 风险与下一步

1. 当前投递/面试仍不是完整生产闭环，只是 precheck/create、记录/详情刷新和面试接受/拒绝动作切片。
2. API UOW、真实微信登录 provider、真实材料 provider/非 dev upload、消息全量同步/已读、完整投递/面试生产闭环仍是后续等待项。
3. 本轮未改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 application/interview action production gate

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-application-interview-action-production-gate-20260706`，完成 `MP-APPLICATION-INTERVIEW-ACTION-PRODUCTION-GATE-01`：

1. 盘点小程序投递 precheck/create、投递记录/详情、面试接受/拒绝当前 action result 消费，明确真实 API、fixture/fallback、dev header/session、失败态和刷新策略。
2. 补 source/copy guard：页面/组件/adapter 不展示“生产完成/全量闭环”等误导词；不得消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason；真实登录后仍只替换 provider/adapter，不新增权限码。
3. 若 action 成功文案可能来自 fallback/mock/dev seam，只做最小 guard 或文案修正。

### 2. Action Result 边界

| 链路 | 真实 API | fixture/fallback | dev header/session | 失败态/刷新策略 |
| --- | --- | --- | --- | --- |
| 投递 precheck | `precheckMiniappApplication()` 经 adapter 调 `/api/v1/miniapp/applications/precheck`。 | 页面无本地成功；失败由 request seam 安全中文提示。 | `createMiniappSessionHeader()` 只在 API adapter 内携带。 | 页面按 precheck view model 展示能否投递，不推导权限。 |
| 投递 create | `createMiniappApplication()` 返回结果后，`rememberCreatedApplicationRecord(created, job)` 才写入本地记录。 | 不从 fixture/fallback 生成“投递成功”。 | dev session 仍只在 API adapter 内。 | 创建失败不生成记录；成功后可进入投递详情。 |
| 记录/详情读取 | `loadRecordDataWithState()`、`loadApplicationDetailWithState()` 优先读取 API 面试列表/详情并合并记录。 | 读取失败可展示本地可用记录，但 notice 明确“不伪造接受或拒绝结果”。 | dev session 由 interview/application API adapter 携带。 | 详情页可重试刷新；记录页 loading/notice 只说明同步边界。 |
| 面试接受/拒绝 | `acceptMiniappInterview()` / `rejectMiniappInterview()` 成功后再 `fetchMiniappInterviewDetail()` 并合并记录。 | 缺 interviewId、API 关闭或异常只能返回失败/稍后重试文案。 | dev session 只在 `miniapp-interview-api` 请求层携带。 | 页面仅在 `result.source === 'api'` 时展示成功 toast 和刷新成功 notice；fallback 只显示失败提示。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 补投递 create guard，确认本地记录只在 API create result 返回后写入。
   - 补详情页 action result guard，确认“已提交面试反馈”只在 API action result 时展示。
2. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 补 interview adapter guard，锁住成功文案只来自 API action branch。
   - 补 fallback branch guard，确认 fallback 只能是失败/稍后重试，不伪造成功。
   - 补页面 guard，确认成功 toast 和刷新成功 notice 只在 `result.source === 'api'` 分支。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 action result 生产口径进入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位和剩余风险。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 13:43:32 CST`。

### 5. 风险与下一步

1. 当前投递/面试仍不是完整生产闭环，只是 precheck/create、记录/详情、面试接受/拒绝动作切片。
2. 真实微信登录、消息全量同步/已读、跨端投递/面试生产验收、平台/企业 RBAC 与线索池语义仍以后端/公共底座为准。
3. 本轮未改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 MVP module status matrix

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-mvp-module-status-matrix-20260706`，完成 `MP-MVP-MODULE-STATUS-MATRIX-01`：

1. 覆盖职位列表/详情、在线简历、投递 precheck/create/记录/详情、面试详情/消息/接受拒绝、残疾人认证 current/submit/resubmit/material、我的页入口，按 `runtime 已接`、`readiness/guard`、`fixture/fallback`、`后续债务` 标注完成度。
2. 补 source/copy guard：页面/组件/adapter 不得把 fixture/fallback、dev upload、dev header/session、部分动作切片写成完整生产能力；不得消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason；不得展示工程词给用户。
3. 更新当前快照和 handoff，记录小程序端剩余 MVP 缺口与预览目录时间。

### 2. MVP 模块状态矩阵

| 模块 | runtime 已接 | readiness/guard | fixture/fallback | 后续债务 |
| --- | --- | --- | --- | --- |
| 职位列表/详情 | API 列表/详情 adapter、mapper、页面读取链路已接，职位只展示 published 口径。 | 页面不直连 `/api/v1`，mapper 不自造职位状态。 | job 本地 fixture 已移除；API 异常走安全错误态，不回落本地职位数据。 | 真实数据质量、筛选/排序口径继续跟 API 契约。 |
| 在线简历 | current read/save adapter、mapper、编辑页和底部 action 已接。 | 页面不持有 session/header，不展示工程词；学历/字段枚举不端内扩展。 | 保存失败走候选人中文提示。 | 真实登录 source 接入后只替换 session provider。 |
| 投递 precheck/create/记录/详情 | precheck/create adapter、记录页、详情页、记录刷新和详情导航已接。 | 不写完整生产闭环；页面不消费平台线索池或 scoped RBAC 字段。 | 失败时仍有 fixture/fallback 安全中文降级，不能写成真实成功。 | 完整投递生产验收、跨端线索/状态闭环仍以后端/公共底座为准。 |
| 面试详情/消息/接受拒绝 | 面试读取、详情、消息入口、接受/拒绝动作切片已接。 | pending confirmation 由 adapter 状态控制；页面不展示 no-show/平台线索池语义。 | 消息同步失败和记录 fallback 只做安全降级。 | 消息全量同步/已读、完整面试生产闭环仍是后续债务。 |
| 残疾人认证 current/submit/resubmit/material | current、submit seam、canResubmit/resubmitMessage 消费、材料安全摘要/受控查看、upload preparation/dev upload seam 已接。 | 页面不推导 rejected，不展示内部存储字段，不伪造上传/重提/认证成功。 | pending fixture 和缺材料时继续阻断提交。 | 非 dev upload、真实材料 provider、完整重新提交契约继续等 API/公共底座。 |
| 我的页入口 | 认证入口、简历入口、状态摘要和 profile adapter 合并认证 current 已接。 | 入口走 navigation facade，不持有 API/session/header 常量。 | 认证状态读取失败降级为可理解中文提示。 | 真实登录和账号设置能力后续接入。 |

### 3. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 新增全 MVP runtime boundary guard，禁止把 fixture/fallback/dev seam/部分动作切片写成完整生产能力。
   - 继续锁住平台线索池、平台/企业 scoped RBAC 字段不进入小程序 runtime source。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 MVP 模块完成度 guard 进入全量 miniapp source guard。
3. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 写入小程序 MVP 模块状态矩阵、剩余缺口、验证占位和预览目录占位。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 12:46:25 CST`。

### 5. 风险与下一步

1. 当前小程序不得描述为全量完成或生产闭环；投递/面试仍是已有记录、详情、adapter 和部分动作切片。
2. 真实微信登录、完整投递/面试生产闭环、消息全量同步/已读、非 dev upload、真实材料 provider、完整重新提交契约仍是后续债务。
3. 本轮未改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 application/interview truth gate

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-application-interview-truth-gate-20260706`，完成 `MP-APPLICATION-INTERVIEW-TRUTH-GATE-01`：

1. 复查小程序投递/面试链路：`pages/applications`、`pages/records`、面试详情/消息/接受拒绝动作、投递 precheck/create adapters，列清真实 API、fallback/fixture、readiness/guard 的边界。
2. 补 source/copy guard：页面/组件不得展示“投递模块已完成/面试模块已完成/生产闭环”等误导文案；不得把 mock/fallback 当真实成功；不得消费平台线索池/RBAC/dataScope/reviewerScope/availableActions/disabledReason 字段。
3. 文档写清投递/面试未完成点，避免后续 handoff 把已有切片写成完整模块收口。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 补投递/面试事实口径 guard：禁止 runtime copy 宣称完整模块、生产闭环或完整闭环。
   - 补 API/fallback source 边界断言，保留 adapter 层显式 source 区分。
   - 补页面/组件不展示 mock/fallback wording、不消费 scoped RBAC 字段的断言。
2. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 补面试动作切片 guard：接受/拒绝动作不能被写成完整生产模块，不能展示 mock/fallback 成功口径。
   - 继续锁住不消费平台线索池和 scoped RBAC 字段。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保投递/面试事实口径进入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、未完成点、验证占位和剩余风险。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 12:11:36 CST`。

### 4. 风险与下一步

1. 当前小程序投递/面试不是完整生产闭环，只是已有记录、详情、adapter、precheck/create 和部分面试动作切片。
2. 真实登录态、完整消息已读/同步、投递/面试全流程生产验收、平台/企业 RBAC 和线索池语义继续以后端/公共底座为准。
3. 本轮未改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 scoped RBAC copy boundary

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-scoped-rbac-copy-boundary-20260706`，完成 `MP-SCOPED-RBAC-COPY-BOUNDARY-01`：

1. 复查简历、投递、面试、残疾人认证、材料查看页面/组件/业务 mapper，补 guard：不得消费平台/企业 `scopedRead`、`dataScope`、`reviewerScope`、`availableActions`、`disabledReason`，不得把 API RBAC scoped 字段当小程序业务状态。
2. 补 request/auth copy guard：用户可见失败态、空态、toast 不展示 scope/scopedRead/reviewerDataScope/dataScope/diagnostics/productionReady/runtimeEnforced/gapMatrix/statusCode/401/403/session/token/header/userId/raw backend。
3. 文档写清：小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC；真实微信登录后也只替换 provider/adapter，不新增权限码、不扩 DTO、不在页面推导权限。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 scoped RBAC 字段消费 guard，锁住页面/组件/业务 mapper 不消费 action/reviewer scoped 字段。
   - 扩展 request/auth 用户可见文案禁词，覆盖 scope/scopedRead/reviewerDataScope/dataScope/availableActions/disabledReason 等工程词。
2. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 扩展用户可见失败态、空态、toast 文案扫描，防止 scoped RBAC、runtime diagnostics、session/header/raw backend 词回流到候选人界面。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 scoped RBAC copy/boundary guard 纳入全量 miniapp source guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位和剩余风险。

### 3. 验证结果

待执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 11:37:48 CST`。

### 4. 风险与下一步

1. 当前小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC。
2. 后续真实微信登录或 API RBAC scoped 字段继续演进时，小程序只替换 provider/adapter 或消费后端普通业务结果，不新增权限码、不扩 DTO、不在页面推导权限。
3. 本轮未改运行时代码，通常无需重启服务；仍会重建 mp-weixin 产物供预览。

## 小程序 real login provider contract preflight

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-real-login-provider-contract-preflight-20260706`，完成 `MP-REAL-LOGIN-PROVIDER-CONTRACT-PREFLIGHT-01`：

1. 基于上一轮真实微信登录 provider readiness，补 provider contract/source guard：`uni.login`、`wx.login`、code、sessionKey、openId、unionId 等只能出现在 `miniapp-session` provider 或 adapter seam。
2. 补 request/auth copy guard：简历、投递、面试、残疾人认证、材料查看页面不得新增 header/userId/token/session/raw status 判断，不消费平台/企业 RBAC、dataScope、gapMatrix。
3. 文档写清：当前仍是 dev/header seam，不是真实登录；后续真实登录只替换 provider/adapter，不新增权限码、不扩 DTO、不在页面推导权限。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 新增真实登录契约预检断言，锁住页面/组件/业务 mapper 不持有登录、header、session 细节。
   - 新增 request seam 断言，防止通用 request 层变成真实登录 provider 或暴露登录契约字段。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保真实登录契约预检进入全量 miniapp source guard。
3. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位和剩余风险。

### 3. 验证结果

待执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 11:22:23 CST`。

### 4. 风险与下一步

1. 当前仍是 dev/header seam，不是真实微信登录态或生产 session source。
2. 小程序不承担平台/企业 RBAC，不新增权限码、不扩 DTO、不自行推导权限。
3. 后续真实登录合入后，小程序只替换 `apps/mp/src/adapters/miniapp-session.ts` provider 或 adapter seam，页面和业务 mapper 不应持有 code/sessionKey/openId/unionId。

## 小程序 real login provider readiness

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-real-login-provider-readiness-20260706`，完成 `MP-REAL-LOGIN-PROVIDER-READINESS-01`：

1. 盘点未来真实微信登录接入边界：`uni.login`、`wx.login`、code、sessionKey、openId、unionId 等只能出现在 `miniapp-session` provider 或 adapter seam。
2. 补 source guard：简历、投递、面试、残疾人认证、材料查看页面不得新增登录态常量、header/userId/token/session/raw status 判断，也不得消费平台/企业 RBAC、dataScope、gapMatrix。
3. 文档写清：当前仍是 dev/header seam，不是真实登录；后续真实登录只替换 provider/adapter，不新增权限码、不扩 DTO、不在页面推导权限。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 扩展用户可见文案采集和禁词，覆盖 sessionKey、openId、unionId、loginCode、authCode、jsCode 等登录工程词。
2. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 扩展页面/组件 guard，禁止真实登录调用、登录 code、sessionKey、openId、unionId、临时 header/session 常量进入页面组件。
   - 新增 business adapters/mappers guard，防止业务 mapper 持有真实登录 provider secrets 或临时 session 常量。
   - 继续要求 401/403/登录失效走 request seam 安全中文 mapper。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保真实登录 provider 边界纳入全量 miniapp guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位和剩余风险。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
```

结果：通过。全量验证和预览目录生成时间待收尾回填。

继续执行全量验证：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 11:06:33 CST`。

### 4. 风险与下一步

1. 当前仍是 dev/header seam，不是真实微信登录态或生产 session source。
2. 小程序不承担平台/企业 RBAC，不新增权限码、不扩 DTO、不自行推导权限。
3. 后续真实登录合入后，小程序只替换 `apps/mp/src/adapters/miniapp-session.ts` provider 或 adapter seam，页面和业务 mapper 不应持有 code/sessionKey/openId/unionId。

## 小程序 RBAC runtime gap user copy guards

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-rbac-runtime-gap-user-copy-20260706`，完成 `MP-RBAC-RUNTIME-GAP-USER-COPY-01`：

1. 复查简历、投递、面试、残疾人认证、材料查看失败态/空态/toast 文案，不展示 diagnostics、runtimeEnforced、productionReady、permissionCode、role、session、header、token、userId、statusCode、raw backend/error stack。
2. 补 source guard：页面不直连 `/api/v1`，不直接判断 401/403/statusCode，不消费平台/企业 RBAC、dataScope、gapMatrix。
3. 文档写清：小程序仍不承担平台/企业 RBAC，不新增权限码，不接真实登录；后续真实 session source 只替换 session provider 或消费 API 普通业务响应。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 扩展用户可见文案采集和禁词，覆盖 diagnostics、runtimeEnforced、productionReady、permissionCode、role、dataScope、gapMatrix 等 RBAC runtime gap 工程词。
2. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补页面/组件 guard，禁止消费 RBAC diagnostics、runtime gap matrix、data scope、roles 或 permission codes。
   - 扩展 auth/error 可见文案 guard，确保简历、投递、面试、残疾人认证与 request error copy 不泄露 RBAC runtime gap wording。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 RBAC runtime gap 用户文案边界纳入全量 guard。
4. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位和剩余风险。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
```

结果：通过。全量验证和预览目录生成时间待收尾回填。

继续执行全量验证：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:47:27 CST`。

### 4. 风险与下一步

1. 当前仍是 dev/header seam，不是真实微信登录态或生产 session source。
2. 小程序不承担平台/企业 RBAC，不新增权限码、不扩 DTO、不自行推导权限。
3. 后续真实 session source 或 API RBAC 合入后，小程序只替换 `apps/mp/src/adapters/miniapp-session.ts` provider 或消费后端普通业务响应。

## 小程序 session provider swap readiness

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-session-provider-swap-readiness-20260706`，完成 `MP-SESSION-PROVIDER-SWAP-READINESS-01`：

1. 盘点 `miniapp-session` provider 使用面：简历、投递、面试、残疾人认证、材料查看都只能经 adapter/request seam 携带本人态上下文。
2. 补 source guard：未来替换真实 session provider 时，只允许改 provider/adapter，不允许页面新增登录态、权限码、401/403 判断或平台/企业 RBAC 概念。
3. 文档写清：当前仍是 dev/header seam，不是真实登录；生产登录接入时小程序只换 provider 或消费后端业务响应，不新增权限码、不扩 DTO。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 `mp-config` 与 `miniapp-session` provider 断言，锁住临时 dev session 来源只在 config/provider 层。
   - 补 session provider swap guard，要求页面/组件不得引入 `uni.login`、`wx.login`、session/header/userId 常量、401/403 分支、权限码或 RBAC 判断。
   - 补 adapter 使用面断言，覆盖简历、投递、面试、残疾人认证、材料查看继续通过 adapter seam 消费 session context。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 provider swap guard 进入全量 miniapp source guard。
3. `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`
   - 更新当前事实、验证占位和剩余风险。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
```

结果：通过。全量验证和预览目录生成时间待收尾回填。

继续执行全量验证：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:33:33 CST`。

### 4. 风险与下一步

1. 当前仍是 dev/header seam，不是真实微信登录态或生产 session source。
2. 小程序不承担平台/企业 RBAC，不新增权限码、不扩 DTO、不自行推导权限。
3. 后续真实 session source 或 API RBAC 合入后，小程序只替换 `apps/mp/src/adapters/miniapp-session.ts` provider 或消费后端普通业务响应，页面和组件不应持有 header/session 常量。

## 小程序 auth error user copy guards

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-auth-error-user-copy-guards-20260706`，完成 `MP-AUTH-ERROR-USER-COPY-GUARDS-01`：

1. 复查简历、投递、面试、残疾人认证失败态/空态/toast 文案，确保未登录、无权限、服务异常均为候选人可理解中文。
2. 补 source guard：页面不直连 `/api/v1`，不直接判断 401/403，不展示 statusCode/session/header/token/userId/permissionCode/raw backend/error stack。
3. 文档写清：小程序不承担平台/企业 RBAC，不新增权限码，不接真实登录；后续真实 session source 只替换 session provider 或消费 API 普通业务响应。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补可见文案采集，覆盖页面、组件、request error seam 与简历/投递/面试/残疾人认证 adapter mapper。
   - 增加 401/403 安全中文映射 guard，要求页面/组件不得检查 auth status code 或 request error mapper 细节。
   - 锁住用户可见文案不出现 statusCode、session、header、token、userId、permissionCode、raw backend、error stack、API/DTO/mock/fallback 等工程词。
2. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 扩展用户可见文案禁词，覆盖 header、token、userId、permissionCode、statusCode、raw backend、error stack。
3. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 auth error user copy guard 纳入全量 miniapp guard。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
```

结果：通过。全量验证和预览目录生成时间待收尾回填。

继续执行全量验证：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:17:50 CST`。

### 4. 风险与下一步

1. 小程序仍不承担平台/企业 RBAC，不新增权限码、不接真实登录。
2. 当前仍是 dev/header seam；生产登录态真实来源以后端/API 为准。
3. 后续真实 session source 或 API RBAC 合入后，小程序只替换 `miniapp-session` provider 或消费后端普通业务响应，不在页面推导权限。

## 小程序 session RBAC consumption guards

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-session-rbac-consumption-guards-20260706`，完成 `MP-SESSION-RBAC-CONSUMPTION-GUARDS-01`：

1. 小程序本人态/RBAC 消费边界 guard：页面不出现权限码、role、RBAC、admin/company/platform 权限判断，不新增菜单权限/按钮权限。
2. 401/403/未登录/无权限类响应的用户态兜底：只在 adapter/facade 层做安全中文提示映射，页面不展示 session/header/token/userId/raw backend/error stack。
3. 文档写清：小程序当前只具备本人态 session seam 与错误提示消费防线，不承担平台/企业 RBAC。

### 2. 实际改动

1. `apps/mp/src/adapters/mp-request-error.ts`
   - 增加 `MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE` 与 `MP_REQUEST_FORBIDDEN_ERROR_TITLE`。
   - `resolveMpRequestErrorTitle(title, statusCode)` 将 401 映射为“请重新进入小程序后再试”，403 映射为“当前账号暂不能进行此操作”，不透出状态码、权限码、token/header/session 或后端错误。
2. `apps/mp/src/adapters/mp-request.ts`
   - 非 2xx 响应按 `response.statusCode` 走统一错误提示映射；页面和业务 adapter 不直接消费 raw response error。
3. `apps/mp/scripts/verify-miniapp-request-boundary.ts`
   - 补 guard：页面/组件不得消费 RBAC role、permission code、菜单权限、按钮权限、admin/company/platform 权限概念。
   - 补 guard：401/403 映射必须是安全中文提示，且 request seam 不把 raw backend/error stack 暴露给用户。
4. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 补 coverage 断言，确保 RBAC 消费边界和 401/403 映射纳入全量 miniapp guard。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
```

结果：通过。全量验证和预览目录生成时间待收尾回填。

继续执行全量验证：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:02:15 CST`。

### 4. 风险与下一步

1. 当前仍是 dev/header seam，不是生产登录态。
2. API/shared-kernel/平台/企业 RBAC 不在本轮；小程序不新增权限码、不自行推导权限。
3. 后续真实 session source/API RBAC 合入后，小程序只替换 `miniapp-session` provider 或消费后端普通业务响应。

## 小程序 session scope readiness

更新日期：2026-07-06

### 1. 本轮目标

从本地最新 `main` 新建 `feat/mp-session-scope-readiness-20260706`，完成 `MP-SESSION-SCOPE-READINESS-01`：

1. 盘点本人态边界：简历 current/save、投递 precheck/create、面试 read/action、残疾人认证 current/submit/material view。
2. 补强 source guard：页面不直连 `/api/v1`，不持有 session/header/userId/token/raw backend；本人数据请求必须经 adapter request seam 携带必要 header/上下文。
3. 写清真实 session readiness：当前仍是 dev/header seam，不是生产登录态；后续等 API 真实 session source 后，只替换 adapter session provider，不改页面。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-session.ts`
   - 新增小程序端本人态 session provider，集中 `x-miniapp-session-user-id` dev header 和当前用户上下文。
2. `apps/mp/src/adapters/miniapp-resume-api.ts`
   - 简历 current/save 经 `createMiniappSessionHeader()` 带本人态上下文。
3. `apps/mp/src/adapters/miniapp-application-api.ts`
   - 投递 precheck/create 经 adapter seam 带本人态上下文。
4. `apps/mp/src/adapters/miniapp-interview-api.ts`
   - 面试列表、详情、接受/拒绝动作经 adapter seam 带本人态上下文。
5. `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - 残疾人认证 current/submit/upload preparation/dev upload 改为消费统一 session seam。
6. `apps/mp/src/adapters/disability-certification-upload-adapter.ts`
   - 材料查看受控 route 的 session userId 来自统一 session provider，页面仍只转交 adapter request。
7. `apps/mp/src/pages/resume/index.vue`、`apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 用户可见“登录态”改为“账号状态”，避免工程词回流。
8. `apps/mp/scripts/verify-miniapp-request-boundary.ts`、`apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 补本人态 source guard：页面不持有 API/session/header 常量；简历/投递/面试/认证请求必须经 adapter session seam；材料查看 request 必带 header 且页面不展示 header/session 文案。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
```

结果：通过。全量验证和预览目录生成时间待收尾回填。

继续执行全量验证：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 09:44:53 CST`。

### 4. 风险与下一步

1. 当前仍是 dev/header seam，不是生产微信登录态或真实 session source。
2. 后续 API/登录链路确定真实 session source 后，小程序只替换 `apps/mp/src/adapters/miniapp-session.ts` provider；页面、组件和 mapper 不应改成持有 header/session 常量。
3. 本轮不新增权限码，不接平台/企业 RBAC。

## 小程序 disability certification real flow

更新日期：2026-07-05

### 0. CR 修正

本轮追加修正老梁 CR 阻断点：

1. API `DisabilityCertificationMaterialDto.materialId` 是材料实例 ID，不能和 required material 清单 id 直接相等匹配；小程序端改为把第一个已同步 API material 映射到 `certificate-material` 展示位，证件号/类别/等级槽位仍保持准备态，不伪造文件材料。
2. 材料查看不再只返回裸 path；adapter action seam 返回受控 route 的 `url` 和 `x-miniapp-session-user-id` 请求 header，页面只把 adapter request 传给 `uni.downloadFile`，不持有 session/header 常量。
3. 新增 `disability-certification-material-view.ts` 纯 helper，guard 用 `application-1-material-1` 样例断言映射为 `view_material`，并断言生成 `/api/v1/materials/:materialId/miniapp` request 和 miniapp session header。

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
pnpm --filter @nuanyi/mp typecheck
```

继续执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 20:34:03 CST
```

### 1. 本轮目标

从本地最新 `main` 新建 `feat/mp-disability-cert-real-flow-20260705`，完成 `MP-DISABILITY-CERTIFICATION-REAL-FLOW-02`：

1. 接入小程序残疾人认证 upload preparation -> dev upload seam。
2. `canResubmit/resubmitMessage` 只在 mapper/adapter 层消费，页面不推导 rejected 重提资格。
3. 材料查看动作走 `/api/v1/materials/:materialId/miniapp` 受控 route，不展示内部存储字段。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改 API/shared-kernel/企业端/平台端。
3. 不接真实 OSS 上传，不新增状态机，不伪造上传成功、重提成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - 新增 upload preparation client，消费 `uploadMethod/uploadUrl/headers/maxFileSizeBytes/allowedMimeTypes`。
   - 新增 dev upload client，返回的 `fileUrl` 仅作为当前 submit 临时兼容输入。
2. `apps/mp/src/adapters/disability-certification-upload-adapter.ts`
   - 接 upload preparation -> dev upload handoff。
   - 材料展示仍只输出文件名、大小、上传时间、状态和安全动作，不把 `fileUrl/objectKey/storageRef/bucket/internalPath/signedUrl` 放入 view model。
   - 安全材料查看生成受控 material route。
3. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts` / `disability-certification-adapter.ts`
   - 消费 `canResubmit/resubmitMessage` 到 adapter view model 和状态动作文案。
   - 页面不判断 rejected，也不自造重提成功态。
4. `apps/mp/src/pages/certification/disability.vue`
   - 材料操作委托 adapter；查看动作使用受控 route 下载/打开。
   - 无完整认证表单数据时，主按钮仍显示不可提交文案，不用占位字段发起 submit。
5. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts` / `verify-miniapp-coverage-source.ts`
   - 更新 guard：允许 API/upload seam 内部处理临时 `fileUrl`，继续禁止 UI/view model 展示内部字段和伪成功文案。

### 3. 验证结果

已先执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-coverage-source.ts
pnpm --filter @nuanyi/mp typecheck
```

结果：全部通过。

继续执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 20:07:11 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无已知。
```

非阻断后续：

1. P2：接真实文件选择和 OSS 上传；当前 dev upload 只返回 submit 临时兼容 `fileUrl`。
2. P2：补完整认证表单数据来源后，才能把 prepared material 和表单字段一起 submit；当前页面不提交占位字段。
3. P2：材料查看依赖 API controlled route/provider 可用性；小程序不展示 provider 内部字段。

## 小程序 certification readiness checklist

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `docs/mp-certification-readiness-checklist-20260705`，完成：

1. 盘点残疾人认证已接能力和仍为 readiness/guard 的能力。
2. 复查新增工程词禁用是否只扫用户可见文案，不误伤 import、类型或脚本说明。
3. 保持 `current-snapshot.md` 5 条以内，并重建微信预览产物。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传、下载或预览，不提交空材料，不伪造上传成功、提交成功、重新提交成功或认证成功。

### 2. 认证 readiness 清单

已接小程序能力：

1. current 读取：认证页通过 certification adapter 读取 current，页面不直连 API。
2. 四态展示：`not_submitted/platform_pending/approved/rejected` 由 mapper/shared contract 状态映射到求职者可见 view model。
3. 我的页入口：通过 profile adapter/facade 合并认证状态，失败时降级为进入认证页查看。
4. 投递前置入口：资料准备项通过 navigation facade 进入认证页，不散写页面路径。
5. 安全材料摘要：材料展示只经 upload adapter seam 映射为文件名、大小、上传时间等安全摘要。

仍为 readiness/guard 的能力：

1. 材料上传：未接真实上传，不调用 `uni.uploadFile`，不拼上传 URL，不提交空材料。
2. 下载/预览：未接安全材料访问 provider，不展示或直用 `fileUrl/signedUrl/bucket/objectKey/storageRef/internalPath`。
3. 重新提交：仅保留 rejected 状态 readiness 文案；需 API/shared-kernel 明确 `canResubmit`、材料要求、重提后状态与错误码后再接。
4. 用户文案边界：用户可见文本不得出现权限码、RBAC、session、adapter、objectKey、storageRef、signedUrl、后台、审核人、内部字段、mock、fallback、shared-kernel、API 契约等工程词。

### 3. 实际改动

1. `docs/tasks/mp/current-snapshot.md`
   - 保持 5 条以内，写入当前已接能力、readiness 能力、验收边界和剩余债务。
2. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 新增本轮认证 readiness 清单和 guard 误伤复查结论。
3. Guard 误伤复查
   - `verify-miniapp-accessibility-empty-state-source.ts` 已通过；扫描范围为 Vue 模板文本和脚本中的用户可见中文文案，并过滤 import 路径和 scoped 包名。
   - `verify-miniapp-disability-cert-entry-source.ts`、`verify-miniapp-coverage-source.ts` 已通过；继续锁住材料 raw storage 字段和伪成功态。
   - 本轮没有发现真实用户文案命中工程词禁用，因此未改页面 UI。

### 4. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 14:53:26 CST
```

### 5. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约：需 API/shared-kernel 明确 `canResubmit`、重新提交所需材料/字段、重提后状态与错误码。

## 小程序 certification final readiness / copy guard

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-certification-final-readiness-copy-20260705`，完成：

1. 复查残疾人认证 readiness 最终防线，不接真实上传、下载或重新提交。
2. 扩展认证页、我的页认证入口、投递前置资料准备、消息入口的用户可见工程词 guard。
3. 保持 `current-snapshot.md` 5 条以内，并重建微信预览产物。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传、下载或预览，不提交空材料，不伪造上传成功、提交成功、重新提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 扩展用户可见文案禁词扫描，新增 `shared-kernel`、`API 契约`、`接口契约`。
   - 继续只扫描 Vue 模板文本和脚本中的用户可见中文文案，避开 import 路径和脚本说明。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止用户可见共享契约工程词 guard 被移除。
3. 既有认证 guard 复查
   - `verify-miniapp-disability-cert-entry-source.ts` 已覆盖认证页、材料组件、我的页认证入口、投递前置资料准备、消息入口。
   - 继续锁住 `fileUrl/objectKey/storageRef/signedUrl/bucket/internalPath` 不得进入页面/组件展示，重提和认证不得出现伪成功态。
4. `docs/tasks/mp/current-snapshot.md`
   - 保持 5 条以内，记录本轮当前事实和剩余债务。
5. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 本轮只改 source guard/docs，无运行时页面变化，不需要额外服务重启。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 14:42:58 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约：需 API/shared-kernel 明确 `canResubmit`、重新提交所需材料/字段、重提后状态与错误码。

## 小程序 resubmit / provider readiness guard

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-resubmit-provider-readiness-20260705`，完成：

1. 深化认证重新提交契约 readiness guard，不新增重新提交成功态，不改状态机。
2. 复查材料访问 provider 未接入防线，页面/组件不得展示或直用 raw storage 字段。
3. 保持 `current-snapshot.md` 5 条以内，并重建微信预览产物。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传、下载或预览，不提交空材料，不伪造上传成功、提交成功、重新提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 明确 rejected 状态只能保留 mapper/adapter 提供的 readiness 文案。
   - 锁住认证页、认证组件、我的页入口、投递前置资料准备区不得出现本地 `canResubmit`/resubmit wiring、重新提交成功态或端内重提状态。
   - 继续锁住材料展示只能通过 adapter 安全摘要字段，不展示 `fileUrl/objectKey/storageRef/signedUrl/bucket/internalPath`。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止重提契约 readiness guard 被移除。
3. `docs/tasks/mp/current-snapshot.md`
   - 保持 5 条以内，记录本轮当前事实和剩余债务。
4. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 重新提交候选边界仍是认证进度 rejected 面板和底部提交区；必须等 API/shared-kernel 明确 `canResubmit`、材料要求、重提后状态和错误码后再接。
   - 本轮只改 source guard/docs，无运行时页面变化，不需要额外服务重启。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 14:30:39 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约：需 API/shared-kernel 明确 `canResubmit`、重新提交所需材料/字段、重提后状态与错误码。

## 小程序安全材料 provider readiness guard / 文案边界

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-safe-material-provider-readiness-20260705`，完成：

1. 补强小程序认证安全材料访问 provider readiness guard，不接真实 provider，不接真实下载/预览链接。
2. 复查认证页、我的页入口、投递前置资料准备区错误/空态文案禁词边界。
3. 保持 `current-snapshot.md` 5 条以内，并重建微信预览产物。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传/下载/预览，不提交空材料，不伪造上传成功、提交成功、重新提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 锁住 upload adapter seam 只能把 raw material DTO 映射成文件名、文件大小、上传时间摘要。
   - 明确认证页、`SafeMaterialPreview`、`CertificationMaterialStatePanel`、投递前置资料准备区、我的页认证入口不得使用 `fileUrl/objectKey/storageRef/signedUrl/bucket/bucketName/secret/internalPath/internalFilePath`。
   - 继续不接真实 provider，不生成下载/预览链接。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止安全材料 provider readiness 摘要映射 guard 被移除。
3. Source guard 复查
   - `verify-miniapp-accessibility-empty-state-source.ts` 已覆盖用户可见文案禁词：`权限码/RBAC/session/adapter/objectKey/storageRef/signedUrl/后台/审核人/内部字段/mock/fallback`。
   - 当前认证页、我的页入口、投递前置资料准备区没有命中需修改的真实用户文案。
4. `docs/tasks/mp/current-snapshot.md`
   - 保持 5 条以内，记录本轮 provider readiness guard 和剩余债务。
5. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 本轮只改 source guard/docs，无运行时页面变化，不需要额外服务重启。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 14:17:07 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约。

## 小程序 upload seam / 重新提交 readiness guard

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-upload-resubmit-readiness-20260705`，完成：

1. 梳理并补齐小程序残疾证材料上传 adapter seam 命名与 source guard，不接真实上传。
2. 盘点认证重新提交 UI readiness，只做 guard 和文档缺口，不新增重提状态或成功口径。
3. 保持 `current-snapshot.md` 5 条以内，并重建微信预览产物。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传，不提交空材料，不伪造上传成功、提交成功、重新提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 明确 upload seam 出口：`isDisabilityCertificationMaterialUploadEnabled`、`createPendingDisabilityCertificationMaterialViews`、`createSafeDisabilityCertificationMaterialViews`、`hasSubmittableDisabilityCertificationMaterials` 必须留在 upload adapter seam。
   - 禁止页面/组件直接 import upload adapter seam；页面仍只消费 certification adapter view model。
   - 锁住认证页不得拥有 resubmit UI state，不得出现“重新提交成功/再次提交成功/已重新提交”等假成功文案。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止 upload seam 和 resubmit readiness guard 被移除。
3. `docs/tasks/mp/current-snapshot.md`
   - 保持 5 条以内，记录本轮当前事实、重提候选落点和剩余债务。
4. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 重新提交候选落点：认证进度 rejected 面板和底部提交区；需 API/shared-kernel 明确是否允许重提、所需材料/字段、重提后状态与错误码后再接。
   - 本轮只改 source guard/docs，无运行时页面变化，不需要额外服务重启。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 14:11:03 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约：需 API/shared-kernel 明确是否允许重提、所需材料/字段、重提后状态与错误码。

## 小程序认证 API readiness guard / 重提契约 TODO

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-certification-api-readiness-guard-20260705`，完成：

1. 盘点小程序端认证 API readiness guard 和 adapter/upload seam，不接真实上传。
2. 锁住认证页、材料视图、投递前置资料准备区不得直接使用 `objectKey/storageRef/signedUrl/bucket` 等内部存储字段。
3. 将认证重新提交契约缺口写入短快照和 handoff 顶部。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传，不提交空材料，不伪造上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增加 `certificationReadinessDisplaySources`，覆盖认证页、`SafeMaterialPreview`、`CertificationMaterialStatePanel`、投递前置资料准备区、我的页认证入口和投递前置 fixture。
   - 明确禁止上述 display surfaces 使用 `objectKey/storageRef/signedUrl/bucket/bucketName/secret/internalPath/internalFilePath`。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止认证与投递前置内部存储字段边界退化。
3. `docs/tasks/mp/current-snapshot.md`
   - 短快照写清本轮 API readiness guard。
   - 重新提交缺口收敛为：待 API/shared-kernel 明确是否允许重新提交、重新提交所需材料/字段、重提后状态与错误码。
4. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 本轮只改 source guard/docs，无运行时页面变化，不需要额外服务重启。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 14:04:36 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约：需 API/shared-kernel 明确是否允许重新提交、重新提交所需材料/字段、重提后状态与错误码。

## 小程序认证债务快照 / guard 去误伤复查

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-certification-debt-snapshot-20260705`，完成：

1. 压缩 `docs/tasks/mp/current-snapshot.md` 与 handoff 顶部当前事实，不搬历史。
2. 复查认证/投递前置用户可见文案禁词 guard，确认不会误伤脚本说明、变量名、测试文案。
3. 重建 `apps/mp/dist/build/mp-weixin`，记录生成时间并保持 handoff/current-snapshot 一致。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传，不提交空材料，不伪造上传成功、提交成功或认证成功。

### 2. 实际改动

1. `docs/tasks/mp/current-snapshot.md`
   - 当前事实压缩为：认证、我的入口、投递前置资料准备区验收 guard 已覆盖；本轮只复查 guard 误伤边界并压缩交接快照。
   - 剩余债务收敛为三项：真实材料上传、安全材料访问 provider、认证重新提交契约。
2. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实。
   - 本轮摘要记录 guard 复查结论和验证待回填。
3. Source guard 复查
   - `verify-miniapp-accessibility-empty-state-source.ts` 当前只扫描 Vue 模板文本节点和 TS/Vue 脚本中的中文用户文案字符串。
   - 已避开脚本说明、import 路径、模板事件表达式和内部状态名；继续保留 `权限码/RBAC/session/adapter/objectKey/storageRef/signedUrl/后台/审核人/内部字段/mock/fallback` 的用户可见文案拦截。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 13:50:29 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传。
2. P2：安全材料访问 provider。
3. P2：认证重新提交契约。

## 小程序认证验收快照 / 文案禁词 final smoke

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-certification-final-smoke-copy-20260705`，完成：

1. 复查认证页、我的页认证入口、投递前置资料准备区的 source guard 覆盖。
2. 二次清扫用户可见文案禁词，避免 `权限码/RBAC/session/adapter/objectKey/storageRef/signedUrl/后台/审核人/内部字段/mock/fallback` 等不可见词回流。
3. 保持 `current-snapshot.md` 极短，并在本 handoff 顶部记录本轮验证和微信预览目录时间。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改运行时代码和 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传，不提交空材料，不伪造上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增加用户可见文本扫描：Vue 模板文本节点 + TS/Vue 脚本中的中文用户文案字符串。
   - 禁止用户可见文案出现 `权限码/RBAC/session/adapter/objectKey/storageRef/signedUrl/后台/审核人/内部字段/端内 mock/mock 状态/fallback`。
   - 扫描范围避开脚本说明、import 路径、模板事件表达式和内部状态名，减少误伤。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止上述用户可见禁词 guard 被移除。
3. `docs/tasks/mp/current-snapshot.md`
   - 收敛为本轮当前事实、验证待回填、预览目录待回填和剩余风险。
4. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实，历史段落不搬动。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 13:43:48 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传、安全材料访问 provider、认证重新提交仍待 API/shared-kernel 契约；小程序后续只应在 adapter/upload seam 接入。

## 小程序 snapshot 风险清零 / 上传 seam TODO guard

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `test/mp-upload-seam-snapshot-risk-20260705`，完成：

1. 复查并同步 `docs/tasks/mp/current-snapshot.md` 与 handoff 顶部当前事实。
2. 在现有 source guard 中记录真实材料上传只能从 adapter/upload seam 接入。

边界：

1. 只改 `apps/mp/scripts` 和 `docs/tasks/mp/*`。
2. 不改运行时代码，不改 UI 行为，不改 API/shared-kernel/企业端/平台端。
3. 不接真实上传，不提交空材料，不伪造上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增加 upload seam TODO guard：真实材料上传 readiness 和安全材料展示必须由 `disability-certification-upload-adapter` seam 承接。
   - 明确禁止认证页面/入口 surfaces 直接 `uni.uploadFile` 或拼 `/api/v1/miniapp/disability-certification/(materials|uploads|files)` 等上传 API。
   - 明确禁止 `mp-adapter` 承接残疾证材料上传 wiring。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 增加 coverage 索引，防止真实上传接入口从 upload adapter seam 之外回流。
3. `docs/tasks/mp/current-snapshot.md`
   - 压缩为当前分支、当前事实、验证待回填、预览目录、剩余风险/下一步。
4. `docs/tasks/mp/task-handoff.md`
   - 顶部短快照同步为本轮当前事实，历史段落不搬动。

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：全部通过；`build` / `build:mp-weixin` 仍输出既有 Sass legacy JS API warning，非本轮阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 13:32:19 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
无。
```

非阻断后续：

1. P2：真实材料上传、安全材料访问 provider、认证重新提交仍待 API/shared-kernel 契约；小程序后续只应在 adapter/upload seam 接入。

## 小程序认证无障碍 / 投递前置资料准备区 final guard

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-certification-accessibility-precheck-guard-20260705`，完成：

1. 残疾证认证页无障碍/大字模式 final guard。
2. 投递前置页资料准备区体验收口。

边界：

1. 只改 `apps/mp` 和 `docs/tasks/mp/*`。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不改业务状态，不接真实上传，不提交空材料，不伪造上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/components/StatusBadge.vue`
   - 增加 `max-width: 100%`、`white-space: normal` 和长词换行，避免大字模式下状态 badge 挤压。
2. `apps/mp/src/components/certification/CertificationProgressPanel.vue`
   - 状态标题/说明支持长文案换行。
   - 状态操作按钮从固定高度改为最小高度，允许多行文案；大字模式最小触控高度提升到 `80rpx`。
3. `apps/mp/src/components/certification/CertificationCapabilityGaps.vue`
   - 后续能力 chip 和隐私提示支持长文本换行。
4. `apps/mp/src/pages/applications/check.vue`
   - 补轻量“资料准备”区，展示既有 `applicationCheckItems`。
   - 残疾人认证项继续来自 fixture 的 `{ type: 'disabilityCertification' }`，点击统一调用 `runMockNavigation(item.mockAction)`，不在页面散写认证页路径。
   - 补资料项按钮样式和大字模式高度，避免入口操作挤压。
5. Source guard
   - `verify-miniapp-bottom-action-bar-source.ts`：锁认证页大字模式底部安全空间、材料状态长文案换行、状态 badge 换行、进度按钮大字触控高度。
   - `verify-miniapp-disability-cert-entry-source.ts`：锁投递前置资料准备区和认证入口继续走 navigation facade。
   - `verify-miniapp-accessibility-empty-state-source.ts`：锁投递前置资料准备区按钮高度、文案换行和大字模式高度。
   - `verify-miniapp-coverage-source.ts`：补 coverage 说明，防止上述 guard 覆盖退化。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮改了认证组件样式、投递前置页运行时代码、source guard 和文档，并已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 13:19:22 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实材料上传、safe material provider、材料预览/下载安全访问和认证重新提交仍待 API/shared-kernel 契约；小程序后续只应在 adapter/upload seam 接入。
2. P2：后续若投递前置改为真实接口返回资料准备项，页面仍应消费 adapter view model，不散写认证页路径。

## 小程序底部操作稳定 / 工程词清扫 / 认证入口 smoke 收口

更新日期：2026-07-05

### 1. 本轮目标

在当前小程序验收收口分支继续完成 3 个连续小任务：

1. 残疾证认证页底部操作区稳定性复查。
2. 小程序用户可见文案工程词清扫复查。
3. 残疾证认证入口与跳转链路 smoke 复查。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不新增状态机，不改变认证/投递/面试状态语义，不接真实上传，不提交空材料，不伪造成功。

### 2. 实际改动

1. `apps/mp/src/pages/certification/disability.vue`
   - 认证页底部操作从页面内 inline button 迁到统一 `BottomActionBar`。
   - 页面滚动区底部 padding 调整为普通模式 `calc(160rpx + env(safe-area-inset-bottom))`、大字模式 `calc(176rpx + env(safe-area-inset-bottom))`，避免固定按钮遮挡材料区/后续能力区。
   - 材料说明从“上传能力待接入”改为“上传功能准备中”，继续不上传、不提交空材料。
2. `apps/mp/scripts/verify-miniapp-bottom-action-bar-source.ts`
   - 将认证页纳入 BottomActionBar guard，锁住固定按钮统一组件、底部占位和禁止页面本地底部按钮回流。
3. 工程词清扫：
   - 职位列表/筛选：`apps/mp/src/pages/jobs/index.vue`、`apps/mp/src/pages/jobs/job-view.ts`。
   - 记录/消息：`apps/mp/src/pages/records/index.vue`、`apps/mp/src/pages/messages/index.vue`、`apps/mp/src/adapters/message-adapter.ts`、`apps/mp/src/adapters/application-adapter.ts`。
   - 投递详情/简历快照：`apps/mp/src/pages/applications/detail.vue`、`apps/mp/src/components/applications/ApplicationResumeSnapshot.vue`。
   - 简历编辑：`apps/mp/src/pages/resume/edit-view.ts`。
   - 认证：`apps/mp/src/adapters/miniapp-disability-certification-api.ts`、`apps/mp/src/adapters/disability-certification-adapter.ts`、`apps/mp/src/adapters/disability-certification-upload-adapter.ts`、`apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`、`apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`。
   - 我的/投递前置/消息 fixture：`apps/mp/src/adapters/fixtures/profile.fixture.ts`、`apps/mp/src/adapters/fixtures/job-flow.fixture.ts`、`apps/mp/src/adapters/fixtures/messages.fixture.ts`。
4. 入口与跳转 smoke：
   - 我的页仍通过 `ProfileCertificationEntry` + `runMockNavigation(profile.disabilityCertificationEntry.target)` 进入认证页。
   - 投递前置认证项仍使用 `{ type: 'disabilityCertification' }`，由 navigation facade 统一跳转。
   - 页面仍不直连认证 API、不 import mapper/API client、不调用上传。
5. Guard 同步：
   - `verify-miniapp-accessibility-empty-state-source.ts` 增强用户文案 guard。
   - `verify-miniapp-disability-cert-entry-source.ts` 同步认证入口、上传提示和提交不可用文案。
   - `verify-miniapp-job-api-mapper.ts` 同步职位详情兜底文案。
   - `verify-miniapp-resume-edit-ux-source.ts` 同步简历编辑准备中文案。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮改运行时代码和样式，已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 12:40:55 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实材料上传、safe material provider 和认证重新提交仍待 API/shared-kernel 契约；当前小程序只展示准备清单和安全摘要。
2. P2：职位筛选、搜索、城市、消息全部已读、简历快照等仍是“功能准备中”提示，后续接真实能力时继续走 adapter/facade。

## 小程序验收 UX 与职位/认证入口联动收口

更新日期：2026-07-05

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-acceptance-ux-linkage-polish-20260705`，连续完成两个小程序小任务：

1. 残疾证认证页验收复查与视觉收口。
2. 职位列表/详情与我的页残疾人认证入口联动体验复查。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不新增状态机，不接真实上传，不提交空材料，不伪造上传成功/提交成功/认证成功。

### 2. 实际改动

1. `apps/mp/src/pages/certification/disability.vue`
   - 加强底部 inline 操作按钮的 `min-height`、垂直居中和大字模式高度，避免视觉重心偏移。
   - loading/toast 文案改为“正在同步最新认证状态和材料摘要”“认证状态以平台同步为准”，减少工程感。
2. `apps/mp/src/components/certification/SafeMaterialPreview.vue`
   - 材料名称、说明和 hint 增加长文本换行；材料行允许 wrap，降低窄屏/大字模式挤压风险。
3. `apps/mp/src/components/certification/CertificationMaterialStatePanel.vue`
   - 状态区限制宽度、支持长文案换行；材料操作按钮改为 flex 居中并提高触控高度。
4. `apps/mp/src/components/certification/CertificationStatusHero.vue`
   - 顶部状态区 badge 可换行，状态说明支持长文本换行，避免状态来源挤压标题。
5. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 状态二级动作 toast 统一为“平台同步”口径，仍由 adapter 提供文案策略。
6. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`、`apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 认证状态来源和进度说明从“平台返回/本地占位”收敛为用户更容易理解的“平台同步/待同步”。
7. `apps/mp/src/adapters/fixtures/profile.fixture.ts`、`apps/mp/src/adapters/fixtures/job-flow.fixture.ts`、`apps/mp/src/adapters/fixtures/messages.fixture.ts`
   - “材料与审核状态待平台接口支持”改为“材料与审核状态待平台能力支持”。
8. `apps/mp/src/components/jobs/JobHomeFilters.vue`
   - 新增期望、搜索、城市切换、筛选的 toast 从“页面待接入”改为“功能准备中”，职位列表/详情跳转逻辑未改。
9. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 同步认证页文案和材料边界 guard。
10. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
    - 增强工程词 guard，锁住职位筛选 toast 不回退到“页待接入/API/接口”等用户可见工程口径。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮改运行时代码和样式，已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-05 12:31:51 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实材料上传、safe material provider 和认证重新提交仍待 API/shared-kernel 契约继续推进；小程序页面仍保持不上传、不提交空材料。
2. P2：职位筛选、搜索、城市切换仍是准备中文案，后续接真实页面/能力时继续通过 adapter/facade，不在组件中拼接口。

## 小程序职位列表 API 链路核查 / 前端二次过滤收口

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-job-list-api-linkage-20260703`，核查“职位列表页面数据是否跟 API 走”，并在前端侧收口 API 返回数据被本地二次过滤的风险。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不新增状态机，不自造职位状态；职位可展示规则继续以 mapper 消费 API/shared-kernel 契约为准。

### 2. 链路结论

1. `apps/mp/src/pages/jobs/index.vue`
   - 页面不直接 `uni.request`，加载入口是 `loadJobHomeData()`。
2. `apps/mp/src/adapters/job-adapter.ts`
   - `loadJobHomeData()` 在 `MP_JOB_DATA_SOURCE` 默认 `api` 时调用 `fetchMiniappJobs()`。
   - 本轮前存在 adapter 二次过滤：只保留 `publicationState === 'published'`。
3. `apps/mp/src/adapters/miniapp-job-api.ts`
   - `fetchMiniappJobs()` 通过 `mpRequest()` 请求 `/api/v1/miniapp/jobs`。
4. `apps/mp/src/adapters/miniapp-job-mapper.ts`
   - `mapMiniappJobListResponse()` 已按 mapper 规则过滤可展示职位：`published`、`已发布`、缺省状态保留，`draft` 等非发布状态过滤。
5. 本地 API 实测：

```bash
curl --connect-timeout 5 -sS http://127.0.0.1:3001/api/v1/miniapp/jobs
```

返回：

```json
{"success":true,"data":{"items":[],"pagination":{"page":1,"pageSize":20,"totalItems":0,"totalPages":0}}}
```

结论：当前页面空列表主要来自 API 返回空数组；但前端 adapter 旧二次过滤会在 API 返回 `status: "已发布"` 或缺省状态时误过滤 mapper 已接受的数据，本轮已修正。

补充验收截图问题：

1. 微信开发者工具截图中的“职位加载失败”来自 `mpRequest()` 的 `errorTitle`，不是空列表文案。
2. 根因是 `apps/mp/dist/build/mp-weixin/adapters/mp-config.js` 里 `MP_API_BASE_URL=""`，小程序预览态请求 `/api/v1/miniapp/jobs` 相对路径会失败。
3. 本轮已把 `apps/mp/src/adapters/mp-config.ts` 的默认 API base 改为 `http://127.0.0.1:3001`，仍允许 `VITE_MP_API_BASE_URL` 覆盖。
4. 重建后产物确认：`apps/mp/dist/build/mp-weixin/adapters/mp-config.js` 包含 `MP_API_BASE_URL="http://127.0.0.1:3001"`。

### 3. 实际改动

1. `apps/mp/src/adapters/job-adapter.ts`
   - 删除 `filterPublishedJobs()` 和 adapter 层 `publicationState === 'published'` 二次过滤。
   - `createJobHomeData()` 直接使用 mapper/API client 返回的 `jobItems`，把可展示规则集中在 `miniapp-job-mapper.ts`。
2. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 增强 source guard：禁止 job adapter 回退到 `filterPublishedJobs` / `publicationState === 'published'` 页面本地规则。
   - 要求 job adapter 信任 mapper 输出的 `items: jobItems`。
3. `apps/mp/scripts/verify-miniapp-job-api-mapper.ts`
   - 增加 mapper 验证样例：`published`、`已发布`、缺省状态应进入列表；`draft` 仍过滤。
4. `apps/mp/src/adapters/mp-config.ts`
   - 小程序预览默认 API base 从空字符串改为 `http://127.0.0.1:3001`，避免微信开发者工具中相对 `/api/v1/...` 请求失败。
5. `apps/mp/scripts/verify-miniapp-job-api-source.ts`
   - 增加 guard，锁住 `VITE_MP_API_BASE_URL ?? 'http://127.0.0.1:3001'`，防止预览产物再次编译出空 base。

### 4. 验证结果

已执行并通过：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build:mp-weixin
curl --connect-timeout 5 -sS http://127.0.0.1:3001/api/v1/miniapp/jobs
rg -n "MP_API_BASE_URL|127\.0\.0\.1:3001|/api/v1/miniapp/jobs" apps/mp/dist/build/mp-weixin/adapters
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮影响小程序职位列表运行时代码和预览 API base，已重建微信预览目录；未启动额外 dev server。
3. 本地 API 当前 HTTP 200 但 `items: []`，所以修复后不应再弹“职位加载失败”，但仍会显示“暂无匹配职位”，直到 API 返回非空职位。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 18:20:59 CST
```

### 5. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. API 侧仍需返回非空 `items` 才能在职位列表看到真实数据；前端当前不会再额外误杀 mapper 已接受的展示职位，也不会在本地预览态因空 API base 请求失败。
2. 如 API/shared-kernel 后续明确职位可展示状态枚举，需要同步 `miniapp-job-mapper.ts` 的 `isPublished()`，不要在页面或 adapter 新增状态机。

## MP-DISABILITY-MATERIAL-MAPPER-GUARD-02 / MP-HANDOFF-SNAPSHOT-COMPACT-02 / MP-DISABILITY-PREVIEW-VERIFY-02

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-disability-material-safety-closeout-20260703`，只做小程序残疾证展示安全与 handoff 恢复入口瘦身。不新增业务功能，不接真实上传，不改变状态机。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. adapter 可以消费 API DTO 做安全摘要映射；UI 不得渲染 `fileUrl/objectKey/bucket/signedUrl/secret/internalPath/storageRef`。
4. 不提交空材料，不伪造上传成功/提交成功/认证成功。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强残疾证材料展示安全 guard：残疾证页、`SafeMaterialPreview`、`CertificationMaterialStatePanel` 不得渲染 `fileUrl`、`objectKey`、`bucket`、`signedUrl`、`secret`、`internalPath`、`storageRef` 等原始存储字段。
   - 继续允许 adapter/upload seam 消费 `fileUrl` 判断材料是否具备安全摘要条件，但页面只能消费 `label/description/stateText/availabilityText/futureText/actionText` 等安全 view model。
2. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - coverage 索引补充 `fileUrl`、`bucket`、`storageRef`，防止后续 guard 覆盖退化。
3. `docs/tasks/mp/task-handoff.md`
   - 顶部当前事实从表格压缩为短快照；历史交接不删除，继续保留追溯。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮只改 source guard 和 handoff，已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 17:17:48 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实材料上传和 material safe provider 接入时，继续保持 URL/对象存储字段只在 adapter/client 层使用，页面只接安全摘要。
2. P2：真实简历保存仍待后续任务，接入时必须走 adapter/mapper，不在页面拼 `/api/v1` 或 DTO。

## MP-FINAL-CODE-HEALTH-REVIEW-01 / MP-FINAL-GUARD-COVERAGE-01 / MP-FINAL-CODE-HEALTH-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-final-code-health-closeout-20260703`，做小程序最终代码健康尾活。全局复查页面/adapter/component 的 API 边界、状态机边界、用户可见工程词、底部按钮安全区和已完成组件化边界；只做低风险小修，不新增业务功能。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不新增/修改状态机、学历枚举或 DTO。
4. 不发真实上传请求，不提交空材料，不展示上传/提交/认证假成功。

### 2. 实际改动

1. `apps/mp/src/pages/messages/index.vue`
   - 将分类切换 toast 从“端内 mock”改为“分类筛选已切换”，避免用户可见工程词。
2. `apps/mp/src/adapters/fixtures/profile.fixture.ts`
   - 将大字模式 toast 从“仅展示 mock 状态”改为“当前为页面预览状态”，保留当前不可持久化语义，但不暴露 mock 口径。
3. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增强用户可见工程词 guard，禁止 `端内 mock` / `mock 状态` 回流。
4. `apps/mp/scripts/verify-miniapp-interview-read-api-source.ts`
   - 消息页 loading/boundary guard 改为检查中文加载文案，并禁止 `真实消息 API 尚未接入` / `端内 mock` / `mock 状态`。
5. `apps/mp/scripts/verify-miniapp-coverage-source.ts`
   - 新增 guard 覆盖索引脚本，确保现有 `verify-miniapp-*.ts` 至少覆盖：
     - 简历编辑 UX 和 page-local helper。
     - 残疾证认证入口、材料安全字段、上传未接入边界。
     - 投递记录/面试状态边界。
     - 面试消息边界。
     - BottomActionBar 安全区。
     - RuntimeState 中文空态/错误态。
     - 页面请求边界。
     - 工程词/mock 词回流。

巡查结论：

1. P0/P1：暂无。
2. P2：`resume/index.vue`、`jobs/detail.vue`、`messages/index.vue` 等仍在 200-360 行区间，但已经被相关 helper/component/guard 覆盖；本轮不做大视觉重构。
3. P2：adapter 内仍有 `fallback/fixture` 等内部变量命名，这是代码层语义，不是用户可见文案；现有 guard 已针对 runtime copy 禁止暴露工程词。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮改动影响小程序运行时代码和 source guard，已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 16:39:37 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实简历保存能力接入前，简历编辑页继续只显示 pending toast；接入时必须走 `resume-adapter` / `miniapp-resume-api` / mapper，不在页面拼 `/api/v1` 或 DTO。
2. P2：真实残疾证材料上传/API safe material provider 接入前，认证页继续保持“待上传/暂不可提交”，不能提交空材料或展示假成功。
3. P2：如后续继续代码健康收口，可单独拆 `ResumeEditRowList`、`MessageListSection` 或 `JobDetailSections`，每刀保持 source guard + visual smoke。

## MP-RESUME-EDIT-CONTAINER-SLIM-01 / MP-RESUME-EDIT-BOTTOM-ACTION-GUARD-01 / MP-RESUME-EDIT-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-resume-edit-container-closeout-20260703`，对小程序在线简历编辑页做代码优化尾活。目标是保持 UI 行为不变的前提下，收口页面内字段分组配置、标题规则和 pending 文案，继续锁住底部按钮安全区、页面不直连 API 和用户可见工程词边界。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不新增/修改状态机、学历枚举或 DTO，不改接口契约。
4. 不做视觉大改，不发真实上传请求，不提交空材料，不展示假成功。

### 2. 实际改动

1. `apps/mp/src/pages/resume/edit-view.ts`
   - 新增 page-local view helper，集中承载：
     - `ResumeEditSection` / `ResumeEditAction` 类型。
     - 路由参数归一：`normalizeResumeEditSection()` / `normalizeResumeEditAction()`。
     - 页面标题：`getResumeEditPageTitle()`。
     - 基本信息、工作经历、教育经历、技能字段行配置。
     - pending toast 文案：`getResumeEditPendingToast()` / `getResumeEditSavePendingToast()`。
   - 字段顺序和文案保持原页面行为，不改学历/字段枚举，不接真实保存能力。
2. `apps/mp/src/pages/resume/edit.vue`
   - 删除页面内 `titleMap`、`workRows`、`educationRows`、`skillsRows` 和 pending toast 字符串拼接。
   - 页面改为消费 `edit-view.ts`，保留加载简历、设置导航标题、渲染 section、调用 `BottomActionBar` 和展示 toast。
   - 页面行数从约 301 行降到 210 行；新增 helper 111 行。
3. `apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`
   - 增强 guard：要求编辑页通过 `./edit-view` 消费 section 标题、字段配置和 pending 文案。
   - 禁止编辑页回退到内联 titleMap/字段配置/pending 保存文案。
   - 锁住不直连 `/api/v1`、不调用 `uni.uploadFile`、不出现 API/DTO/mock/fallback 等用户可见工程词、不出现上传/提交假成功。
4. `apps/mp/scripts/verify-miniapp-resume-mvp-freeze-source.ts`
   - 同步 freeze guard，纳入 `edit-view.ts` 检查，继续锁住简历编辑 MVP section/字段集合和底部按钮安全区。

复查结论：

1. P1：暂无。
2. P2：简历编辑页目前仍是 pending toast 交互，真实保存能力后续应在 resume adapter/save mapper 接入，而不是在页面拼 DTO 或直连 API。
3. P2：如后续继续组件化，可把 row list 渲染抽成 `ResumeEditRowList`，本轮先不扩大视觉和组件 diff。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮改动影响小程序运行时代码，已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 16:30:42 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实简历保存能力接入时，继续走 `resume-adapter` / `miniapp-resume-api` / mapper，不在页面拼 `/api/v1` 或 DTO。
2. P2：后续可抽 `ResumeEditRowList` 复用基础信息和工作/教育/技能行渲染，但需单独小分支验证视觉不变。

## MP-CERTIFICATION-PAGE-SPLIT-CLOSEOUT-01 / MP-CERTIFICATION-SOURCE-GUARD-CLOSEOUT-01 / MP-CERTIFICATION-CLOSEOUT-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-certification-page-split-closeout-20260703`，对小程序残疾证认证页做代码优化尾活。重点复查页面是否混入 adapter、mapper、材料状态 policy、fixture/fallback 文案；只做低风险 helper 收口，不改变 UI 行为，不接真实上传。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖/lockfile。
3. 不改页面 UI 行为，不新增认证状态机。
4. 不发真实上传请求，不调用 `uni.uploadFile`，不提交空材料，不伪造上传/提交/认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 新增 `getDisabilityCertificationStateActionFeedback()`，集中承载认证进度卡片主/次按钮的刷新或 toast 反馈 policy。
   - 保持原行为不变：`pending_review` 和 `approved` 的主按钮刷新状态；其它主按钮提示材料上传未接入或重新提交待上传能力；次按钮展示资料清单、材料摘要或驳回说明提示。
   - 页面仍通过 adapter/facade 消费 read/submit seam，不直连 API，不提交空材料。
2. `apps/mp/src/pages/certification/disability.vue`
   - 移除页面内 `titleMap` 和状态判断文案，改为调用 adapter helper 后执行 refresh/toast。
   - 页面继续只组合 `CertificationStatusHero`、`CertificationProgressPanel`、`RuntimeState`、`SafeMaterialPreview`、`CertificationCapabilityGaps` 和 adapter view model。
3. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：要求状态操作反馈 policy 位于 certification adapter facade。
   - 禁止认证页重新散写 `titleMap`、状态 toast 文案或 `pending_review/approved` 这类本地状态动作判断。
   - 继续锁住页面不直连 `/api/v1`、不调用 `uni.uploadFile`、不检查/展示 objectKey/signedUrl/secret/internalPath、不提交空材料、不出现上传/提交/认证假成功文案。

复查结论：

1. 认证页目前没有 P1 复杂度阻断；页面职责已基本收口为加载、事件转发和组件组合。
2. 材料状态和可提交判断仍在 `disability-certification-upload-adapter.ts`，安全材料摘要仍通过 `SafeMaterialPreview` / `CertificationMaterialStatePanel` 渲染。
3. API endpoint 只保留在 `miniapp-disability-certification-api.ts`，页面和展示组件未出现 `/api/v1` 或上传调用。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。
2. 本轮改动影响小程序运行时代码，已重建微信预览目录；未启动额外 dev server。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 16:16:56 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：真实残疾证材料上传仍等待 API safe material provider / upload 契约；接入前继续保持“待上传/暂不可提交”，不能提交空材料或展示假成功。
2. P2：认证页后续若继续拆分，可把 `handleSubmit` 的 toast 包装也收成通用 action feedback helper，但当前页面已较薄，本轮不扩大重构。

## MP-SHARED-KERNEL-IMPORT-ALIAS-01 / MP-CERTIFICATION-CONTRACT-GUARD-ALIAS-01 / MP-CERTIFICATION-ALIAS-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-shared-kernel-contract-import-alias-20260703`，收口小程序残疾证认证 mapper 对 shared-kernel 契约的导入方式。上一刀已删除 mapper 内本地 DTO 重声明，本轮进一步避免 `../../../../packages/shared-kernel/src/...` 深层相对源码路径继续漂移，改为稳定包入口消费。

边界：

1. 只改 `apps/mp`、`pnpm-lock.yaml` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma，不改 shared-kernel 契约内容或状态机。
3. 不改页面 UI 行为，不新增认证状态机。
4. 不发真实上传请求，不调用 `uni.uploadFile`，不提交空材料，不伪造上传/提交/认证成功。

### 2. 实际改动

1. `apps/mp/package.json`
   - 为 `@nuanyi/mp` 增加最小 workspace 依赖：`"@nuanyi/shared-kernel": "workspace:*"`。
   - 这是为了让 mapper 可通过稳定包入口消费 shared-kernel 契约，避免继续依赖深层相对源码路径。
2. `apps/mp/tsconfig.json`
   - 增加 `@nuanyi/shared-kernel` path alias，指向 `../../packages/shared-kernel/src/index.ts`，匹配当前 monorepo 本地源码开发方式。
3. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 将 `../../../../packages/shared-kernel/src/status` 和 `../../../../packages/shared-kernel/src/contracts` 替换为 `@nuanyi/shared-kernel`。
   - 保留小程序 view model mapper、安全材料 view model、状态展示逻辑和现有 re-export 兼容面，不改页面行为。
4. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - guard 要求 mapper 只从 `@nuanyi/shared-kernel` 消费残疾证认证 DTO 和 `AuditStatus`。
   - guard 禁止 mapper 回退到 `../../../../packages/shared-kernel/src/` 深层相对源码导入。
   - 保留本地 DTO 重声明、假成功文案、页面直连 API、敏感材料字段等既有边界检查。
5. `pnpm-lock.yaml`
   - 同步 `apps/mp` importer 的 `@nuanyi/shared-kernel` workspace 依赖。

`docs/tasks/mp/current-snapshot.md`：

```text
当前仓库不存在该文件；本轮无法同步 snapshot，已在 handoff 记录。任务状态和风险以本文件当前段落为准。
```

### 3. 验证结果

已执行并通过：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/shared-kernel build
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

说明：

1. `pnpm install --lockfile-only` 和 `pnpm install --config.confirmModulesPurge=false` 已执行，用于同步 lockfile 与本地 pnpm workspace 链接。
2. `pnpm --filter @nuanyi/mp build` / `build:mp-weixin` 仍有 Sass legacy API warning，为既有非阻断告警。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 16:06:09 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：`@nuanyi/mp` 已声明 `@nuanyi/shared-kernel` workspace 依赖，后续若 monorepo package export 继续收敛，可再复查是否仍需要 `tsconfig` path alias 指向源码入口。
2. P2：真实残疾证材料上传仍等待 API safe material provider / upload 契约；小程序页面继续通过 upload adapter seam 展示待上传和暂不可提交，不伪造成功。

## MP-DISABILITY-CERTIFICATION-MAPPER-CONTRACT-SOURCE-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-disability-certification-mapper-contract-source-20260703`，收口小程序残疾证认证 mapper 契约源。删除 `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts` 内重复声明的 shared-kernel 小程序残疾证认证 DTO，避免 API/shared-kernel 契约变更后小程序 mapper 漂移。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖或 lockfile。
3. 不改页面 UI 行为，不新增认证状态机。
4. 不发真实上传请求，不调用 `uni.uploadFile`，不提交空材料，不伪造上传/提交/认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 删除本地重复定义的：
     - `MiniappDisabilityCertificationStatus`
     - `MiniappDisabilityCertificationStatusMetaDto`
     - `MiniappDisabilityCertificationMaterialDto`
     - `MiniappDisabilityCertificationCurrentDto`
     - `SubmitMiniappDisabilityCertificationMaterialDto`
     - `SubmitMiniappDisabilityCertificationRequestDto`
     - `MiniappDisabilityCertificationSubmissionResultDto`
     - `DisabilityCertificationAuditStatusHistoryDto`
   - 改为从 `packages/shared-kernel/src/contracts` type import/re-export 对应 DTO；由于 `@nuanyi/mp` 当前仍未声明 `@nuanyi/shared-kernel` workspace 依赖，本轮不改 package/lockfile，采用 type-only 相对源码路径消费契约。
   - `MiniappDisabilityCertificationMaterialDto` 通过 `DisabilityCertificationMaterialDto as MiniappDisabilityCertificationMaterialDto` 兼容导出，保持 `disability-certification-upload-adapter.ts` 现有消费不变。
   - 提交后的审核状态值改用 `packages/shared-kernel/src/status` 的 `AuditStatus.PlatformPending/Approved/Rejected`，不在 mapper 内手写裸字符串状态。
   - 保留 `MiniappApiResponse<T>`、`MiniappDisabilityCertificationResponse`、`MiniappDisabilityCertificationSubmissionResponse` 三个小程序 API 包装/联合类型，作为 adapter client 响应包裹层，不是 shared-kernel DTO 重声明。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 更新 guard：要求 mapper 从 shared-kernel contracts 导入并 re-export 残疾证认证 DTO。
   - 新增 guard：禁止 mapper 本地重新声明 shared-kernel DTO 名称。
   - 更新状态 guard：要求 mapper 使用 shared-kernel `AuditStatus` 值承载 `platform_pending/approved/rejected`。

`docs/tasks/mp/current-snapshot.md`：

```text
当前仓库不存在该文件；本轮无法同步 snapshot，已在 handoff 记录。任务状态和风险以本文件当前段落为准。
```

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 15:48:07 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P2：`@nuanyi/mp` 仍未声明 `@nuanyi/shared-kernel` workspace 依赖；本轮因不改根依赖/lockfile，使用 type-only 相对源码路径。后续若允许调整依赖，可改为 `@nuanyi/shared-kernel` 包名导入。
2. P2：当前 `main` 基线未包含上一刀 final-smoke 文案清理提交，本轮不整枝合入旧分支，避免扩大 diff；如老梁已另行集成，后续由主线 merge 解决。

## MP-CERTIFICATION-SUBMIT-READINESS-01 / MP-CERTIFICATION-READINESS-GUARD-01 / MP-CERTIFICATION-READINESS-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-certification-submit-readiness-20260703`，继续小程序残疾证认证页提交区和材料区验收收口。本轮仍不接真实上传，只统一“未上传材料 / 暂不可提交 / 上传能力接入后可使用”的用户提示，防止用户误以为当前已经能上传或提交。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增认证状态机，不发真实上传请求，不改提交成功逻辑。
4. 页面不得直接请求 API、调用 `uni.uploadFile` 或拼 `/api/v1`。
5. 不提交空材料，不展示 object key、signed URL、secret、internalPath，不展示上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 将认证页底部提交按钮不可用文案从 `待上传材料` 调整为 `暂不可提交`，和材料区“当前暂不可上传”形成一致的禁用状态表达。
2. `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - API 降级视图同步使用 `暂不可提交`。
   - `createDisabilityCertificationSubmitUnavailableResult()` 的 toast 文案调整为 `未上传材料，材料上传能力接入后可提交`，明确当前阻断原因，不伪造成提交结果。
3. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强认证 guard：
     - 锁提交按钮不可用文案必须来自 fixture/API fallback 的 `暂不可提交`。
     - 锁 submit seam 返回“未上传材料，材料上传能力接入后可提交”。
     - 锁页面不得检查材料内部字段、不得传空材料、不得展示 object key/signed URL/internalPath。

已接页面/组件：

1. `pages/certification/disability.vue`：残疾证认证页。
2. `components/certification/SafeMaterialPreview.vue`
3. `components/certification/CertificationMaterialStatePanel.vue`
4. `adapters/disability-certification-adapter.ts`：提交仍先经过 `hasSubmittableDisabilityCertificationMaterials`，无可提交材料时只返回不可用结果。
5. `adapters/disability-certification-upload-adapter.ts`：继续统一材料上传待接入和安全材料摘要 seam。

文案规则：

1. 按钮不可用：`暂不可提交`。
2. 点击提交：`未上传材料，材料上传能力接入后可提交`。
3. 材料操作：`材料上传能力接入后可使用`。
4. 材料状态：`待上传` / `当前暂不可上传` / `上传能力接入后可选择材料`。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 14:40:10 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：等待 API safe URL provider / 真实上传契约后，只在 `disability-certification-upload-adapter.ts` 接入上传和安全材料预览；页面继续只消费安全 view model。
2. P1：真实上传接入时继续禁止页面直连 `uni.uploadFile`，禁止展示 object key/signed URL，禁止空材料提交和假成功文案。

## MP-CERTIFICATION-SAFE-MATERIAL-STATES-01 / MP-CERTIFICATION-MATERIAL-ACTION-GUARD-01 / MP-CERTIFICATION-MATERIAL-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-certification-safe-material-states-20260703`，继续小程序残疾证认证页安全材料状态收口，但不接真实上传。材料区需要统一“待上传 / 已同步 / 当前暂不可上传 / 后续可用”的状态说明、按钮提示和空材料说明，保持 adapter view model 来源不变。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增认证状态机，不发真实上传请求，不改提交成功逻辑。
4. 页面不得直接请求 API、调用 `uni.uploadFile` 或拼 `/api/v1`。
5. 不提交空材料，不展示 object key、signed URL、secret、internalPath，不展示上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/disability-certification-upload-adapter.ts`
   - 补齐材料状态说明文案：
     - 待上传：`当前暂不可上传`、`上传能力接入后可选择材料`。
     - 已同步：`材料摘要已同步`、`上传能力接入后可更换材料`。
   - 继续统一生成 `选择材料/更换材料`、`材料上传能力接入后可使用`，页面不自行判断上传可用性。
   - 仍不调用 `uni.uploadFile`、不拼 endpoint、不提交空材料。
2. `apps/mp/src/types/models.ts`、`apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - `requiredMaterials` 增加 `availabilityText/futureText`，fixture 保持待上传和暂不可上传口径。
3. `apps/mp/src/components/certification/CertificationMaterialStatePanel.vue`
   - 新增材料状态展示壳。
   - 只接收单个安全材料 view model，渲染状态、当前可用性、后续可用说明和操作按钮。
   - 点击只 emit adapter 下发的 `actionUnavailableText`，不打开上传、不请求接口、不展示文件内部字段。
4. `apps/mp/src/components/certification/SafeMaterialPreview.vue`
   - 材料项状态区改为组合 `CertificationMaterialStatePanel`。
   - 继续只展示 `label/description` 和安全状态组件；不渲染 `fileUrl/objectKey/signedUrl`。
5. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：读取 `CertificationMaterialStatePanel`。
   - 锁材料状态文案必须来自 upload adapter seam。
   - 锁材料状态组件只渲染安全 view model 并 emit 不可用提示，禁止上传/请求/敏感字段/假成功文案。

已接页面/组件：

1. `pages/certification/disability.vue`：残疾证认证页材料区继续经 `SafeMaterialPreview` 展示。
2. `components/certification/SafeMaterialPreview.vue`
3. `components/certification/CertificationMaterialStatePanel.vue`

未接页面/组件：

1. 暂无其它材料状态展示入口；真实上传/预览接入时继续先扩展 upload adapter seam，再传入安全材料 view model。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 14:22:23 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：等待 API material access route / OSS safe URL provider 后，在 `disability-certification-upload-adapter.ts` 接真实上传/预览结果映射；页面和组件继续只消费安全 view model。
2. P1：真实上传接入时继续禁止页面直连 `uni.uploadFile`，禁止展示 object key/signed URL，禁止空材料提交。

## MP-CERTIFICATION-PAGE-SECTIONS-01 / MP-CERTIFICATION-PAGE-GUARD-01 / MP-CERTIFICATION-SECTIONS-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-certification-page-sections-20260703`，继续残疾证认证页组件化和验收稳定性。把认证页内“顶部状态说明 / 认证进度 / 后续能力”等可读区块抽成认证专用展示组件，保持现有文案、状态、adapter 数据来源和上传待接入口径不变。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增认证状态机，不发真实上传请求，不改提交成功逻辑。
4. 页面不得直接请求 API、调用 `uni.uploadFile` 或拼 `/api/v1`。
5. 不提交空材料，不展示 object key、signed URL、secret、internalPath，不展示上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/components/certification/CertificationStatusHero.vue`
   - 新增认证顶部状态说明组件。
   - 只接收 `DisabilityCertificationPendingViewModel`，渲染标题、状态 badge、说明、用途说明和状态来源。
   - 不请求接口、不生成状态文案、不展示平台内部字段。
2. `apps/mp/src/components/certification/CertificationProgressPanel.vue`
   - 新增认证进度组件。
   - 只接收 `statePanels`，渲染四类展示容器和主/次操作按钮。
   - 操作只 emit `primary/secondary` state id，由页面继续处理刷新/toast；组件不判断状态机、不调 adapter。
3. `apps/mp/src/components/certification/CertificationCapabilityGaps.vue`
   - 新增后续能力组件。
   - 只渲染 adapter view model 的 `contractGaps` 和 `privacyHint`，保持用户可读文案。
4. `apps/mp/src/pages/certification/disability.vue`
   - 页面改为组合 `CertificationStatusHero`、`CertificationProgressPanel`、`RuntimeState`、`SafeMaterialPreview`、`CertificationCapabilityGaps`。
   - 页面仍保留 `loadDisabilityCertificationView`、`submitDisabilityCertification`、刷新和 toast 逻辑；不迁移/改变业务状态。
   - 删除页面内联 section 样式，组件各自维护展示样式和大字模式布局。
5. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：读取并检查三个认证 section 组件。
   - 锁认证页必须只组合 adapter view model + 安全材料预览 + section 组件。
   - 继续禁止页面/展示组件直连 API、调用上传、展示敏感材料字段或假成功文案。

已接页面/组件：

1. `pages/certification/disability.vue`：残疾证认证页。
2. `components/certification/CertificationStatusHero.vue`
3. `components/certification/CertificationProgressPanel.vue`
4. `components/certification/CertificationCapabilityGaps.vue`
5. `components/certification/SafeMaterialPreview.vue`：保留上一刀材料安全预览和上传占位交互。

未接页面/组件：

1. 暂无其它残疾证认证 section 入口；后续真实上传页如落地，应先补 upload adapter seam，再按同类认证组件边界接入。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 14:09:18 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：等待 API 材料安全访问/upload seam 契约后，仍从 `disability-certification-upload-adapter.ts` 接入真实上传；页面和 section 组件继续只消费安全 view model。
2. P2：若未来认证页新增材料详情或驳回详情，可继续按 `components/certification/*` 下的小组件拆分，不把 API/DTO 逻辑放回页面。

## MP-MATERIAL-UPLOAD-READINESS-UI-01 / MP-MATERIAL-UPLOAD-ADAPTER-SEAM-02 / MP-MATERIAL-UPLOAD-GUARD-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `feat/mp-material-upload-readiness-20260703`，继续残疾证认证材料上传准备，但不接真实上传。认证页材料区需要有用户可理解的“选择/更换材料”占位入口；点击后明确提示“材料上传能力接入后可使用”，不能打开真实文件选择、不能展示上传成功、不能提交空材料。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增认证状态机，不发真实上传请求，不改提交成功逻辑。
4. 页面不得直接请求 API、调用 `uni.uploadFile` 或拼 `/api/v1`。
5. 不提交空材料，不展示 object key、signed URL、secret、internalPath，不展示上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/disability-certification-upload-adapter.ts`
   - 新增 `isDisabilityCertificationMaterialUploadEnabled()`，当前固定返回 `false`，作为后续真实上传接入的单一开关。
   - 统一生成材料项操作状态：待上传材料显示 `选择材料`，已同步材料显示 `更换材料`，二者当前均走禁用/提示态。
   - 统一下发 `actionUnavailableText: '材料上传能力接入后可使用'`，页面不自行判断 `fileUrl/objectKey/signedUrl`。
   - 保持无真实请求、无上传 endpoint、无 `uni.uploadFile`。
2. `apps/mp/src/types/models.ts`、`apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - `requiredMaterials` 增加 `actionText/actionDisabled/actionUnavailableText`。
   - fixture 继续保持待上传口径，不提交空材料，不保存本地材料地址。
3. `apps/mp/src/components/certification/SafeMaterialPreview.vue`
   - 材料项右侧新增安全操作按钮，展示 `选择材料/更换材料`。
   - 按钮是可点击的提示态，带 `aria-disabled` 和弱化样式；点击只 emit adapter 下发的不可用文案，不打开文件选择。
   - 组件仍只消费安全 view model，不展示 `fileUrl/objectKey/signedUrl` 等内部字段。
4. `apps/mp/src/pages/certification/disability.vue`
   - 接入 `@material-action="handleMaterialAction"`，只用 `uni.showToast` 展示 adapter 提供的提示。
   - 页面仍只通过认证 adapter/facade 获取 view model 和提交 seam。
5. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：锁 upload seam 的 enabled 开关、不可用文案、选择/更换按钮状态。
   - 锁 SafeMaterialPreview 只 emit 安全文案，不调用上传/请求。
   - 锁认证页只绑定安全 action 事件并 toast，不直连上传。

已接页面/组件：

1. `pages/certification/disability.vue`：残疾证认证材料区。
2. `components/certification/SafeMaterialPreview.vue`：材料安全预览和上传占位提示态。

未接页面/组件：

1. 暂无其它材料上传入口；真实上传接入时应先扩展 `disability-certification-upload-adapter.ts`，再把 upload adapter 结果传入页面。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 14:00:29 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：等待 API 材料安全访问/upload seam 契约后，将 `isDisabilityCertificationMaterialUploadEnabled()` 改由真实能力开关驱动，并在 adapter 内接入选择文件和上传结果映射。
2. P1：真实上传接入时继续保持页面不接 endpoint、不展示 object key/signed URL，不允许空材料提交。

## MP-SAFE-MATERIAL-PREVIEW-01 / MP-MATERIAL-UPLOAD-PENDING-UX-01 / MP-SAFE-MATERIAL-PREVIEW-GUARD-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-safe-material-preview-20260703`，抽小程序端残疾证认证安全材料预览组件，覆盖认证 current/materials 展示。组件只展示候选人可见材料摘要，不展示 object key、signed URL、secret、内部路径、平台审核日志、操作人或审核任务 ID；真实上传未接入前继续明确提示“待上传/暂不可提交/上传能力接入后可提交”。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态机，不发真实上传请求，不改认证提交成功逻辑。
4. 页面不得直接请求 API、上传文件或拼 `/api/v1`。
5. 不提交空材料，不展示上传成功、提交成功或认证成功。

### 2. 实际改动

1. `apps/mp/src/components/certification/SafeMaterialPreview.vue`
   - 新增安全材料预览组件。
   - 仅消费 `DisabilityCertificationPendingViewModel['requiredMaterials']`，只渲染 `label/description/stateText`。
   - 当前待上传材料展示为“待上传”；若 current API 后续返回候选人可见材料，文件名、文件大小和上传时间会由 upload seam 安全折叠在 `description` 中展示。
   - 组件内不展示 `fileUrl`、链接、对象存储 key、签名 URL、内部路径、平台审核日志、操作人或审核任务 ID，也不调用 `uni.request`/`uni.uploadFile`。
2. `apps/mp/src/pages/certification/disability.vue`
   - 材料区从页面内联列表替换为 `SafeMaterialPreview`。
   - 保留“待上传材料”“上传能力待接入”“不会提交空材料”和 adapter 返回的 `view.materialHint`。
   - 页面仍只通过 adapter/facade 获取 view model，提交按钮继续走既有 submit seam；当前无真实上传能力时不会提交空材料。
3. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：锁安全材料预览组件必须消费安全 view model，并由认证页通过 `:materials="view.requiredMaterials"` 接入。
   - 禁止认证展示面、材料预览组件和上传 seam 出现直接请求/上传、真实 endpoint 拼接、内部材料字段、平台审核字段和假成功文案。
   - 继续允许 API client/mapper 的 DTO 兼容字段存在，但禁止进入候选人可见 UI。

已接页面/组件：

1. `pages/certification/disability.vue`：残疾证认证材料区。

未接页面/组件：

1. 暂无其它材料展示入口；后续如新增材料上传页或材料详情页，应复用 `SafeMaterialPreview` 或在 upload seam 上扩展安全 view model。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 13:49:48 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：下一步建议 `MP-SAFE-MATERIAL-PREVIEW-02` 或材料上传真实接入任务，在 API/上传契约明确后只扩展 upload adapter seam，不让页面直接接上传 endpoint。
2. P2：如后续出现材料详情页，可将安全材料摘要从 `description` 拆成显式 `fileName/fileSizeText/uploadedAtText` view 字段，但仍不得把 `fileUrl/objectKey/signedUrl` 传入 UI。

## MP-RECORD-STATUS-SECTION-01 / MP-RECORD-STATUS-GUARD-01 / MP-RECORD-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-record-status-section-20260703`，收口投递/面试记录里的状态展示 section，统一状态标题、说明、时间和操作提示布局。保持求职者侧只看简历匹配状态/面试状态，不展示平台线索池状态，不改投递/面试状态机。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不改投递/面试状态机。
4. 页面不得直接请求 API 或拼 `/api/v1`。
5. 不展示平台线索池主状态、客服跟进状态，不出现 `no_show/爽约/已爽约`。

### 2. 实际改动

1. `apps/mp/src/components/records/RecordStatusSection.vue`
   - 新增统一记录状态展示 section。
   - 仅接收 `title/statusText/tone/description/timeLabel/actionHint/compact` props，不做状态判断、不读 adapter、不请求接口。
   - 内部统一 `StatusBadge`、状态说明、时间和操作提示的排版；普通/大字模式都保留文字说明，不只靠颜色表达。
2. `apps/mp/src/components/records/RecordCard.vue`
   - 投递卡片的投递状态、面试摘要状态改为通过 `RecordStatusSection` 展示。
   - 面试 tab 的状态、时间和“查看投递详情和面试安排”提示改为通过同一 section 展示。
   - 保持原跳转、卡片点击、状态来源和 adapter 映射结果不变。
3. `apps/mp/src/components/applications/ApplicationInterviewSection.vue`
   - 投递详情内“面试进展”状态展示改为通过 `RecordStatusSection` 展示。
   - 将 pending/terminal/普通状态的操作提示收口到 `interviewActionHint` computed，文案不变，接受/拒绝按钮仍只在 `pending_confirmation` 展示。
   - 保留面试轮次、方式、地点/链接、联系人、备注和提交中防重复提示。
4. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 增强 guard：锁新 `RecordStatusSection` 必须渲染 badge、说明、时间、操作提示，并使用共享 tone 类型。
   - 锁 `RecordCard` 和 `ApplicationInterviewSection` 必须通过统一 section 展示投递/面试状态。
   - 继续禁止页面/展示组件直连 API、拼 actions endpoint、出现工程词、平台线索池主状态、客服跟进状态和 `no_show/爽约/已爽约`。

已接页面/组件：

1. `components/records/RecordCard.vue`：记录列表投递卡片、面试卡片。
2. `components/applications/ApplicationInterviewSection.vue`：投递详情页面试进展块。

未接页面/组件：

1. `components/applications/ApplicationSummaryCard.vue`：投递详情顶部摘要仍是职位/薪资/投递状态组合，不在本刀迁移，避免改变详情页首屏结构。
2. `components/applications/ApplicationTimeline.vue`：时间线是历史节点列表，不是当前状态 section；后续如要统一状态节点样式可另起小刀。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 13:39:47 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：下一步建议 `MP-SAFE-MATERIAL-PREVIEW-01`，在真实上传契约明确后补材料预览组件，只展示文件名、类型、大小、上传时间，不展示内部存储字段。
2. P2：`ApplicationTimeline` 可后续抽状态时间线节点组件，但需保持历史节点文案和来源不变。

## MP-UPLOAD-ADAPTER-SEAM-01 / MP-SAFE-MATERIAL-VIEW-GUARD-01 / MP-UPLOAD-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `feat/mp-upload-adapter-seam-20260703`，为残疾证认证材料上传建立小程序端 adapter seam/type guard。真实上传 endpoint 未接入前，页面继续明确展示“待上传/暂不可提交”，不伪造上传成功、不提交空材料、不展示认证成功。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态机，不发真实上传请求，不改认证提交成功逻辑。
4. 页面不得直接请求 API 或拼 `/api/v1`。
5. 不展示 object key、signed URL、secret、内部路径、平台审核日志。

### 2. 实际改动

1. `apps/mp/src/adapters/disability-certification-upload-adapter.ts`
   - 新增残疾证材料上传 seam。
   - `hasSubmittableDisabilityCertificationMaterials` 只在存在真实可见材料元数据 `fileName + fileUrl` 时允许提交 facade 继续向 submissions 走；未传入材料或空材料继续返回“材料上传能力接入后可提交”。
   - `createSafeDisabilityCertificationMaterialViews` 只生成候选人可见材料摘要：材料项 id、label、文件名、文件大小、上传时间、展示状态。
   - `createPendingDisabilityCertificationMaterialViews` 统一生成待上传材料清单，保持未接上传时的“待上传”状态。
   - 本 seam 不调用 `uni.uploadFile`、`uni.request`、`mpRequest`，不拼任何上传 endpoint。
2. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 提交前置判断改为调用 `hasSubmittableDisabilityCertificationMaterials`。
   - 行为不变：当前页面不传材料时不会发起 submissions 请求，只返回安全不可提交提示。
3. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - current API 返回材料时，材料区通过 `createSafeDisabilityCertificationMaterialViews` 生成安全展示 view。
   - mapper 不再自行拼材料说明，后续真实上传接入时只需替换/扩展 upload seam，不动页面结构。
4. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：锁上传 seam 必须存在安全材料判断、待上传 view、安全材料 view。
   - 禁止上传 seam 出现真实请求、上传 endpoint、假上传成功/提交成功/认证成功。
   - 禁止小程序认证 UI/adapter 泄露 object key、signed URL、secret、内部路径、平台日志或审核日志。

用户当前看到的提示：

1. 材料区仍显示 `待上传材料`、`上传能力待接入`、`不会提交空材料`。
2. 主按钮仍显示 `待上传材料`；点击通过 adapter submit seam 返回 `材料上传能力接入后可提交`。
3. 页面不会展示上传成功、提交成功、认证成功，也不会展示平台内部审核信息。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 13:30:10 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：下一步建议 `MP-SAFE-MATERIAL-PREVIEW-01`，在真实上传契约明确后补材料预览组件，只展示文件名、类型、大小、上传时间，不展示内部存储字段。
2. P2：`MP-RECORD-STATUS-SECTION-01` 可继续收口投递/面试记录状态块，保持求职者侧状态和平台线索池隔离。

## MP-EMPTY-STATE-RUNTIME-STATE-01 / MP-EMPTY-STATE-GUARD-01 / MP-EMPTY-STATE-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-empty-state-runtime-state-20260703`，抽小程序统一 EmptyState/RuntimeState 使用边界，优先接入最高频、最明确的 loading/empty/error 场景，统一中文文案、按钮样式和间距，不改变业务数据、adapter 或状态机。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不接材料上传，不改投递/面试/认证状态机。
4. 页面不得直接请求 API 或拼 `/api/v1`。
5. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`，不伪造上传/提交/认证成功。

### 2. 实际改动

1. `apps/mp/src/pages/jobs/detail.vue`
   - 将职位详情页顶部 `loading` 和职位不可用态从页面内 `job-detail__empty` 布局迁到共享 `RuntimeState`。
   - 保留原中文文案：`正在加载职位信息，请稍候。`、`职位信息暂不可用`、`当前网络暂时不可用`。
   - 保留 `返回职位首页` 动作，仍执行原 `goJobs` 跳转，不改变业务行为。
   - 大字模式继续通过页面级 `:deep(.runtime-state)` 调整间距和圆角，避免新组件在大字模式下与详情卡片不一致。
2. `apps/mp/src/pages/resume/index.vue`
   - 将在线简历页顶部 `loading` 和简历不可用态迁到共享 `RuntimeState`。
   - 保留原中文文案：`正在读取当前账号的在线简历。`、`简历暂不可用`、`当前网络或登录态无法读取简历，请稍后重试。`。
   - 保留 `重新加载` 动作，仍调用原 `loadResume`。
   - 保留工作经历/教育经历内部 `resume-page__empty-line` 行内提示；本轮只收口页面顶部运行态，不改变简历内容卡片结构。
3. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增强 guard：锁 `RuntimeState` 必须保留标题、说明、empty/error 分支和 action emit seam。
   - 锁职位详情、在线简历必须使用共享 `RuntimeState` 承载 loading/unavailable。
   - 禁止 `job-detail__empty` 和顶部 `resume-page__empty` page-local 空态布局回流；允许简历内容内部 `resume-page__empty-line`。
   - 继续锁用户可见运行态文案不得出现工程词、页面不得直连 API、不得展示平台线索池状态、不得出现爽约口径、不得伪造残疾证认证成功。

已接页面：

1. `pages/jobs/detail.vue`：职位详情 loading / unavailable。
2. `pages/resume/index.vue`：在线简历 loading / unavailable。
3. 延续既有接入：`components/jobs/JobListSection.vue`、`pages/messages/index.vue`、`pages/records/index.vue`、`pages/applications/detail.vue`、`pages/certification/disability.vue` 已存在 `RuntimeState` 使用。

未接页面：

1. `components/applications/ApplicationInterviewSection.vue`：面试卡片内的“暂未收到面试安排”仍为业务说明块，包含平台线索池隔离说明；本刀不改卡片结构，避免影响投递详情布局。
2. `pages/messages/index.vue` 的同步提示 notice：当前用于提示“已读能力/消息同步能力”而非纯空态，保留为页面内 notice。
3. `pages/records/index.vue` 的面试空态说明：当前已受 guard 保护，后续可随 `EmptyState` 二期再统一为组件。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 13:21:31 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：下一轮建议做 `MP-UPLOAD-ADAPTER-SEAM-01`，残疾证真实上传 seam 继续保持未接入时不伪成功、不提交空材料、不展示 object key/signed URL/secret/内部路径。
2. P2：`ApplicationInterviewSection`、消息 notice、记录页面试空态可在 EmptyState 二期继续收口，但需要逐页确认是否属于纯运行态，避免把业务说明块误改成通用空态。

## MP-BOTTOM-ACTION-BAR-COMPONENT-01 / MP-BOTTOM-ACTION-BAR-GUARD-01 / MP-BOTTOM-ACTION-BAR-HANDOFF-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `refactor/mp-bottom-action-bar-component-20260703`，抽小程序统一 `BottomActionBar`，优先接入已有固定吸底按钮场景，统一 safe-area、主次按钮和内容底部 padding，不改变业务动作。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不接材料上传，不改投递/面试/认证状态机。
4. 页面不得直接请求 API 或拼 `/api/v1`。

### 2. 实际改动

1. `apps/mp/src/components/BottomActionBar.vue`
   - 新增统一底部操作栏组件。
   - 支持 `fixed` 默认吸底、`layout="single" | "stacked" | "row"`、主/次按钮、禁用态、大字模式按钮高度。
   - 组件内部统一 `position: fixed`、`bottom: 0`、`z-index: 40`、`env(safe-area-inset-bottom)` 和按钮最小触控高度。
2. `apps/mp/src/pages/resume/edit.vue`
   - 将原页面内 `resume-edit-page__actions` 固定保存栏迁到 `BottomActionBar`。
   - 保留 `section !== 'basic'` 才展示保存按钮；保留 `handleSave` 占位保存逻辑。
   - 保留内容底部 `calc(144rpx + env(safe-area-inset-bottom))` padding，避免固定按钮遮挡字段。
3. `apps/mp/src/pages/jobs/detail.vue`
   - 将原页面内 `job-detail__footer` “立即投递”迁到 `BottomActionBar`。
   - 保留 `goCheck` 投递前置跳转逻辑和现有页面底部 padding。
4. `apps/mp/src/pages/applications/check.vue`
   - 将投递确认页原双按钮固定栏迁到 `BottomActionBar layout="stacked"`。
   - 将主按钮文字/禁用状态抽为 `primaryActionText`、`primaryActionDisabled`，保留原有 created/resumeIncomplete/existingApplication/canApply 分支行为。
   - 将普通模式底部 padding 调整为 `calc(252rpx + env(safe-area-inset-bottom))`，大字模式调整为 `calc(280rpx + env(safe-area-inset-bottom))`，匹配双按钮吸底高度。
5. `apps/mp/scripts/verify-miniapp-bottom-action-bar-source.ts`
   - 新增底部操作栏 source guard：锁组件 fixed/safe-area/stacked/layout/按钮高度/大字模式高度。
   - 锁已迁页面必须使用 `BottomActionBar`，不得保留 page-local fixed bottom action class 或 fixed positioning。
   - 锁投递确认页双按钮底部 padding，避免遮挡内容。
   - 明确认证页当前仍为 inline 操作按钮，未在本刀迁移。
6. `apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`、`apps/mp/scripts/verify-miniapp-resume-mvp-freeze-source.ts`
   - 更新简历编辑 guard，从检查页面内 fixed 样式改为检查共享 `BottomActionBar` 接入和内容底部 padding。

已接页面：

1. `pages/resume/edit.vue`：简历编辑保存。
2. `pages/jobs/detail.vue`：职位详情立即投递。
3. `pages/applications/check.vue`：投递确认主操作 + 查看投递记录。

未接页面：

1. `pages/certification/disability.vue`：当前底部动作是页面内容流里的 inline 按钮，不是固定吸底；本刀不改变认证页交互，后续如要做固定提交栏，建议等真实上传入口明确后单独处理。
2. `components/applications/ApplicationInterviewSection.vue`：面试接受/拒绝按钮位于详情卡片内，不是页面级吸底按钮；本刀不迁移。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 13:10:01 CST
```

### 4. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：下一轮建议按计划做 `MP-EMPTY-STATE-RUNTIME-STATE-01`，收口职位/记录/我的/认证/消息 loading、empty、error 的中文状态组件和文案来源。
2. P1：残疾证真实上传能力仍未接入；`MP-UPLOAD-ADAPTER-SEAM-01` 仍需保持未接入时不伪成功、不提交空材料。
3. P2：认证页是否改为固定底部提交栏，需要等真实上传/重提动线明确后再做，避免当前 inline 说明页被硬改成交互变化。

## MP-FINAL-HEALTH-GATE-01 / MP-PREVIEW-SMOKE-FINAL-04 / MP-NEXT-SPLIT-PLAN-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-final-health-gate-20260703`，做小程序最终健康闸口 CR、最终预览 smoke，以及下一轮组件化/上传 seam 小分支计划。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不接材料上传，不伪造上传成功/提交成功/认证成功。
4. 页面不得直接请求 API 或拼 `/api/v1`。
5. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。

### 2. 实际改动

1. 用户可见工程词小修
   - `apps/mp/src/adapters/fixtures/profile.fixture.ts`：我的页附件简历、求职期望、住址管理、退出登录 toast 改为“能力正在接入”类文案。
   - `apps/mp/src/adapters/fixtures/job-flow.fixture.ts`：投递校验项和职位列表 runtime copy 去掉 API 口径。
   - `apps/mp/src/adapters/fixtures/records.fixture.ts`、`apps/mp/src/adapters/fixtures/messages.fixture.ts`：记录/消息 loading、empty、error 改成用户可理解的同步/网络提示。
   - `apps/mp/src/adapters/message-adapter.ts`、`apps/mp/src/adapters/application-adapter.ts`：fallback notice/detail 去掉“真实消息 API/职位 API”等直出工程词。
   - `apps/mp/src/components/applications/ApplicationResumeSnapshot.vue`、`apps/mp/src/pages/messages/index.vue`：简历快照和全部已读占位文案改为“能力正在接入”。
   - `apps/mp/src/pages/applications/check.vue`：投递前置校验文案改为“平台返回”，不直接说 API。
   - `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`：认证驳回、材料说明、降级来源去掉“API 返回/object key/签名”等用户不可理解词；仍保留“只展示候选人可见信息”和不展示平台内部材料信息。
2. Source guard 加固
   - `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts` 扩展用户可见运行时文案源：页面、组件、profile/records/messages/job-flow fixture、message/application adapter、认证 mapper。
   - Guard 新增禁止 `真实消息 API 尚未接入`、`职位 API 暂未返回`、`API 返回`、`object key`、`签名或平台内部备注` 等文案回流到小程序用户可见面。
   - Guard 明确投递前置校验必须展示“正在读取投递前置结果”和“完整度和缺失项以平台返回为准”。

CR 结论：

1. 本轮未发现 P0/P1 阻断。
2. 底部按钮安全区：职位详情、投递确认、简历编辑仍有 fixed bottom + safe-area + 内容底部 padding；当前未发现遮挡回退。
3. 状态机隔离：source guard 继续锁住平台线索池状态、`no_show/爽约/已爽约`、残疾证假成功、页面直连 API。
4. 敏感字段隔离：认证 source guard 继续锁住 object key、signed URL、secret、内部路径；本轮进一步去掉用户可见文案里的内部材料词。

### 3. 下一轮可直接派工的小分支计划

1. `MP-BOTTOM-ACTION-BAR-COMPONENT-01`
   - 建议分支：`refactor/mp-bottom-action-bar-component-20260703`
   - 范围：只改 `apps/mp` 和 mp handoff；抽轻量 `BottomActionBar` 或 shared style，优先接入简历编辑、认证页、投递确认页。
   - 验收：吸底区域包含 `env(safe-area-inset-bottom)`；滚动内容底部 padding 与按钮高度匹配；普通/大字模式按钮一行稳定；`verify-miniapp-resume-edit-ux-source`、`verify-miniapp-accessibility-empty-state-source`、lint/typecheck/build:mp-weixin 通过。
2. `MP-EMPTY-STATE-RUNTIME-STATE-01`
   - 建议分支：`refactor/mp-empty-runtime-state-20260703`
   - 范围：收口职位/记录/我的/认证/消息 loading、empty、error 的中文标题、说明和操作按钮；不要改业务状态机。
   - 验收：无工程词、空态中文可理解、错误态不伪成功；页面不直连 API；全部 `verify-miniapp-*.ts`、lint/typecheck/build:mp-weixin 通过。
3. `MP-UPLOAD-ADAPTER-SEAM-01`
   - 建议分支：`feat/mp-upload-adapter-seam-20260703`
   - 范围：残疾证真实上传 seam 预留，只做 adapter/client/type guard 和安全材料 view model，不接未确认 endpoint，不改 API/shared-kernel。
   - 验收：未接入时仍提示待上传/暂不可提交；不传空材料；不展示上传成功/提交成功/认证成功；不展示 object key/signed URL/secret/内部路径；`verify-miniapp-disability-cert-entry-source`、request boundary、lint/typecheck/build:mp-weixin 通过。

### 4. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 12:15:20 CST
```

### 5. 风险和后续

P0/P1 阻断：

```text
暂无。
```

非阻断后续：

1. P1：真实材料上传能力仍未接入；当前残疾证认证提交 seam 必须有真实候选人材料后才允许请求 submissions。
2. P1：下一轮优先按上方计划拆 `BottomActionBar` 和 `EmptyState/RuntimeState`，减少固定底部按钮和空态文案继续散落。
3. P2：记录页 `全部` tab 当前聚合投递和浏览记录，未混入面试记录；如产品需要“全部记录含面试”，需另起需求明确排序、去重和跳转规则。

## MP-FINAL-UX-CR-01 / MP-COMPONENTIZATION-DEBT-REGISTER-01 / MP-FINAL-PREVIEW-SMOKE-03

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-final-ux-debt-register-20260703`，做小程序最终 UX 严格 CR、组件化债务登记，以及最终预览 smoke。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不接材料上传，不伪造上传成功/提交成功/认证成功。
4. 页面不得直接请求 API 或拼 `/api/v1`。
5. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。

### 2. 实际改动

1. `apps/mp/src/pages/jobs/detail.vue`
   - 将 loading 文案从“正在请求职位 API，请稍候。”改为“正在加载职位信息，请稍候。”。
   - 将不可用文案从“当前网络无法访问职位 API”改为“当前网络暂时不可用”，避免用户看到工程词。
2. `apps/mp/src/pages/jobs/index.vue`、`apps/mp/src/pages/jobs/job-view.ts`
   - 将职位列表重试和排序占位 toast 改为“正在重新加载职位”“排序能力正在接入”。
3. `apps/mp/src/pages/records/index.vue`
   - 将日期筛选 toast 改为“日期筛选能力正在接入”。
4. `apps/mp/src/pages/applications/detail.vue`
   - 将简历快照占位 toast 改为“简历快照能力正在接入”。
5. `apps/mp/src/pages/resume/edit.vue`
   - 将字段编辑/保存占位 toast 改为“编辑能力正在接入”“保存能力正在接入”。
   - 保持现有简历编辑页底部保存栏 safe-area 和内容底部 padding，不扩大重构。
6. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 更新职位详情 loading/error 中文文案检查。
   - 新增页面/组件不得暴露 `请求职位 API/无法访问职位 API/待 API 接入/API 完整接入` 的 guard。
7. `apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`
   - 新增简历编辑占位 toast 用户可读文案 guard。
   - 禁止简历页回退到 `待 API 接入/API 完整接入` 用户可见工程词。

CR 结论：

1. 职位详情固定底部投递按钮已有 safe-area 和内容底部留白；本轮只修 loading/error 工程词。
2. 简历编辑页 section-driven 结构、底部固定保存栏、内容底部 padding 仍符合前序冻结；本轮只修未接入能力 toast。
3. 记录页 loading/empty/error 文案稳定，日期筛选 toast 已去工程词；`全部` tab 暂仍聚合投递和浏览记录，是否加入面试记录继续保留 P2 产品债务。
4. 我的页普通/大字模式、残疾证认证页生产化文案暂未发现适合本刀的小修；材料上传 seam 仍不得提交空材料。

### 3. 组件化债务登记

P1：

1. `BottomActionBar`
   - 目标：统一职位详情、简历编辑、后续表单页的 fixed/safe-area/action spacing。
   - 验收：底部按钮不遮挡内容；普通/大字模式按钮一行稳定；`verify-miniapp-resume-edit-ux-source`、lint、typecheck、build:mp-weixin 通过。
2. `EmptyState` / `RuntimeState` 收口
   - 目标：统一职位、记录、认证、消息等 loading/empty/error 的标题、说明、操作按钮。
   - 验收：全部空态/错误态中文可理解；不出现工程词；`verify-miniapp-accessibility-empty-state-source` 通过。
3. `SafeMaterialPreview`
   - 目标：为残疾证材料真实上传后的安全展示预留组件，只展示 `fileName/mimeType/fileSize/uploadedAt` 等候选人可见字段。
   - 验收：不展示 object key、signed URL、secret、内部路径；`verify-miniapp-disability-cert-entry-source` 通过。

P2：

1. `RecordStatusSection`
   - 目标：统一投递记录、投递详情、面试区块的候选人侧状态标题、说明、操作区。
   - 验收：不展示平台线索池状态；不出现 `no_show/爽约/已爽约`；application/interview source guard 通过。
2. `ProfileInfoCard`
   - 目标：收口我的页普通模式和大字模式账号/认证入口卡片展示，减少双模式重复。
   - 验收：普通/大字模式顺序一致、触控区稳定、badge 可换行；accessibility guard 通过。
3. `StatusBadge`
   - 目标：扩展统一 tone、长文本换行和可读状态说明策略。
   - 验收：状态不只靠颜色表达；大字模式不挤压。
4. 认证 mapper/fixture 文案去重
   - 目标：减少 pending material、后续能力、认证状态说明在 fixture/mapper 中重复维护。
   - 验收：仍保持 adapter 边界；页面不硬编码 API 状态；disability/source guard 通过。

### 4. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 12:06:25 CST
```

### 5. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. P1：真实材料上传能力仍未接入；当前残疾证认证提交 seam 必须有真实候选人材料后才允许请求 submissions。
2. P1：建议下一轮优先抽 `BottomActionBar` 和 `EmptyState/RuntimeState`，否则固定底部按钮和空态文案仍靠 guard 分散约束。
3. P2：记录页 `全部` tab 当前聚合投递和浏览记录，未混入面试记录；如产品需要“全部记录含面试”，需另起需求明确排序、去重和跳转规则。

## MP-DISABILITY-CERTIFICATION-PRODUCTION-READINESS-01 / MP-FINAL-PREVIEW-SMOKE-02 / MP-MINE-RECORDS-ACCESSIBILITY-CR-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-disability-certification-production-readiness-20260703`，做小程序残疾人认证生产化前巡检、最终预览 smoke，以及我的页/记录页/认证页可访问性 CR。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不接材料上传，不伪造上传成功/提交成功/认证成功。
4. 页面不得直接请求 API 或拼 `/api/v1`。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 将候选人可见的状态来源从“API 契约”改为“平台返回”。
   - 将 pending/approved 等说明里的工程口径改为用户可理解文案，例如“平台返回”“认证资料读取能力已接入”。
   - 将 `contractGaps` 从“正式登录态/错误码精细化提示”等工程词改为“账号登录同步/异常提示优化”等用户可读后续能力。
2. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 将待接入占位文案从“平台接口/API 契约/DTO/错误码/shared-kernel”改为“正在接入/平台返回/统一字典/异常提示优化”。
   - 保持材料上传未接入、不提交空材料、不生成审核进度、不展示通过态。
3. `apps/mp/src/pages/certification/disability.vue`
   - 将二级动作 toast 从“材料摘要来自平台接口”改为“材料摘要来自平台返回”。
   - 将页面区块标题“等待接口契约”改为“后续能力”，避免生产 UI 暴露工程词。
4. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 更新认证生产化 guard：运行时认证文案不得出现 `API 契约/接口契约/当前认证详情 DTO/错误码/正式登录态/shared-kernel`。
   - 继续锁住 page 不直连 API、endpoint 只在 API client、敏感材料字段隔离、平台日志/审核任务/操作人隔离、`not_submitted` 只做安全 view state。
5. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增加认证页必须保留大字模式 class、待上传材料和“后续能力”用户可读区块的 guard。

CR 结论：

1. 我的页普通模式：账号卡、认证入口、设置列表顺序清晰；badge 已支持换行，大字模式入口触控高度已由 guard 覆盖。
2. 记录页：loading/empty/error 中文文案清楚，记录页底部没有固定按钮遮挡风险；面试空态继续说明不展示平台线索处理状态。
3. 认证页：本轮发现并小修工程词暴露；材料上传未接入和提交不可用文案清楚，未发现需要本刀大改视觉的问题。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 11:58:04 CST
```

### 4. 页面清单

本轮巡查/guard 覆盖：

1. `pages/certification/disability.vue`：认证页生产化文案、待上传材料、后续能力、提交不可用、安全降级。
2. `pages/profile/index.vue`、`components/profile/ProfileAccountCard.vue`、`components/profile/ProfileCertificationEntry.vue`、`components/profile/ProfileLargeModeView.vue`：我的页普通/大字模式认证入口可读性。
3. `pages/records/index.vue`、`components/records/RecordCard.vue`：记录页中文空态、面试状态说明和大字模式。

### 5. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. P1：真实材料上传能力仍未接入；当前 submit seam 必须有真实 `fileName + fileUrl` 材料才允许请求 submissions。
2. P2：认证页“后续能力”区块后续接入真实上传/重提后应改成实际操作入口或材料摘要，不应长期作为说明区块。
3. P2：记录页“全部”tab 当前聚合投递和浏览记录，暂未混入面试记录；如产品需要全部记录含面试，应另起需求明确排序与去重。

## MP-DISABILITY-CERTIFICATION-ACCEPTANCE-FINAL-01 / MP-RESUME-APPLICATION-INTERVIEW-FINAL-SMOKE-01 / MP-MINE-PROFILE-ACCESSIBILITY-FINAL-01

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-final-acceptance-smoke-20260703`，在 API acceptance/count/log 字段合入后做小程序最终验收 smoke guard：

1. 残疾人认证 current mapper 只展示候选人可见字段，平台日志、状态统计、审核任务、操作人不得进入小程序 view/page。
2. 简历/投递/面试流程继续锁状态机隔离、无 no_show/爽约、中文 loading/error/empty、底部按钮不遮挡。
3. 我的页/个人资料/认证入口普通模式和大字模式保持可读、可点击、状态说明明确。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不新增状态枚举，不接材料上传，不伪造上传成功/提交成功/认证成功。
4. 页面不得直接请求 API 或拼 `/api/v1`。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增加 shared-kernel miniapp current DTO 兼容字段检查：mapper 可以接收 `auditTaskId/statusHistory` 等 API 字段。
   - 增加候选人可见 view/page 隔离检查：禁止 `statusCounts/materialCount/logs/logId/reviewerId/riskResult/auditTask/operatorId/actorId/actorType` 等平台日志、统计、操作人和审核任务字段进入小程序展示模型与页面。
   - 扩展平台内部文案隔离：禁止“审核任务/操作日志/平台日志”等内部口径出现在小程序 UI。
2. `apps/mp/scripts/verify-miniapp-resume-mvp-freeze-source.ts`
   - 增加简历编辑底部固定 action bar 必须包含 safe-area 的 final smoke 检查。
   - 增加简历编辑内容区必须预留底部 padding，避免固定按钮遮挡字段。
   - 增加投递详情面试 loading/error 和记录页 loading/empty 中文文案检查。
3. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增加我的页普通模式必须按账号卡、认证入口、设置列表保持可读顺序。
   - 增加大字模式快捷入口和设置行触控高度检查。
   - 增加账号卡认证/实名 badge 必须换行，避免普通模式挤压认证状态。

运行时代码：

```text
本轮未改运行时代码；当前页面/adapter 已满足任务边界，本轮以 source guard 防回退为主。
```

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 11:46:02 CST
```

### 4. 页面清单

本轮巡查/guard 覆盖：

1. `pages/certification/disability.vue`：认证页只消费 adapter view model，不展示平台日志、统计、操作人或审核任务。
2. `pages/resume/index.vue`、`pages/resume/edit.vue`：在线简历冻结视图、分段编辑页、底部固定保存栏和安全区。
3. `pages/records/index.vue`、`pages/applications/detail.vue`、`components/applications/ApplicationInterviewSection.vue`：投递/面试记录、投递详情、面试动作状态。
4. `pages/profile/index.vue`、`components/profile/ProfileAccountCard.vue`、`components/profile/ProfileCertificationEntry.vue`、`components/profile/ProfileLargeModeView.vue`：我的页普通模式、大字模式、认证入口。

### 5. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 真实材料上传能力仍未接入；当前 submit seam 必须有真实 `fileName + fileUrl` 材料才允许请求 submissions。
2. API acceptance/log/count 字段如后续扩展到 miniapp current DTO，仍需保持 mapper 只输出候选人可见字段。
3. 本轮不改 UI，只加固 final smoke guard；若后续用户验收提出视觉问题，应另起小程序 UX 分支处理。

## MP-DISABILITY-CERTIFICATION-REAL-API-REGRESSION-02 / MP-PROFILE-CERTIFICATION-ENTRY-UX-03 / MP-RECORDS-APPLICATION-INTERVIEW-FINAL-GUARD-03

更新日期：2026-07-03

### 1. 本轮目标

从本地最新 `main` 新建 `fix/mp-disability-profile-records-regression-20260703`，在 API 残疾证 runtime Prisma 合入后的主仓上做小程序端回归收口：

1. 残疾人认证 current/submissions client 和 mapper 继续只经 adapter/facade，页面不直连 API。
2. 我的页认证入口与认证页四态展示一致，API 失败降级不阻塞我的页。
3. 投递记录/投递详情/面试动作最终 guard 继续隔离平台线索池状态和 no_show/爽约口径。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不上传材料，不传空材料，不伪造上传成功/提交成功/认证成功。
4. 页面不得直接请求 API 或拼 `/api/v1`。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增加 official certification endpoint 唯一落点检查：`current/submissions` 只能存在于 `miniapp-disability-certification-api.ts`。
   - 增加 mapper 必须从 API `statusMeta` 派生状态文案和 tone 的检查。
   - 增加 `not_submitted` 只能作为安全 view state 展示的检查，继续锁住“不提交空材料”口径。
   - 增加 profile 入口 action 文案与 current 状态一致、组件渲染 facade status/tone 的检查。
   - 扩展敏感材料字段隔离：继续禁止 object key、签名 URL、secret、内部文件路径进入小程序展示/adapter 边界。
2. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 增加新投递记录只展示求职者侧 `已投递`、`简历快照已生成` 和投递成功记录的检查。
   - 增加 `application-adapter` 负责投递详情 read facade、`interview-adapter` 负责接受/拒绝 action facade 的边界检查。
   - 增加投递详情面试区必须展示状态说明、非待确认状态不给假按钮、动作成功后刷新 read 数据的检查。
   - 增加页面/展示组件不得拼 `/api/v1` 或 `actions/accept|reject` 的检查。
3. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增加我的页认证入口 API 失败降级文案和 warning tone fallback 检查。
   - 增加我的页认证入口 action 文案与认证页 current 状态规则一致的检查。
   - 增加非待确认面试状态必须保留中文说明的检查。

运行时代码：

```text
本轮未改运行时代码；当前页面/adapter 已满足任务边界，本轮以 source guard 防回退为主。
```

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 11:33:48 CST
```

### 4. 页面清单

本轮巡查/guard 覆盖：

1. `pages/certification/disability.vue`：认证页只消费 adapter view model，材料区不展示 object key/签名 URL/内部路径，不提交空材料。
2. `pages/profile/index.vue`、`components/profile/ProfileCertificationEntry.vue`、`components/profile/ProfileLargeModeView.vue`：我的页认证入口经 profile facade 合并 current 状态，失败降级可读。
3. `pages/records/index.vue`、`components/records/RecordCard.vue`：投递/面试记录继续展示求职者侧状态和中文空态。
4. `pages/applications/detail.vue`、`components/applications/ApplicationInterviewSection.vue`：投递详情和面试动作继续只在 `pending_confirmation` 展示接受/拒绝，提交后刷新 read 数据。

### 5. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 真实材料上传能力仍未接入；当前 submit seam 必须有真实 `fileName + fileUrl` 材料才允许请求 submissions。
2. 临时 miniapp session scope 仍由现有认证 API client 配置承载，正式登录态接入后需要统一替换。
3. 本轮不改 UI，只加固回归 guard；若后续用户验收提出视觉问题，应另起小程序 UX 分支处理。

## MP-PROFILE-APPLICATION-SMOKE-02 / MP-DISABILITY-CERTIFICATION-UPLOAD-SEAM-GUARD-01 / MP-ACCESSIBILITY-LARGE-TEXT-PASS-02

更新日期：2026-07-03

### 1. 本轮目标

从最新本地 `main` 新建 `fix/mp-profile-application-accessibility-20260703`，不在上一刀 `fix/mp-disability-certification-material-ux-20260703` 上叠代码，收口我的页、个人资料/简历、投递记录/详情、面试、残疾人认证上传 seam 和大字可读性 guard。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不接真实材料上传，不伪造上传成功/提交成功/认证成功。
4. 页面不得直接请求 API 或拼 `/api/v1`。
5. 不展示平台线索池状态，不恢复 `no_show/爽约/已爽约`。

### 2. 实际改动

1. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 新增 `hasSubmittableMaterials()` 类型门闸。
   - `submitDisabilityCertification()` 仅在 payload 存在真实 `fileName + fileUrl` 材料时委托 submissions API；缺失材料时返回 unavailable result，不 POST 空材料。
2. `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - 不改 API path/schema，只把不可提交文案收口为“材料上传能力接入后可提交”。
   - API 降级 view model 也展示“待上传材料”不可提交文案。
3. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 未提交态说明“待上传材料准备完成前，不会提交空材料或生成审核进度”。
   - 无材料时强调“待上传材料”和“不用本地占位材料发起提交”。
4. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 材料区说明改为“待上传材料”，材料项状态统一为“待上传”。
   - 说明不展示内部文件路径，不保存本地材料地址。
5. `apps/mp/src/pages/certification/disability.vue`
   - 材料区标题改为“待上传材料”，补“上传能力待接入/不会提交空材料”说明。
   - 提交 toast 兜底为“认证状态以平台返回为准”，不出现假成功。
6. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：submit facade 必须检查真实材料元数据；页面/fixture 不出现 object key、签名 URL、secret、内部文件路径或假成功文案；profile 页面不得 import 认证 API/mapper，profile adapter 不拼认证 endpoint。
7. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 增强 smoke guard：记录页/投递详情/面试区保留中文 loading/error/empty 文案；继续隔离平台线索池状态和 no_show/爽约口径。
8. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 增强 smoke guard：投递详情面试流保留中文 loading/error；接受/拒绝仍只在 `pending_confirmation` 展示。
9. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 增强我的页/大字可读性 guard：认证入口保留可读 `aria-label`、状态 tone fallback、说明和 pending copy；投递详情 loading/error 中文文案继续受 guard 覆盖。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

兼容用户给出的 `--filter mp` 口径，实际包名为 `@nuanyi/mp`。

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 11:24:24 CST
```

### 4. 页面清单

本轮巡查/覆盖：

1. `pages/profile/index.vue`：我的页认证入口、常用入口、大字模式。
2. `components/profile/ProfileCertificationEntry.vue`、`ProfileLargeModeView.vue`：认证入口可读文案和大字入口。
3. `pages/resume/index.vue`、`pages/resume/edit.vue`：简历概览/编辑、底部固定保存按钮安全区。
4. `pages/records/index.vue`、`components/records/RecordCard.vue`：投递/面试记录、空态和平台线索池隔离。
5. `pages/applications/detail.vue`、`components/applications/ApplicationInterviewSection.vue`：投递详情、面试加载/失败/空态、接受/拒绝动作边界。
6. `pages/certification/disability.vue`：残疾人认证待上传材料区和提交不可用提示。

### 5. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 真实材料上传能力仍未接入；当前只保留上传 seam 和空材料提交防线。
2. 后续如接上传控件，必须继续走 adapter/facade，不在页面保存 object key、signed URL、secret 或内部文件路径。
3. 本轮不改状态机、不新增 DTO/schema；认证状态仍以 API/shared-kernel 契约为准。

## MP-MINE-CERTIFICATION-ENTRY-STATUS-01 我的页认证入口状态提示

更新日期：2026-07-03

### 1. 本轮目标

在队列 B `d47f1b5 test(mp): guard resume application regressions` 后，从该提交新建分支 `feat/mp-mine-certification-entry-status-20260703`，让“我的”页残疾人认证入口根据 current API 展示轻量状态提示，不做重业务。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不在我的页直接请求 API，不拼 `/api/v1`。
4. 不上传材料，不伪造提交成功/认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/profile-adapter.ts`
   - 新增 `loadProfileOverviewWithCertificationStatus()`。
   - 通过 `loadDisabilityCertificationView()` 获取认证页同源 view model，再合并到 `ProfileOverview.disabilityCertificationEntry`。
   - `not_submitted` actionText 显示“去认证”，其他状态显示“查看认证”。
   - API/登录态失败时降级为“认证状态暂未同步，可进入认证页查看”，我的页不阻断。
2. `apps/mp/src/pages/profile/index.vue`
   - `profile` 改为 reactive ref。
   - `onLoad` 调 profile facade 刷新认证入口状态。
   - 页面仍只消费 `profile-adapter`，不直接请求认证 API。
3. `apps/mp/src/components/profile/ProfileCertificationEntry.vue`
   - `StatusBadge` tone 改为使用 adapter view model 的 `statusTone`，默认 fallback 仍为 warning。
4. `apps/mp/src/types/models.ts`
   - `ProfileOverview.disabilityCertificationEntry` 增加可选 `statusTone`。
5. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 新增 guard：我的页必须通过 profile facade 刷新认证入口状态。
   - 新增 guard：profile adapter 必须合并认证 current 状态并提供失败降级。
   - 新增 guard：认证入口组件必须使用 adapter-provided tone，并保留 warning fallback。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:54:13 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 我的页状态是轻量提示，不承载认证流程；点击仍进入认证页。
2. 临时 session scope 仍来自当前认证 adapter 配置，正式登录态接入后需要统一替换。

## MP-RESUME-APPLICATION-REGRESSION-GUARD-02 简历/投递/面试冻结回归守卫

更新日期：2026-07-03

### 1. 本轮目标

在队列 A `2444299 fix(mp): polish disability certification acceptance ux` 后，从该提交新建分支 `test/mp-resume-application-regression-guard-20260703`，加固简历、投递、面试流程冻结回归守卫，防止残疾认证接入时带来样式或状态串线。

边界：

1. 只改 `apps/mp/scripts` 和本 handoff。
2. 不改运行时页面/组件/adapter。
3. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`
   - 新增 guard：简历编辑底部 action bar 必须 `position: fixed`、`bottom: 0` 并处理 `safe-area-inset-bottom`。
   - 新增 guard：内容区必须保留 `calc(144rpx + env(safe-area-inset-bottom))` 底部 padding，避免按钮遮挡字段。
   - 新增 guard：保存按钮保持全宽单行布局。
2. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 新增 guard：投递详情接受/拒绝按钮只能出现在 `pending_confirmation` block 内。
   - 新增 guard：提交中按钮必须禁用。
   - 新增 guard：页面 handler 必须阻断非待确认状态或重复提交。
3. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 新增 guard：面试动作组件只在待确认状态展示 accept/reject 动作。
   - 新增 guard：提交中必须保留重复点击禁用态。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:50:44 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 本轮是 source guard 加固，未做真机截图。
2. 后续若简历编辑页动作区改成多按钮，需要同步更新 guard，避免误判。

## MP-DISABILITY-CERTIFICATION-ACCEPTANCE-UX-01 残疾人认证验收 UX 收口

更新日期：2026-07-03

### 1. 本轮目标

在 `MP-DISABILITY-CERTIFICATION-REAL-API-WIRING-01` 已提交 `da255c2 feat(mp): wire disability certification api` 后，从该提交新建分支 `fix/mp-disability-certification-acceptance-ux-20260703`，对残疾人认证页在真实 current API 下做验收级 UX 收口。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 不上传材料，不伪造提交成功/认证成功。
4. 页面仍不得直接 `uni.request` 或拼 `/api/v1`。
5. 不展示平台审核内部字段、object key、签名 URL、线索池状态、`no_show/爽约`。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 四类状态容器补 `primaryActionText` / `secondaryActionText`。
   - `not_submitted`：等待上传能力 / 查看资料清单。
   - `platform_pending`：刷新状态 / 查看材料摘要。
   - `approved`：查看材料摘要 / 刷新状态。
   - `rejected`：查看驳回说明 / 等待重新提交。
2. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 同步补齐 fixture 的四态主/次动作文案，保证 API 失败或初始占位也有完整中文动作。
3. `apps/mp/src/types/models.ts`
   - `DisabilityCertificationPendingViewModel.statePanels` 增加主/次动作字段。
4. `apps/mp/src/pages/certification/disability.vue`
   - 状态卡片新增主/次动作按钮。
   - 可真实执行的动作只做 `refreshCertificationView()` 刷新 current API。
   - 缺材料上传能力的动作只显示安全中文提示，不调用真实 POST，不假造成功。
   - 保持 loading/error/empty 中文说明和大字模式布局。
5. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - guard 新增：状态动作必须来自 mapper，页面必须渲染安全主/次动作。
   - 继续守住页面不直连 API、敏感材料字段和假成功文案边界。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:47:48 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 提交按钮仍不真实可用：材料上传控件和认证编辑表单未接入，当前只允许刷新 current 和查看说明。
2. 真实 400/409 细分文案仍依赖后续将 API error code 透传到 mpRequest；当前 toast/error view 是安全中文 fallback。

## MP-DISABILITY-CERTIFICATION-REAL-API-WIRING-01 残疾人认证真实 API 最小接入

更新日期：2026-07-03

### 1. 本轮目标

API 小习的 `API-DISABILITY-CERTIFICATION-MINIAPP-CONTRACT-01` 已合入本地 `main`，主集成提交 `f7e9bcd merge: api miniapp disability certification contract`。本轮从该本地 main 新建分支 `feat/mp-disability-certification-real-api-wiring-20260703`，基于已存在 API-ready seam 最小接小程序残疾人认证真实 API。

API 契约：

1. `GET /api/v1/miniapp/disability-certification/current`
2. `POST /api/v1/miniapp/disability-certification/submissions`
3. 临时 scope header：`x-miniapp-session-user-id`
4. current status：`not_submitted | platform_pending | approved | rejected`
5. material 展示字段只使用 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`，不展示 object key、签名或密钥。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API/shared-kernel/企业端/平台端/Prisma/根依赖。
3. 页面仍不得直接 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。
5. 小程序当前没有真实材料上传控件，不提交本地占位材料，不伪造提交成功/认证成功。

### 2. 实际改动

1. `apps/mp/src/adapters/mp-request.ts`
   - 给 `mpRequest` 增加 `header` 透传能力，供 adapter client 注入临时 miniapp session scope。
2. `apps/mp/src/adapters/mp-config.ts`、`apps/mp/src/env.d.ts`
   - 新增 `VITE_MP_SESSION_USER_ID`，默认 `user-without-certification`，用于本地 smoke 读取 `not_submitted`。
3. `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - `fetchMiniappDisabilityCertification` 接入 `GET /api/v1/miniapp/disability-certification/current`。
   - `submitMiniappDisabilityCertification` 准备 `POST /api/v1/miniapp/disability-certification/submissions` client。
   - 统一传 `x-miniapp-session-user-id`。
   - read 失败时返回安全中文 error view，不直接吐内部 Error 字符串。
   - 由于页面缺材料上传能力，新增 `createDisabilityCertificationSubmitUnavailableResult`，无表单数据时只提示“请等待材料上传能力接入”。
4. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - mapper 改为消费当前 API 契约：`not_submitted/platform_pending/approved/rejected` 和 `statusMeta`。
   - 保留四类展示容器：未提交、待审核、已通过、已驳回。
   - 材料摘要只展示文件名、类型/大小、上传时间等安全字段；不展示 object key/签名/密钥。
5. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 页面 facade 保持 `loadDisabilityCertificationView` / `submitDisabilityCertification`。
   - `submitDisabilityCertification()` 无 payload 时不调用真实 POST，避免用本地占位材料写入。
6. `apps/mp/src/pages/certification/disability.vue`
   - loading 文案改为真实 current API 同步口径。
   - 页面仍只消费 adapter facade，不 import API client/mapper。
7. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - guard 从“contract pending”更新为真实 API 接入口径。
   - 允许正式 endpoint 只出现在 adapter client。
   - 继续禁止页面直连 API、禁止敏感材料字段、禁止假成功文案、禁止平台内部审核流字段。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:44:22 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断后续：

1. 提交按钮目前不真实可用：缺小程序材料上传控件和表单编辑入口，本轮只准备 POST client，不提交本地占位材料。
2. 临时 session scope 仍依赖 `VITE_MP_SESSION_USER_ID` / 默认 demo 用户；正式登录态接入后应由统一 session 注入，不应长期依赖 env。
3. 未做真机 API smoke；API 主仓已由老梁验证 `current` 返回 `not_submitted`，本轮小程序侧完成 adapter/mapper/build 验证。

## MP-DISABILITY-CERTIFICATION-READY-UX-GUARD-03 残疾人认证 API-ready 验收 guard

更新日期：2026-07-03

### 1. 本轮目标

在上一刀 `a18fb1f feat(mp): prepare disability certification api seam` 已由老梁合入本地 `main`，主集成提交 `aec168a merge: mp disability certification api seam` 后，从最新本地 `main` 新建分支 `test/mp-disability-certification-ready-ux-guard-20260703`。

API 小习的 `API-DISABILITY-CERTIFICATION-MINIAPP-CONTRACT-01` 尚未完成，本轮只做不依赖 API 的小程序验收收口：

1. 增强 source guard，确保页面只走 adapter facade。
2. 锁住四类展示容器和 pending 契约边界。
3. 收口待接入文案，避免看起来像系统故障。
4. 重建 mp-weixin 预览目录。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不接真实 API，不拼 `/api/v1/miniapp/disability-certification`。
3. 不上传材料，不伪造提交成功、认证成功或审核通过。
4. 不改 shared-kernel、API、企业端、平台端、Prisma、根依赖或 lockfile。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 新增 guard：认证页面不得直接 import/call `miniapp-disability-certification-api` 或 mapper。
   - 新增 guard：页面必须通过 `loadDisabilityCertificationView` / `submitDisabilityCertification` 消费 adapter。
   - 新增 guard：fixture/mapper 必须保留未提交、待审核、已通过、已驳回四类展示容器。
   - 新增 guard：`not_submitted` 只能作为页面容器 id，不能进入 API 状态枚举。
   - 新增 guard：提交动作当前必须显示/触发“待平台接口接入”安全提示，禁止假成功文案。
2. `apps/mp/src/pages/certification/disability.vue`
   - loading copy 从“本地占位说明”调整为“认证提交能力待平台接口接入，当前会展示准备说明”，让用户理解这是能力待接入而非系统故障。
3. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - pending notice 文案调整为“认证提交入口正在等待平台接口接入；当前页面用于提前了解资料要求”，并去掉容易触发假成功静态误判的“认证成功”字样。

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:26:54 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

后续仍等待：

1. API/shared-kernel 合入小程序求职者侧残疾认证详情 DTO、提交 DTO 和 endpoint。
2. 材料上传/访问/脱敏字段、驳回/重提规则、权限/日志/结构化错误码。
3. 契约合入后只替换 `miniapp-disability-certification-api.ts` client，并按正式 DTO 调整 mapper；页面结构应保持不动。

## MP-DISABILITY-CERTIFICATION-API-READY-02 残疾人认证 API-ready 接入壳

更新日期：2026-07-03

### 1. 本轮目标

在上一刀入口准备已合入 main 后，从本地最新 `main` `f435ce9` 新建分支 `feat/mp-disability-certification-api-ready-20260703`，把小程序残疾人认证页从 pending 占位推进到“可接真实 API”的结构。

契约巡检结论：

1. 当前 main 有 shared-kernel 通用 `AuditStatus`、`AuditType.DisabilityCertificate` 和 audit meta。
2. 当前 main 有简历 `disabilityInfo` 只读/保存字段，但它不是残疾认证详情/提交契约。
3. 当前 main 没有小程序求职者侧残疾认证详情 DTO、提交 DTO、controller 或 miniapp BFF module 注册。
4. 本轮因此不拼接任何 `/api/v1/miniapp/...disability/certification/certificate/auth` 路径，不调用真实认证 API。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 页面不得直接 `uni.request` 或拼 `/api/v1`。
3. 状态/字段以 API/shared-kernel 契约为准；未合入前仅保留 `contract_pending` 待接入态。
4. 不上传真实材料、不伪造提交成功、不伪造审核通过。

### 2. 实际改动

1. `apps/mp/src/adapters/miniapp-disability-certification-mapper.ts`
   - 新增 DTO-to-view-model mapper seam。
   - 兼容输入只保留 shared-kernel 已有通用 audit 状态值和 `contract_pending` 本地待接入态；不自造 `not_submitted` API 状态枚举。
   - 输出页面 view model：状态 badge、状态来源、四类展示容器、材料清单、禁用提交文案。
2. `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - 新增 API client seam。
   - 当前因 main 未有 miniapp 认证契约，`fetchMiniappDisabilityCertification` 只返回 `contract_pending` 映射结果。
   - `submitMiniappDisabilityCertification` 返回 `{ available: false, reason: 'contract_pending' }` 和安全中文提示。
3. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 从单一 pending getter 扩展为 `getDisabilityCertificationPendingView`、`loadDisabilityCertificationView`、`submitDisabilityCertification`。
   - 页面只消费 adapter facade，不直接接触 API seam。
4. `apps/mp/src/pages/certification/disability.vue`
   - 改为 `onLoad` 读取 adapter view model。
   - 新增“认证进度”四类展示容器：未提交、待审核、已通过、已驳回。
   - 当前 active 仍由 `contract_pending` 落在未提交/待接入说明，提交按钮只提示“认证资料提交待平台接口接入”。
   - 保留大字模式、文字说明、材料清单和隐私提示，不只靠颜色表达状态。
5. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 更新 pending fixture 为 API-ready view model，集中维护状态容器、材料项和待接入提示。
6. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：检查 API seam、mapper seam、页面读取 adapter、四类容器、禁止真实 endpoint、禁止 OSS/object key/材料 URL、禁止假成功。
7. `apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`
   - 同步 guard，要求 `disability-certification-adapter` 暴露 read/submit facade。

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
prisma
根依赖
lockfile
```

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:19:32 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

等待 API/shared-kernel 契约：

1. 小程序求职者侧当前认证详情 DTO。
2. 小程序求职者侧认证提交 DTO 和 endpoint。
3. 材料上传/访问/脱敏字段，尤其不能向小程序返回 OSS object key 或私有 URL。
4. 审核结果、驳回原因、重新提交规则。
5. 权限、操作日志、状态历史和结构化错误码。

后续接入点：

1. `miniapp-disability-certification-api.ts`：替换 `contract_pending` 返回为真实 `mpRequest`，路径必须等 API 契约合入后再写。
2. `miniapp-disability-certification-mapper.ts`：将 API DTO 映射到已有 view model；如 shared-kernel 新增求职者侧状态 meta，应改为消费 shared-kernel。
3. `disability-certification-adapter.ts`：保持页面 facade 不变，真实 read/submit 都从这里出去。

## MP-DISABILITY-CERTIFICATION-ENTRY-READY-01 残疾人认证入口准备

更新日期：2026-07-03

### 1. 本轮目标

在固定长期工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 从本地最新 `main` 基线新建分支 `feat/mp-disability-cert-entry-ready-20260703`，为下一阶段残疾人认证真实接入提前准备小程序入口和页面边界。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
3. 不新增真实认证 DTO、状态枚举、权限码、材料上传或审核流程。
4. 页面不得直接 `uni.request` 或拼 `/api/v1`。
5. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。
6. 不伪造材料提交成功、上传成功、审核进度或认证成功。

### 2. 实际改动

1. `apps/mp/src/pages/certification/disability.vue`
   - 新增残疾人认证待接入说明页。
   - 展示“账号资质”入口说明、`待平台接口接入` badge、后续资料清单、隐私提示和等待契约清单。
   - 页面 action 只提示“认证资料提交待平台接口接入”，不提供上传控件、不展示审核进度、不生成成功状态。
2. `apps/mp/src/adapters/disability-certification-adapter.ts`
   - 新增 pending view model facade，后续真实接入可替换为 API/mapper 数据源。
3. `apps/mp/src/adapters/fixtures/disability-certification.fixture.ts`
   - 集中维护待接入页面文案和后续资料清单：残疾证号、残疾类别、残疾等级、证件照片/材料。
   - 集中记录等待 API/shared-kernel 契约：认证状态枚举、当前认证详情 DTO、材料上传/访问字段、审核结果和驳回原因、重新提交规则、隐私脱敏和错误码。
4. `apps/mp/src/adapters/fixtures/profile.fixture.ts`
   - “我的”页残疾人认证入口从 toast 改为 `disabilityCertification` 导航 target。
5. `apps/mp/src/adapters/fixtures/job-flow.fixture.ts`、`apps/mp/src/adapters/fixtures/messages.fixture.ts`
   - 投递前置和消息触点统一进入同一待接入说明页，避免多个 toast 口径分散。
6. `apps/mp/src/adapters/mp-navigation.ts`
   - 新增 `disabilityCertification` mock navigation target，由导航边界负责跳转 `pages/certification/disability`。
7. `apps/mp/src/pages.json`
   - 注册 `pages/certification/disability`，不新增主 tab。
8. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：检查页面注册、导航 target、pending adapter/view model、资料清单、等待契约清单和禁止项。
9. `apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`
   - 将 `disability-certification-adapter.ts` 纳入业务 adapter facade 检查，同时继续禁止 `mp-adapter.ts` 承接认证真实 API 逻辑。

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
prisma
根依赖
lockfile
```

### 3. 验证结果

已执行并通过：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done

pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
```

`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 10:01:25 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

等待 API/shared-kernel 契约：

1. 残疾人认证状态枚举和求职者侧展示 meta。
2. 当前认证详情 DTO。
3. 材料上传、访问、脱敏返回字段。
4. 审核结果、驳回原因和重新提交规则。
5. 隐私脱敏、权限、操作日志和结构化错误码。

非阻断债务：

1. 当前页面仍是 pending contract 准备页，不代表残疾人认证真实 API 已可用。
2. 投递前置后续如果返回残疾认证阻断项，小程序仍应只消费 API 返回的 `canApply / blockReasons / blockMessages`，不本地判断认证状态。
3. 真实接入时应新增 `miniapp-disability-certification-api` / mapper，并由 `disability-certification-adapter.ts` 统一承接，页面继续只消费 view model。

## MP-RESUME-MVP-FREEZE-GATE-01 小程序简历 MVP 收尾冻结闸口

更新日期：2026-07-03

### 1. 本轮目标

在固定长期工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 从最新 `origin/main` `98bbcbc` 新建分支 `chore/mp-resume-mvp-freeze-gate-20260703`，对小程序“在线简历 / 投递 / 记录 / 面试动作和展示”做 MVP 收尾冻结：

1. 巡检主仓当前 `apps/mp/src/pages/resume`、resume adapter/mapper/source guards。
2. 巡检投递记录、投递详情、面试通知/动作相关 adapter/page/source guard。
3. 只允许安全、最小主仓差异补齐；旧 `.worktrees/codex/mp-job-flow` 只作为验收参考，不整枝合入。
4. 更新 handoff 并重建 `apps/mp/dist/build/mp-weixin`。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增状态机，不接残疾人认证真实 API。
3. 页面不得直接 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态：`待分配/待跟进/跟进中/已完单`。
5. 不出现 `no_show/爽约/已爽约`。
6. 禁止批量删除文件/目录。

### 2. 巡检结果和实际改动

巡检结论：

1. `apps/mp/src/pages/resume/index.vue`
   - 当前主仓已是卡片化在线简历 MVP 形态：顶部个人资料卡右侧为 `编辑` 文本按钮。
   - 无重复 `个人信息` 摘要卡；无首页 inline 输入框；无底部保存草稿栏；无按钮遮挡/重叠风险。
   - 首页仅展示 `个人优势`、`工作经历`、`教育经历`、`技能` 卡片和对应编辑/新增入口。
2. `apps/mp/src/pages/resume/edit.vue`
   - 当前为 section 驱动的编辑/新增占位页，覆盖 `basic / advantage / work / education / skills`。
   - 工作经历新增页保留 MVP 字段列表：公司名称、所在行业、在职时间、职位名称、工作内容等。
3. 投递/记录/面试
   - 投递详情页面试动作只在 `pending_confirmation` 展示接受/拒绝按钮，提交中禁用重复点击。
   - 成功后通过 adapter 刷新面试 read 数据并更新记录/详情展示。
   - 记录页只展示求职者侧投递/面试进展，不展示平台线索池状态。
4. 消息/面试
   - 消息页/浮层不接真实消息已读，不伪造已读状态。
   - 面试状态展示沿用九态，不展示 `no_show/爽约/已爽约`。

实际改动：

1. `apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`
   - 将旧“底部 action bar 表单页”守卫更新为当前 MVP 卡片化简历页守卫。
   - 锁住：顶部 `编辑` 文本按钮、无重复个人信息卡、无底部保存栏、无首页输入控件、只保留个人优势/工作/教育/技能卡片、工作/教育新增入口、`+` 居中、页面不直连 API、不展示平台线索池状态和 no-show 口径。
2. `apps/mp/scripts/verify-miniapp-resume-mvp-freeze-source.ts`
   - 新增冻结闸口 source guard，串联扫描简历、投递校验、投递详情、记录页、消息页、面试展示组件和相关 adapter。
   - 锁住页面/组件不直连 API、不拼 `/api/v1`、不展示平台线索池四态、不出现 no-show 口径、面试动作仅 `pending_confirmation` 可见、提交中禁用并刷新数据。
3. `docs/tasks/mp/task-handoff.md`
   - 顶部摘要更新为本轮冻结闸口状态。

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
prisma
根依赖
lockfile
```

### 3. 验证结果

已执行：

```bash
for script in apps/mp/scripts/verify-miniapp-*.ts; do
  if [ "$(basename "$script")" = "verify-miniapp-application-record-source.ts" ]; then
    node "$script"
  else
    node --experimental-strip-types "$script"
  fi
done
```

结果：全部 miniapp source guard 通过，包含本轮新增/更新的：

```text
apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts
apps/mp/scripts/verify-miniapp-resume-mvp-freeze-source.ts
```

继续执行并通过：

```bash
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：通过。`build` / `build:mp-weixin` 仍有 uni 统计 2.0 和 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-03 09:42:56 CST
```

### 4. 风险和后续

P0 阻断：

```text
暂无。
```

非阻断债务：

1. `resume/edit.vue` 仍是 section 驱动的编辑/新增占位页，完整字段级保存 API 接入待后续契约任务。
2. 简历个人优势、工作经历、教育经历、技能的复杂编辑仍需后续接真实保存 DTO 和字段校验。
3. `miniapp-interview-status.ts` 在小程序 adapter 层镜像 shared-kernel 面试九态，当前因 mp 包未直接依赖 shared-kernel；后续可在依赖边界稳定后改为直接消费共享 meta。

## MP-RESUME-EDIT-BOTTOM-ACTION-UX-01 在线简历编辑底部操作区 UX 收口

更新日期：2026-07-02

### 1. 本轮目标

用户验收指出小程序在线简历编辑页底部按钮样式、层级、尺寸、位置、吸底方式和内容遮挡存在明显问题，同时字段内容和布局呈现不稳定。本轮在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP`，从最新 `origin/main` `5f0a819` 新建分支 `fix/mp-resume-edit-bottom-action-ux-20260702`，只修 `apps/mp` 和本 handoff。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增状态机，不接残疾人认证真实流程。
3. 页面不得直接 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。
5. 不批量删除文件。

### 2. 实际改动

1. `apps/mp/src/pages/resume/index.vue`
   - 将“保存基础信息”从基础信息卡片内部提升为页面级固定底部操作区。
   - 按用户截图反馈二次修正底部操作区：移除底部说明文案，改为纯操作栏；操作栏使用不透明 `#ffffff` 背景、顶部分割线、轻阴影、`z-index: 40` 和 `env(safe-area-inset-bottom)`，避免滚动内容文字透出。
   - 底部按钮改为单行布局，普通模式和大字模式都不再堆叠；次按钮固定 `240rpx` / 大字模式 `248rpx`，主按钮占满剩余宽度，按钮同高同字级，普通模式 `88rpx`，大字模式 `96rpx`。
   - 页面内容区新增 `--resume-action-bar-space` 底部预留，普通模式 `152rpx`，大字模式 `172rpx`，避免最后一组字段、说明和校验文案被固定操作区遮挡。
   - 基础信息输入区保留常驻 label，增加姓名/手机号 helper 文案；输入框高度提升到 `96rpx`。
   - 最高学历、工作年限、残疾情况、求职期望、经历与附件改为稳定 label/value 行，长文案可换行，大字模式下自动转纵向排列。
   - 页面文案保持求职者视角：保存后同步姓名和手机号，投递前置仍以接口返回为准。
2. `apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts`
   - 新增 source guard，锁住固定 safe-area action bar、内容底部预留、主次按钮层级、字段 helper 文案、label/value 行、大字模式底部预留。
   - 二次增强 guard，锁住操作栏不透明白底、单行按钮、大字模式不堆成两行、按钮字号和高度一致。
   - 继续禁止简历页直连 API、展示平台线索池状态或 no_show 口径。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-edit-ux-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：通过。`build` / `build:mp-weixin` 仍有 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-02 17:18:04 CST
```

截图：

```text
未生成截图文件。本 worktree 未安装 Playwright/可用浏览器截图依赖；H5 dev server 可启动在 http://localhost:5173/，但在线简历页依赖真实简历 API/登录态，当前只能通过微信开发者工具导入 mp-weixin 预览目录验收页面路径 pages/resume/index。
```

### 4. 风险和后续

1. 本轮只改在线简历页展示和 source guard，不改 API 契约或保存字段含义。
2. 当前在线简历页仍只保存姓名和手机号，其他字段继续由现有简历 API 汇总展示，未新增编辑能力。
3. 需要老梁合入 `main` 后，刷新微信开发者工具导入目录以使用本轮新构建产物。

## MP-HEALTH-GATE-HANDOFF-01 健康闸口收口

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新 `origin/main` / 本地 `main` 新建小程序专属分支，一次接 `MP-PROFILE-PAGE-PRESENTATION-SPLIT-02`、`MP-ACCESSIBILITY-AND-EMPTY-STATE-GUARD-01`、`MP-HEALTH-GATE-HANDOFF-01` 三个健康闸口小任务。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增状态机，不接残疾人认证真实 API。
3. 页面和组件不得直接 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。
5. 不批量删除文件。

### 2. 实际改动

1. `MP-PROFILE-PAGE-PRESENTATION-SPLIT-02`
   - 拆出 `ProfileAccountCard.vue`、`ProfileResumeCard.vue`、`ProfileLargeModeView.vue`。
   - `apps/mp/src/pages/profile/index.vue` 从 381 行降到 105 行，页面继续负责 adapter、导航、状态、toast 和弹窗，展示组件只 render + emit。
2. `MP-ACCESSIBILITY-AND-EMPTY-STATE-GUARD-01`
   - 新增 `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`。
   - guard 覆盖新增拆分组件，以及大字模式、中文加载/空态/错误态说明、页面不直连 API、平台线索池状态隔离、no_show 口径隔离、残疾人认证 pending 边界。
3. `MP-HEALTH-GATE-HANDOFF-01`
   - 本分支已 rebase 到最新 `origin/main` `cddfa6b`。
   - 已重建微信小程序预览目录。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：通过。`build` / `build:mp-weixin` 仍有 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-02 15:50:39 CST
```

### 4. 风险和后续

1. 本轮未改页面视觉、文案口径、业务状态机或真实 API 接入。
2. 残疾人认证仍保持 pending 入口说明，不伪造审核/上传/成功状态。
3. 需要老梁合入 `main` 后，刷新微信开发者工具导入目录以使用本轮新构建产物。

## MP-ACCESSIBILITY-AND-EMPTY-STATE-GUARD-01 可访问性与空态 guard

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在 `MP-PROFILE-PAGE-PRESENTATION-SPLIT-02` 后补或增强小程序 source guard，锁住大字模式、文字说明、空态/错误态中文说明、页面不直连 API 的边界，并覆盖新增拆分组件。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不做大范围视觉改造，不改业务状态机。
3. 页面和组件不得直接 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。
5. 不伪造残疾人认证 endpoint、权限、材料 URL、审核动作或成功状态。

### 2. 实际改动

1. `apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts`
   - 新增 source guard，递归扫描 `apps/mp/src/pages` 和 `apps/mp/src/components`。
   - 校验 `RuntimeState` 同时渲染标题/说明，并保留 empty/error 可见分支。
   - 校验 `RuntimeMockPanel`、记录页、职位详情、简历页、消息页、投递详情和面试展示组件保留中文加载/空态/失败说明。
   - 校验 Profile 大字模式、求职者快捷入口和残疾人认证 pending 说明仍存在。
   - 校验页面/组件不直连 API、不展示平台线索池状态、不出现爽约口径、不伪造残疾人认证审核/成功状态。
   - 消息真实 API 边界由 `message-adapter.ts` 检查，保持页面只展示加载和 adapter notice。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-accessibility-empty-state-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。

### 4. 风险和后续

1. 本刀只新增 source guard，不改页面视觉、交互或 adapter 行为。
2. 本刀暂未重建 `build:mp-weixin`，整包收口 `MP-HEALTH-GATE-HANDOFF-01` 前统一跑完整验证并重建预览目录。
3. guard 对残疾人认证成功/审核态做小程序侧禁用检查，但允许普通企业认证文案继续存在，避免误伤职位卡片展示。

## MP-PROFILE-PAGE-PRESENTATION-SPLIT-02 Profile 展示拆分续刀

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新 `origin/main` / 本地 `main` 切分支 `refactor/mp-profile-accessibility-health-20260702`，继续巡查 `apps/mp/src/pages/profile` 和我的页相关大组件，做展示组件拆分。页面保留 adapter/导航/状态，组件只做展示和 emit。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增状态机，不接残疾人认证真实 API。
3. 页面不得直连 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。
5. 不批量删除文件。

### 2. 实际改动

1. `apps/mp/src/components/profile/ProfileAccountCard.vue`
   - 承接普通模式头像、姓名、实名/残疾人认证 pending badge 展示。
2. `apps/mp/src/components/profile/ProfileResumeCard.vue`
   - 承接普通模式简历完整度、进度条和说明文案。
3. `apps/mp/src/components/profile/ProfileLargeModeView.vue`
   - 承接大字模式账户卡、投递记录/面试通知快捷入口、残疾人认证入口、常用功能列表和大字模式开关。
   - 只 emit `actionTap`、`certificationTap`、`largeTextTap`、`toggleLargeText`，导航和开关仍由页面处理。
4. `apps/mp/src/pages/profile/index.vue`
   - 保留 `profile-adapter`、`runMockNavigation`、`useLargeText`、toast、弹层状态。
   - 行数从 381 行降到 105 行。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
```

结果：通过。

### 4. 风险和后续

1. 本刀只做展示拆分，未改主 tab、消息入口、残疾人认证入口文案或导航逻辑。
2. 本刀未跑 `build:mp-weixin`，整包收口前统一跑完整验证并重建预览目录。
3. 下一刀补可访问性/空态 source guard，覆盖新增拆分组件。

## MP-RECORDS-PAGE-COMPONENT-SPLIT-01 记录页组件拆分

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `refactor/mp-page-presentation-split-20260702`，继续拆 `apps/mp/src/pages/records/index.vue`。本刀只做展示组件化，不改记录 adapter、不改页面行为、不改业务状态机。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 页面不得直连 `uni.request` 或拼 `/api/v1`。
3. 小程序不得展示平台线索池状态，不得引入 `no_show/爽约/已爽约`。
4. 不接残疾人认证真实 API，不伪造 endpoint、权限码、材料 URL 或审核动作。

### 2. 实际改动

1. `apps/mp/src/components/records/RecordTabs.vue`
   - 承接记录页 tab 展示和大字模式 tab 样式。
2. `apps/mp/src/components/records/RecordDateFilter.vue`
   - 承接“日期范围：近 30 天 / 更改”筛选摘要展示。
3. `apps/mp/src/components/records/RecordNotice.vue`
   - 承接记录页加载中和 fallback 通知文案，保留“不会伪造接受或拒绝结果”说明。
4. `apps/mp/src/components/records/RecordCard.vue`
   - 承接投递记录、浏览记录、面试记录三类卡片展示。
   - 面试状态仍消费 adapter 映射后的 `interview.statusView`，不在组件内自造状态。
5. `apps/mp/src/pages/records/index.vue`
   - 保留数据刷新、runtime mock、导航和 adapter 调用。
   - 行数从 386 行降到 180 行。
6. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - guard 同步组件化边界：记录页必须渲染 `RecordCard`，记录卡片必须展示 adapter-mapped 面试状态 label/description；继续禁止平台线索池状态和爽约口径。

### 3. 验证结果

已执行：

```bash
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。

Commit：`d5024c2 refactor(mp): split application detail presentation`。

整包收口验证已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：通过。`build` / `build:mp-weixin` 仍有 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-02 15:33:26 CST
```

Commit：`5053af8 refactor(mp): split jobs page presentation components`。

Commit：`1185973 refactor(mp): split records page presentation components`。

### 4. 风险和后续

1. 本刀未改记录数据来源、刷新策略或导航目标。
2. 本刀未跑 `build:mp-weixin`，整包收口前统一跑完整验证并重建预览目录。
3. 后续继续拆 `jobs/index.vue` 和 `applications/detail.vue`。

## MP-JOBS-PAGE-COMPONENT-SPLIT-01 职位页组件拆分

更新日期：2026-07-02

### 1. 本轮目标

拆 `apps/mp/src/pages/jobs/index.vue` 的筛选区、职位列表展示和加载/空状态组合。只做展示组件化，不改职位 API adapter，不改薪资文案口径。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不改职位数据 adapter，不改薪资范围/面议展示。
3. 页面不得直连 `uni.request` 或拼 `/api/v1`。
4. 不接残疾人认证真实 API。

### 2. 实际改动

1. `apps/mp/src/components/jobs/JobHomeFilters.vue`
   - 承接求职期望横滑、添加/搜索入口、快捷筛选、城市和筛选 chip。
   - 继续使用 `pages/jobs/job-view.ts` 的 aria、toast 和筛选数量 helper。
2. `apps/mp/src/components/jobs/JobListSection.vue`
   - 承接职位列表和 `RuntimeState` 展示，继续复用原 `JobCard`。
3. `apps/mp/src/pages/jobs/index.vue`
   - 保留 `job-adapter` 数据加载、runtime mock 状态和跳转逻辑。
   - 行数从 369 行降到 80 行。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。

### 4. 风险和后续

1. `JobCard.vue` 未改，薪资范围展示仍由原组件渲染。
2. 本刀未跑 `build:mp-weixin`，整包收口前统一跑完整验证并重建预览目录。
3. 后续继续拆 `applications/detail.vue`。

## MP-APPLICATION-DETAIL-PRESENTATION-SPLIT-01 投递详情展示拆分

更新日期：2026-07-02

### 1. 本轮目标

拆 `apps/mp/src/pages/applications/detail.vue` 的投递详情展示块和面试动作展示块。动作仍通过 adapter；不改状态机。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不改面试状态机，不新增/删除状态枚举。
3. 页面不得直连 `uni.request` 或拼 action API。
4. 不假造消息已读，不展示平台线索池状态，不出现 `no_show/爽约/已爽约`。

### 2. 实际改动

1. `apps/mp/src/components/applications/ApplicationSummaryCard.vue`
   - 承接投递摘要、职位、企业、薪资和投递状态展示。
2. `apps/mp/src/components/applications/ApplicationTimeline.vue`
   - 承接进度时间线展示。
3. `apps/mp/src/components/applications/ApplicationInterviewSection.vue`
   - 承接面试状态、时间/方式/地点/联系人、接受/拒绝按钮、提交中说明、空面试进展。
   - 按钮只 emit `accept/reject/refresh`，真实动作仍由页面 handler 调用 `interview-adapter`。
   - `pending_confirmation` 才展示接受/拒绝按钮。
4. `apps/mp/src/components/applications/ApplicationResumeSnapshot.vue`
   - 承接简历快照展示和查看入口事件。
5. `apps/mp/src/pages/applications/detail.vue`
   - 保留路由读取、详情刷新、fallback、提交动作和 adapter 调用。
   - 行数从 345 行降到 130 行。
6. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - guard 同步组件化边界：详情页必须渲染面试组件，面试组件必须守住 `pending_confirmation`、提交中文案、刷新说明；页面仍不得拼 action API。
7. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - guard 同步组件化边界：投递详情的面试状态展示检查迁到 `ApplicationInterviewSection`。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。

### 4. 风险和后续

1. 本刀只做展示拆分，未改 `acceptInterviewInvitation/rejectInterviewInvitation` adapter 调用。
2. 本轮改了小程序运行时代码并已重新生成微信预览目录；微信开发者工具需要刷新或重新导入上述目录。
3. 本轮未做截图回归；由 source guard、lint/typecheck/build 和 mp-weixin 构建兜底。

## MP-ADAPTER-COMPAT-FACADE-CLEANUP-01 兼容 facade 收口

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `refactor/mp-adapter-compat-facade-cleanup-20260702`，在页面、组件、composables 已无 `@/adapters/mp-adapter` 直接依赖后，明确 `apps/mp/src/adapters/mp-adapter.ts` 只作为短期兼容 facade/re-export 层。

公共底座判断：

1. 本轮只改小程序 adapter 出口注释和 source guard，不新增/修改状态、DTO、权限、流程、字典或共享契约。
2. 不需要改 shared-kernel/API/公共底座文档。
3. 继续通过 source guard 守住页面不直连 API、不展示平台线索池状态、不出现 `no_show/爽约/已爽约`。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不删除 `mp-adapter.ts` 兼容出口，不改页面 import。
3. 不改页面视觉、不改文案、不改业务状态。
4. 不接残疾人认证真实 API，不伪造 endpoint、权限码、材料 URL 或审核动作。

### 2. 实际改动

1. `apps/mp/src/adapters/mp-adapter.ts`
   - 补充兼容 facade 注释，明确新页面、组件和 composables 应直接导入业务 adapter。
   - 文件保持 37 行，只保留从 `application-adapter`、`interview-adapter`、`job-adapter`、`message-adapter`、`profile-adapter`、`resume-adapter` 的 re-export。
2. `apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`
   - 新增递归扫描 `src/pages`、`src/components`、`src/composables` 的 source guard。
   - 页面、组件、composables 全量禁止导入 `@/adapters/mp-adapter`。
   - `mp-adapter.ts` 禁止出现 `import`、函数/变量实现、`uni.request`、`mpRequest`、`/api/v1`、残疾人认证真实逻辑、平台线索池状态和 `no_show/爽约/已爽约`。

### 3. 验证计划

本刀提交前已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。Commit：`9ddf2a2 refactor(mp): tighten adapter compatibility facade`。

整包收口前继续执行所有 miniapp source guard、`build`、`build:mp-weixin` 并更新预览目录生成时间。

### 4. 风险和后续

1. `mp-adapter.ts` 仍保留兼容出口，供历史代码或外部未迁调用过渡；本刀不删除。
2. 若后续仍发现非页面层导入兼容出口，需要单独评估是否迁到业务 adapter。
3. Profile 页面 700+ 行拆分留给 `MP-PROFILE-PAGE-COMPONENT-SPLIT-01`。

## MP-PROFILE-PAGE-COMPONENT-SPLIT-01 我的页组件拆分

更新日期：2026-07-02

### 1. 本轮目标

在不改变页面展示、交互、文案和业务边界的前提下，拆分 `apps/mp/src/pages/profile/index.vue` 这个 700+ 行页面，优先抽取残疾人认证入口、常用功能、设置和大字模式开关等纯展示块。

边界：

1. 不接残疾人认证真实 API，不新增认证 DTO、endpoint、权限码、材料 URL 或审核动作。
2. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
3. 不改页面视觉、不改文案、不改业务状态。
4. 页面继续只消费 `profile-adapter` 输出和 `mp-navigation`，不直连请求。

### 2. 实际改动

1. `apps/mp/src/components/profile/ProfileCertificationEntry.vue`
   - 承接“残疾人认证待接入”入口展示，继续渲染说明、pending 文案、warning badge 和辅助阅读 `aria-label`。
2. `apps/mp/src/components/profile/ProfileActionGrid.vue`
   - 承接普通模式“常用功能”四宫格和原有图标 CSS。
3. `apps/mp/src/components/profile/ProfileLargeTextSwitch.vue`
   - 承接普通/大字模式共用的大字模式开关。
4. `apps/mp/src/components/profile/ProfileSettingsList.vue`
   - 承接普通模式设置列表，事件继续回传页面处理。
5. `apps/mp/src/pages/profile/profile-view.ts`
   - 把大字模式常用功能右侧展示值从模板三元表达式抽为 page-local helper。
6. `apps/mp/src/pages/profile/index.vue`
   - 保留数据获取、导航、toast 和弹层状态；模板改为组合上述组件。
   - 行数从 732 行降到 381 行。
7. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - guard 同步组件化边界：页面必须渲染认证入口组件，认证组件必须渲染 description、pendingCopy、warning tone 和辅助阅读文案。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。

Commit：`5fdfa7f refactor(mp): split profile page presentation blocks`。

### 4. 风险和后续

1. 本刀未做截图回归；靠 Vue typecheck、lint 和 source guard 确认结构边界，整包收口前会跑完整构建并重建预览目录。
2. Profile 仍保留账户卡、简历完整度、大字模式快捷卡等局部模板，后续可继续拆，但本刀不扩大范围。
3. 残疾人认证仍只保持 pending 入口，不接真实 API。

## MP-RECORDS-JOBS-PAGE-LIGHT-CLEANUP-01 记录/职位/详情页轻清理

更新日期：2026-07-02

### 1. 本轮目标

巡查 `records/index.vue`、`jobs/index.vue`、`applications/detail.vue`，只做低风险配置/展示 helper 抽取，保持 adapter 边界，不改业务状态机。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不改页面视觉、不改文案、不改业务状态。
3. 页面不得直连 `uni.request` 或拼 `/api/v1`。
4. 不展示平台线索池状态，不引入 `no_show/爽约/已爽约`。

### 2. 实际改动

1. `apps/mp/src/pages/records/record-view.ts`
   - 抽出 `recordTabs`、`RecordTab`、`getApplicationDetailUrl`。
   - `records/index.vue` 继续通过 `application-adapter` 读记录，通过 `uni.navigateTo` 跳小程序页面，不拼 API。
2. `apps/mp/src/pages/jobs/job-view.ts`
   - 抽出 `quickFilters`、求职期望 aria 文案、排序 toast 文案、筛选数量展示 helper。
   - `jobs/index.vue` 继续通过 `job-adapter` 读职位数据。
3. `apps/mp/src/pages/applications/application-detail-view.ts`
   - 抽出面试接受/拒绝按钮文案和提交中文案 helper。
   - `applications/detail.vue` 继续通过 `application-adapter` 和 `interview-adapter` 读详情/提交动作，不直连接口。
4. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - guard 同步 helper 边界：详情页必须调用提交中文案 helper，helper 必须保留“正在提交接受反馈/正在提交拒绝反馈”。

页面行数变化：

```text
records/index.vue: 385 -> 386，新增 record-view.ts 7 行
jobs/index.vue: 363 -> 369，新增 job-view.ts 15 行
applications/detail.vue: 340 -> 345，新增 application-detail-view.ts 13 行
profile/index.vue: 732 -> 381（上一刀完成）
```

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：通过。

Commit：`e637de2 refactor(mp): extract light page view helpers`。

整包收口验证已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：通过。`build` / `build:mp-weixin` 仍有 Sass legacy JS API deprecation warning，未阻断。

微信预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

生成时间：

```text
2026-07-02 15:07:24 CST
```

### 4. 风险和后续

1. 本刀只抽 page-local helper，未拆记录卡片/职位筛选条/面试进展区组件，避免一次性扩大 diff。
2. 本轮改了小程序运行时代码并已重新生成微信预览目录；微信开发者工具需要刷新或重新导入上述目录。
3. 后续若继续拆记录卡片或职位筛选条，建议单独任务并配套 guard。

## MP-APPLICATION-PAGES-IMPORTS-TO-BUSINESS-ADAPTERS-01 投递链路页面导入迁移

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `refactor/mp-application-page-imports-business-adapters-20260702`，把剩余投递/记录/详情/检查等小程序投递链路页面从 `@/adapters/mp-adapter` 兼容出口迁到对应业务 adapter/facade。

公共底座判断：

1. 本轮只改小程序页面 import 依赖方向，不新增/修改状态、DTO、权限、流程、字典或共享契约。
2. 不需要改 shared-kernel/API/公共底座文档。
3. 继续通过 source guard 守住页面不直连 API、不展示平台线索池状态、不出现 `no_show/爽约/已爽约`。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不删除 `mp-adapter.ts` 兼容出口。
3. 不改页面视觉、不改文案、不改业务状态。
4. 不接残疾人认证真实 API，不伪造 endpoint、权限码、材料 URL 或审核动作。

### 2. 实际改动

开工时剩余 `@/adapters/mp-adapter` 直接依赖：

```text
apps/mp/src/pages/records/index.vue
apps/mp/src/pages/applications/check.vue
apps/mp/src/pages/applications/detail.vue
```

本轮迁移：

1. `apps/mp/src/pages/applications/check.vue`
   - `createApplication`、`getApplicationCheckData`、`loadApplicationCheckData`、`precheckApplication` 改从 `@/adapters/application-adapter` 导入。
2. `apps/mp/src/pages/records/index.vue`
   - `getRecordData`、`loadRecordDataWithState` 改从 `@/adapters/application-adapter` 导入。
3. `apps/mp/src/pages/applications/detail.vue`
   - `getApplicationDetail`、`loadApplicationDetailWithState` 改从 `@/adapters/application-adapter` 导入。
   - `acceptInterviewInvitation`、`rejectInterviewInvitation` 改从 `@/adapters/interview-adapter` 导入。
4. `apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`
   - 将投递检查页、记录页、投递详情页纳入已迁页面检查。
   - 增加投递链路页面必须直接依赖 `application-adapter` / `interview-adapter` 的断言。
   - 已迁页面继续禁止反向导入 `@/adapters/mp-adapter`。

迁移后复查：

```bash
rg "@/adapters/mp-adapter" apps/mp/src/pages apps/mp/src/components apps/mp/src/composables
```

结果为空，页面、组件和 composables 已无 `mp-adapter` 直接依赖。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 所有 miniapp source guard 通过。
2. `pnpm --filter @nuanyi/mp lint` 通过。
3. `pnpm --filter @nuanyi/mp typecheck` 通过。
4. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
5. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
6. `git diff --check` 通过。

### 4. 服务和预览目录

本轮改了页面 import 并重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 14:40:45 CST
```

本轮未启动长期 dev server；微信开发者工具需要刷新或重新导入上述目录，才能使用本分支产物验收。

### 5. 风险和后续

1. `mp-adapter.ts` 兼容出口仍保留，供历史导入和后续过渡使用；本轮不删除。
2. 页面、组件、composables 已无 `@/adapters/mp-adapter` 直接导入；后续可评估是否进一步收缩兼容出口，但需要单独任务和 guard。
3. 本轮只改 import，不改页面运行逻辑。
4. 残疾人认证仍只保持 pending 入口，不接真实 API。

## MP-PAGE-IMPORTS-TO-BUSINESS-ADAPTERS-01 页面导入迁移

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `refactor/mp-page-imports-business-adapters-20260702`，逐步把低风险页面从兼容 `mp-adapter.ts` 迁到对应业务 adapter，减少兼容出口长期压力。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不删除 `mp-adapter.ts` 兼容出口。
3. 不改页面视觉、不改文案、不改业务状态。
4. 不接残疾人认证真实 API。
5. 不迁复杂投递详情/面试动作页面，留下一刀处理。

### 2. 实际改动

1. `apps/mp/src/pages/jobs/index.vue`
   - `getJobHomeData` / `loadJobHomeData` 改从 `@/adapters/job-adapter` 导入。
2. `apps/mp/src/pages/jobs/detail.vue`
   - `getJobDetail` / `loadJobDetail` 改从 `@/adapters/job-adapter` 导入。
3. `apps/mp/src/pages/messages/index.vue`
   - `getMessages` / `loadMessagesWithState` 改从 `@/adapters/message-adapter` 导入。
4. `apps/mp/src/pages/profile/index.vue`
   - `getProfileOverview` 改从 `@/adapters/profile-adapter` 导入。
5. `apps/mp/src/pages/resume/index.vue`
   - `loadCurrentResume` / `saveCurrentResume` 改从 `@/adapters/resume-adapter` 导入。
6. `apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`
   - 增加已迁页面必须从业务 adapter 导入的检查。
   - 继续禁止页面 `uni.request`、拼真实 miniapp API、展示平台线索池状态或 `no_show/爽约/已爽约`。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-adapter-facade-source` 通过。
2. `verify-miniapp-job-api-source` 通过。
3. `verify-miniapp-interview-message-source` 通过。
4. `verify-miniapp-resume-api-source` 通过。
5. `verify-miniapp-request-boundary` 通过。
6. `verify-miniapp-disability-cert-entry-source` 通过。
7. `verify-miniapp-interview-read-api-source` 通过。
8. `verify-miniapp-interview-actions-source` 通过。
9. `verify-miniapp-application-record-source` 通过。
10. `pnpm --filter @nuanyi/mp lint` 通过。
11. `pnpm --filter @nuanyi/mp typecheck` 通过。
12. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
13. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
14. `git diff --check` 通过。

### 4. 服务和预览目录

本轮改了页面 import 并重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 14:29:05 CST
```

本轮未启动长期 dev server；微信开发者工具需要刷新或重新导入上述目录，才能使用本分支产物验收。

### 5. 风险和后续

1. 投递检查页、记录页、投递详情页仍从 `mp-adapter.ts` 导入，后续可按应用/面试动作链路单独迁移。
2. `mp-adapter.ts` 兼容出口保留，避免旧页面导入断裂。
3. 本轮只改 import，不改页面运行逻辑；若后续删除兼容出口，需要先完成剩余页面迁移并更新 source guard。
4. 残疾人认证仍只保持 pending 入口，不接真实 API。

## MP-INTERVIEW-RESUME-ADAPTER-FACADE-01 面试和简历 facade 拆分

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `refactor/mp-interview-resume-adapter-facade-20260702`，继续小程序 adapter 健康闸口：把上一刀仍留在 `mp-adapter.ts` 的面试接受/拒绝动作和当前简历读写入口拆到业务 facade。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增/删除状态枚举，不改业务状态，不展示平台线索池状态。
3. 不出现 `no_show/爽约/已爽约`。
4. 不改页面视觉，不迁页面导入，不大拆 `profile/index.vue`。
5. 不接残疾人认证真实 API，不上传材料，不展示审核进度。

### 2. 实际改动

1. `apps/mp/src/adapters/interview-adapter.ts`
   - 承接 `InterviewActionResultViewModel`、`acceptInterviewInvitation`、`rejectInterviewInvitation` 和内部 `submitInterviewAction`。
   - 保持原有动作后 `fetchMiniappInterviewDetail` + `mergeInterviewRecordsFromApi([detailInterview])` 刷新策略。
   - 失败仍返回安全中文 fallback，不伪造接受/拒绝成功。
2. `apps/mp/src/adapters/resume-adapter.ts`
   - 承接 `loadCurrentResume` / `saveCurrentResume`，继续走 `miniapp-resume-api`。
3. `apps/mp/src/adapters/mp-adapter.ts`
   - 进一步瘦身为兼容 re-export 出口：继续导出 job/application/interview/message/profile/resume facade。
   - 页面导入保持 `@/adapters/mp-adapter`，避免本轮扩散到页面。
4. Source guard
   - `verify-miniapp-adapter-facade-source.ts` 增加 `interview-adapter.ts`、`resume-adapter.ts` 文件存在、re-export 和职责检查。
   - `verify-miniapp-interview-actions-source.ts` 改为检查 `interview-adapter.ts` 的动作后刷新逻辑，同时保留 `mp-adapter.ts` 兼容导出检查。
   - `verify-miniapp-resume-api-source.ts` 增加 `resume-adapter.ts` 当前简历读写 facade 检查。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-adapter-facade-source` 通过。
2. `verify-miniapp-interview-actions-source` 通过。
3. `verify-miniapp-resume-api-source` 通过。
4. `verify-miniapp-request-boundary` 通过。
5. `verify-miniapp-disability-cert-entry-source` 通过。
6. `verify-miniapp-interview-read-api-source` 通过。
7. `verify-miniapp-interview-message-source` 通过。
8. `verify-miniapp-application-record-source` 通过。
9. `pnpm --filter @nuanyi/mp lint` 通过。
10. `pnpm --filter @nuanyi/mp typecheck` 通过。
11. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
12. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
13. `git diff --check` 通过。

### 4. 服务和预览目录

本轮改了运行时代码并重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 14:22:09 CST
```

本轮未启动长期 dev server；微信开发者工具需要刷新或重新导入上述目录，才能使用本分支产物验收。

### 5. 风险和后续

1. 本轮页面仍从 `mp-adapter.ts` 导入，后续可逐页迁到业务 adapter。
2. `mp-adapter.ts` 已基本成为兼容 re-export 出口；未来 `disability-certification-adapter.ts` 仍需等 API/shared-kernel 契约后再接入。
3. `profile/index.vue` 尚未拆组件；后续应先迁页面导入到 `profile-adapter.ts`，再拆 UI 子组件。
4. 残疾人认证仍只保持 pending 入口，不接真实 API。

## MP-ADAPTER-FACADE-FIRST-SPLIT-01 adapter facade 第一刀拆分

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `refactor/mp-adapter-facade-first-split-20260702`，兑现 `MP-ADAPTER-SPLIT-SPEC-01` 的第一步：先做低风险 adapter facade 拆分，不迁页面、不改视觉、不接残疾人认证真实 API。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增/删除状态枚举，不改业务状态，不展示平台线索池状态。
3. 不出现 `no_show/爽约/已爽约`。
4. 不大拆 `profile/index.vue`，本轮只拆 adapter facade。
5. 残疾人认证仍保持 pending 边界，不新增真实 API、不上传材料、不展示审核进度。
6. 页面导入路径暂不迁移，继续通过 `mp-adapter.ts` 兼容出口，避免一次性大改页面。

### 2. 实际改动

1. `apps/mp/src/adapters/job-adapter.ts`
   - 承接职位首页/详情数据、职位 API fallback 和职位发布过滤。
2. `apps/mp/src/adapters/application-adapter.ts`
   - 承接投递 precheck/create、投递检查数据、记录中心数据、投递详情和面试 read 合并。
3. `apps/mp/src/adapters/message-adapter.ts`
   - 承接消息列表、面试通知 read 数据合并和消息 fallback。
4. `apps/mp/src/adapters/profile-adapter.ts`
   - 承接“我的”页 overview view model。
5. `apps/mp/src/adapters/mp-adapter.ts`
   - 改为兼容 facade：re-export job/application/message/profile facade，保留面试接受/拒绝动作和简历读写入口。
   - 页面导入不变，避免本刀扩散到页面视觉和交互。
6. Source guard
   - 新增 `apps/mp/scripts/verify-miniapp-adapter-facade-source.ts`，校验 facade 文件存在、`mp-adapter.ts` re-export、页面不直连 API、facade 不展示平台线索池状态和 no_show 文案。
   - 更新 `verify-miniapp-job-api-source.ts`、`verify-miniapp-interview-message-source.ts`、`verify-miniapp-interview-read-api-source.ts`，让 guard 同步检查新业务 adapter 源。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-adapter-facade-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-adapter-facade-source` 通过。
2. `verify-miniapp-request-boundary` 通过。
3. `verify-miniapp-disability-cert-entry-source` 通过。
4. `verify-miniapp-job-api-source` 通过。
5. `verify-miniapp-interview-message-source` 通过。
6. `verify-miniapp-interview-read-api-source` 通过。
7. `verify-miniapp-application-api-source` 通过。
8. `verify-miniapp-application-api-mapper` 通过。
9. `verify-miniapp-application-record-source` 通过。
10. `verify-miniapp-interview-actions-source` 通过。
11. `pnpm --filter @nuanyi/mp lint` 通过。
12. `pnpm --filter @nuanyi/mp typecheck` 通过。
13. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
14. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
15. `git diff --check` 通过。

### 4. 服务和预览目录

本轮改了运行时代码并重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 14:00:30 CST
```

本轮未启动长期 dev server；微信开发者工具需要刷新或重新导入上述目录，才能使用本分支产物验收。

### 5. 风险和后续

1. 本轮页面仍从 `mp-adapter.ts` 导入，后续可逐页迁到业务 adapter，降低一次性冲突风险。
2. `interview-adapter.ts`、`resume-adapter.ts` 和未来 `disability-certification-adapter.ts` 尚未拆出；面试动作和简历读写暂留 `mp-adapter.ts` 兼容出口。
3. 残疾人认证仍只保持 pending 入口，不接真实 API；真实接入需等待 API/shared-kernel 契约。
4. 后续拆 `profile/index.vue` 子组件前，应先把页面导入从 `mp-adapter.ts` 迁到 `profile-adapter.ts`，再做 UI 组件拆分。

## MP-ADAPTER-SPLIT-SPEC-01 adapter/profile 拆分规格

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `docs/mp-adapter-split-spec-20260702`，只做小程序端 adapter/profile 可维护性债的规格收口。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不新增/删除状态枚举，不改业务状态，不展示平台线索池状态。
3. 不做大规模组件拆分，不改页面视觉。
4. 不接残疾人认证真实 API，不上传材料，不展示审核进度或真实认证成功。
5. 页面仍不得直接 `uni.request` 或拼真实 endpoint。

### 2. 实际改动

1. `docs/tasks/mp/mp-adapter-split-spec.md`
   - 记录 `mp-adapter.ts` 后续拆分为 `job-adapter`、`application-adapter`、`interview-adapter`、`message-adapter`、`profile-adapter`、未来 `disability-certification-adapter` 的职责边界。
   - 明确 API 调用、DTO mapper、fixture/fallback、轻量缓存允许留在 adapter 层；`uni.request`、endpoint、状态机、错误码翻译、平台线索池状态和残疾人认证真实材料/审核逻辑禁止进入页面。
   - 明确残疾人认证真实接入必须等待 API/shared-kernel 契约，后续落在 `disability-certification-adapter.ts`，`profile/index.vue` 只消费 view model。
   - 明确迁移顺序：先规格和 guard，后抽 adapter facade，再逐步拆 `profile/index.vue` 子组件。
2. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 将 `mp-adapter.ts` 纳入残疾人认证边界检查。
   - 增加 guard，禁止 `mp-adapter.ts` 继续长出残疾人认证真实 API 逻辑、材料 URL 字段或上传/保存函数。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
git diff --check
```

结果：

1. `verify-miniapp-disability-cert-entry-source` 通过。
2. `verify-miniapp-request-boundary` 通过。
3. `pnpm --filter @nuanyi/mp lint` 通过。
4. `pnpm --filter @nuanyi/mp typecheck` 通过。
5. `git diff --check` 通过。

### 4. 服务和预览目录

本轮只改规格文档和 source guard，不改运行时代码、页面、样式、路由或构建配置；无需重启服务，也无需重新生成微信小程序预览目录。

当前沿用主线最近可用预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 5. 风险和后续

1. 本轮只立规格，不实际拆分 `mp-adapter.ts` 或 `profile/index.vue`；维护性收益需要后续 adapter facade 和组件拆分任务兑现。
2. 残疾人认证真实接入仍等待 API/shared-kernel 明确状态枚举、DTO、材料访问、审核结果、驳回原因、重新提交规则、隐私脱敏和错误码。
3. 后续拆分必须保持页面不直连请求、不展示平台线索池状态、不引入 `no_show/爽约/已爽约`，并继续通过 source guard。

2026-07-01 本轮从本地 `main` 切出 `feat/mp-resume-current-main-20260701` 后检查发现，当前 `main` 的 `apps/mp` 只跟踪以下文件：

```text
apps/mp/env.d.ts
apps/mp/package.json
apps/mp/src/App.vue
apps/mp/tsconfig.json
```

`apps/mp/package.json` 当前仍是初始化占位脚本：

```text
lint: echo 'Mini program lint rules will be enabled after uni-app CLI integration.'
build: echo 'Mini program build pipeline will be added after base initialization.'
typecheck: vue-tsc --noEmit
```

当前 `main` 没有 `apps/mp/src/adapters`、`apps/mp/src/pages`、`pages.json`、`manifest.json`、`miniapp-resume-api.ts`、`miniapp-resume-mapper.ts` 或可生成微信小程序产物的 `build:mp-weixin` 脚本。因此不能在本轮“只做最小 resume adapter/page 接入”的边界内接入 `GET/PUT /api/v1/miniapp/resume/current`。

本长期工位里存在 `apps/mp/dist/build/mp-weixin` 和 `apps/mp/dist/build/h5`，但它们是上一刀 `MP-LONG-STATION-PREVIEW-BASELINE-01` 在旧小程序基线提交上生成的 ignored 本地产物；切到当前 `main` 后这些产物不属于 git 跟踪文件，也不能作为当前 `main` 可构建的证据。

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 当前 `main` 小程序工程不完整 | 本轮不迁移旧整套工程，只记录阻断；需要老梁先把小程序 P0 基线以可审切片集成到 `main`。 |
| 旧简历切片依赖旧工程 | 不 cherry-pick `e4e5182/3e687d6/9063130`；这些提交会带来大量旧页面、adapter、fixture 依赖和冲突。 |
| 本地 `dist` 容易误导验收 | 当前 `dist` 是 ignored 旧产物；只有本分支重新跑出 `build:mp-weixin` 后才能作为微信开发者工具导入目录。 |
| shared-kernel/API 简历契约已在 `main` | 小程序接入必须等小程序工程基线进入 `main` 后，从 adapter 消费 `MiniappResumeDto.completion`，不在页面本地发明完成度状态。 |
| 平台线索池状态误入小程序 | 待分配/待跟进/跟进中/已完单是平台客服运营后台状态；小程序后续只展示求职者自己的投递成功、简历匹配状态和面试进展。 |
| 根 lockfile / workspace 构建审批变更 | 本轮恢复 uni-app 依赖后必须更新根 `pnpm-lock.yaml`；`pnpm-workspace.yaml` 新增三项 build script 审批 false，避免 pnpm 11 阻断非必要 install scripts。 |

## MP-APPLICATION-INTERVIEW-ACCEPTANCE-UX-POLISH-01 投递面试接受拒绝验收体验 polish

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `fix/mp-application-interview-acceptance-ux-polish-20260702`，只做小程序投递记录、投递详情、面试进展、接受/拒绝动作的端内验收体验 polish。

边界：

1. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
2. 不展示平台线索池状态：待分配、待跟进、跟进中、已完单。
3. 不出现 `no_show/爽约/已爽约`。
4. 不假造消息已读、面试接受/拒绝成功或认证成功。
5. 不上传残疾人认证材料、不展示审核进度、不新增真实认证 DTO。
6. 页面不得直接 `uni.request` 或拼真实 endpoint，必须走 adapter。

### 2. 实际改动

1. `apps/mp/src/pages/applications/detail.vue`
   - 在 `pending_confirmation` 接受/拒绝提交中增加文字说明：正在提交接受/拒绝反馈。
   - 说明提交完成后会自动刷新面试进展和记录页展示，并继续禁用按钮防重复。
   - 仍只在 adapter action 返回 API 成功后刷新详情；失败只展示安全中文 fallback，不伪造状态。
2. `apps/mp/src/pages/records/index.vue`
   - 记录页同步加载态补充说明：同步完成后会更新投递记录和面试 tab，不展示平台线索处理状态。
   - 记录页失败态补充说明：先保留本地可用记录，不会伪造接受或拒绝结果。
3. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 增强 guard：校验动作提交中文案、动作后刷新范围、按钮防重复保持到刷新完成、不直连 action API、不假造消息已读、不出现平台线索池状态和 no_show 口径。
4. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 增强 guard：校验记录页 onShow 刷新、加载态刷新范围说明、安全 fallback 文案、投递/面试状态展示仍由 adapter 映射。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-interview-actions-source` 通过。
2. `verify-miniapp-application-record-source` 通过。
3. `verify-miniapp-disability-cert-entry-source` 通过。
4. `verify-miniapp-request-boundary` 通过。
5. `pnpm --filter @nuanyi/mp lint` 通过。
6. `pnpm --filter @nuanyi/mp typecheck` 通过。
7. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
8. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
9. `git diff --check` 通过。

### 4. 预览目录

本轮已重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 13:18:09 CST
```

微信开发者工具需要刷新或重新导入该目录，才能看到投递详情页动作提交说明和记录页刷新/失败态文案。

### 5. 风险和后续

1. 本轮只做端内验收 UX polish，不改真实面试 action/read API。
2. 接受/拒绝动作仍依赖现有 adapter 调用和真实登录态；API 不可用时只展示安全中文 fallback。
3. 本轮未做残疾人认证真实接入，仍保持 pending 边界。
4. 本轮未触碰 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。

## MP-DISABILITY-CERT-ENTRY-UX-POLISH-01 残疾人认证入口 UX polish

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `fix/mp-disability-cert-entry-ux-polish-20260702`，在已有 pending 契约边界内优化小程序“我的”页残疾人认证入口、说明文案、无障碍文字和 source guard。

边界：

1. 不上传材料，不接真实 API，不新增真实 DTO/状态。
2. 不展示审核中、审核通过、审核驳回、认证成功或上传成功。
3. 不展示平台审核内部状态或平台线索池状态。
4. 不直接 `uni.request`，不拼认证 endpoint，不写死材料 URL。
5. 文案必须清楚说明“待平台接口支持/待接入”，并保留大字模式和文字说明，不能只靠颜色表达。

### 2. 实际改动

1. `apps/mp/src/types/models.ts`
   - `ProfileOverview` 新增 `disabilityCertificationEntry` view model，仅承载小程序 pending 入口文案和 toast target，不新增真实认证 DTO。
2. `apps/mp/src/adapters/fixtures/profile.fixture.ts`
   - 集中补充入口标题、价值说明、待接入文案和点击提示：用于后续投递前置校验和平台材料核验；当前只展示入口说明，不上传材料。
3. `apps/mp/src/pages/profile/index.vue`
   - 普通模式和大字模式都新增残疾人认证说明卡。
   - 卡片展示 `残疾人认证待接入` badge、`材料与审核状态待平台接口支持` 文案和“查看接入说明”动作。
   - 点击只走 `runMockNavigation` toast，不上传材料、不进入假页面；`aria-label` 包含标题和待接入状态，保证不是只靠颜色表达。
   - 大字模式下入口底部说明纵向排列，避免窄屏挤压。
4. `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 增强 guard：校验入口价值说明、暂不能上传材料、页面渲染 description/pendingCopy、可读 aria 文案、warning tone。
   - 继续防止页面直连 `uni.request`、拼认证 API、写死材料 URL、展示平台内部字段或假造成功状态。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-disability-cert-entry-source` 通过。
2. `verify-miniapp-request-boundary` 通过。
3. `pnpm --filter @nuanyi/mp lint` 通过。
4. `pnpm --filter @nuanyi/mp typecheck` 通过。
5. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
6. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
7. `git diff --check` 通过。

### 4. 预览目录

本轮已重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 12:56:29 CST
```

微信开发者工具需要刷新或重新导入该目录，才能看到“我的”页残疾人认证入口说明卡。

### 5. 风险和后续

1. 本轮仍是 pending 契约边界内 UX polish，不代表残疾人认证真实 API 已可用。
2. 当前入口只展示说明和待接入状态，不提供上传材料、查看真实审核进度或认证成功状态。
3. 真实接入仍需 API/shared-kernel 先确认认证状态枚举、当前认证详情 DTO、材料上传/访问、审核结果、驳回原因、重新提交、隐私脱敏和错误码。
4. 本轮未触碰 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。

## MP-DISABILITY-CERT-ENTRY-GAP-SPEC-01 残疾人认证入口缺口规格

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `docs/mp-disability-cert-entry-gap-20260702`，梳理小程序求职者侧残疾人认证入口、状态展示、材料提示和真实 API 依赖，产出缺口规格。

边界：

1. 只改小程序侧文档/spec、必要轻量入口占位/guard 和本 handoff。
2. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
3. 不新增真实残疾人认证状态、DTO、权限、日志、材料上传或审核流程。
4. 不假造审核进度、材料上传成功、认证成功或平台审核内部状态。

### 2. 实际改动

1. 新增 `docs/tasks/mp/disability-certification-entry-gap-spec.md`
   - 记录当前小程序触点：我的页、简历页、投递前置、消息 fixture。
   - 推荐 MVP 首选入口为“我的”页账号/认证区；简历页只做只读辅助展示；投递前置只消费 API 返回阻断项。
   - 明确等待 API/shared-kernel 收口：认证状态枚举、当前认证详情 DTO、材料上传/访问字段、审核结果、驳回原因、重新提交规则、隐私脱敏和错误码。
2. `apps/mp/src/adapters/fixtures/profile.fixture.ts`
   - 将残疾认证 mock 文案从审核状态降级为 `残疾人认证待接入`。
3. `apps/mp/src/adapters/fixtures/job-flow.fixture.ts`
   - 投递前置 fixture 将残疾认证项改成 `材料与审核状态待平台接口支持`，动作只提示说明。
4. `apps/mp/src/adapters/fixtures/messages.fixture.ts`
   - 系统消息改为“残疾人认证待接入”，说明暂不展示审核进度。
5. `apps/mp/src/pages/profile/index.vue`
   - 大字模式残疾认证 badge 从 success tone 改为 warning tone，避免暗示认证已成功。
6. 新增 `apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts`
   - 只扫小程序 source/fixture/adapter，不扫脚本自身或文档。
   - 守住：不直接 `uni.request`；不展示“审核通过/审核驳回/正在平台审核”等抢跑状态；不出现上传成功、认证成功；不拼认证 API；不写死材料 URL；不展示平台审核内部处理字段。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-cert-entry-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `verify-miniapp-disability-cert-entry-source` 通过。
2. `verify-miniapp-request-boundary` 通过。
3. `verify-miniapp-resume-api-source` 通过。
4. `verify-miniapp-resume-api-mapper` 通过。
5. `pnpm --filter @nuanyi/mp lint` 通过。
6. `pnpm --filter @nuanyi/mp typecheck` 通过。
7. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
8. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
9. `git diff --check` 通过。

### 4. 预览目录

本轮改了 `apps/mp` 运行时代码和 fixture，需要重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 12:03:15 CST
```

微信开发者工具需要刷新或重新导入该目录，才能看到“待接入/待接口支持”的残疾认证占位文案。

### 5. 风险和后续

1. 本轮不代表残疾人认证真实 API 已可用。
2. 当前小程序只展示 API pending 占位；真实状态、DTO、材料、审核结果、驳回原因、重新提交规则、隐私脱敏和错误码仍需 API/shared-kernel 后续任务定义。
3. 后续真实接入前，必须先完成 `FOUNDATION-DISABILITY-CERT-CONTRACT-01` 或等价公共底座契约任务。
4. 本轮未触碰 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。

## MP-APPLICATION-INTERVIEW-E2E-POLISH-01 投递和面试动作 E2E polish

更新日期：2026-07-02

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从最新本地 `main` 切分支 `fix/mp-application-interview-e2e-polish-20260702`，基于已合入主仓的 `db40648 feat(mp): connect interview response actions`，收口小程序求职者侧“投递记录 -> 投递详情 -> 面试进展 -> 接受/拒绝动作 -> 刷新展示”的端内闭环。

边界：

1. 只改 `apps/mp` 和本 handoff。
2. 不改 API、shared-kernel、企业端、平台端、Prisma、根依赖或 lockfile。
3. 不接真实消息已读，不新增消息 DTO，不做假已读。
4. 不展示平台线索池状态 `待分配/待跟进/跟进中/已完单`，不引入 `no_show/爽约/已爽约`。

### 2. 实际改动

1. `apps/mp/src/pages/records/index.vue`
   - 在“全部”和“投递”列表中，如投递记录已合并面试数据，则展示 `item.interview.statusView.label/description`。
   - 记录页继续通过 `onShow -> loadRecordDataWithState()` 从 adapter 刷新，不直接请求 API，不展示平台线索池状态。
2. `apps/mp/src/pages/applications/detail.vue`
   - 接受/拒绝面试成功后，保留 `actionSubmitting` 禁用状态直到 `refreshApplicationDetail()` 完成，避免刷新期间重复点击。
   - API 成功后展示“已同步最新面试进展”的中文提示；API 不可用或失败时仍只展示安全 fallback，不伪造 accepted/rejected 成功状态。
3. `apps/mp/scripts/verify-miniapp-interview-actions-source.ts`
   - 增强 guard：校验动作后通过 `fetchMiniappInterviewDetail` 和 `mergeInterviewRecordsFromApi([detailInterview])` 刷新并合并 read 数据；页面不拼 action API、不直接 `uni.request`；不假造消息已读；不出现平台线索池状态和 no_show 口径。
4. `apps/mp/scripts/verify-miniapp-application-record-source.ts`
   - 增强 guard：校验 API 面试记录优先合并到记录中心，投递列表展示 adapter 映射的面试进展摘要，继续禁止平台线索池状态和 no_show 口径。

### 3. 验证结果

已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. 四个 source guard 均通过。
2. `pnpm --filter @nuanyi/mp lint` 通过。
3. `pnpm --filter @nuanyi/mp typecheck` 通过。
4. `pnpm --filter @nuanyi/mp build` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
5. `pnpm --filter @nuanyi/mp build:mp-weixin` 通过；uni-app/Sass 输出 legacy JS API deprecation warning，未阻断。
6. `git diff --check` 通过。

### 4. 预览目录

本轮已重新生成微信小程序预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

目录生成时间：

```text
2026-07-02 11:50:55 CST
```

微信开发者工具需要刷新或重新导入该目录，才能看到本轮记录页和投递详情页 polish 后的产物。

### 5. 风险和后续

1. 本轮只做端内 polish 和 source guard，不接真实消息 API，不做消息已读。
2. 接受/拒绝动作依赖现有 `POST /api/v1/miniapp/interviews/:interviewId/actions/accept|reject` 和 read 接口；若真实登录态/API 不可用，小程序只展示安全中文 fallback。
3. 平台线索池状态继续只属于平台端；小程序记录页、详情页、消息相关路径不展示、不驱动。
4. 本轮未触碰 shared-kernel/API/企业端/平台端/Prisma/根依赖/lockfile。

## 完成前门禁

小邓声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、API、其他端。
3. `pnpm --filter @nuanyi/mp lint/typecheck/build` 或等价验证结果。
4. 微信开发者工具或真机截图验收结论。
5. 未完成事项、API 依赖和公共字典缺口。

测试地址或二维码给用户前，必须先确认小程序构建/预览服务可用，并说明需要的微信开发者工具操作。

## MP-RESUME-CURRENT-MAIN-01 基于当前 main 的小程序简历中心接入判断

更新日期：2026-07-01

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从当前本地 `main` 切分支 `feat/mp-resume-current-main-20260701`，基于当前 `main` 的小程序工程状态做最小简历中心接入/验证，并同步最新线索池/投递口径。

硬边界：

1. 不 cherry-pick 旧小程序简历提交。
2. 不整分支合旧预览基线。
3. 不写旧 worktree。
4. 不改 API、企业端、平台端、shared-kernel、根依赖或 lockfile。
5. 如果当前 `main` 没有完整小程序工程，只提交 handoff + 阻断说明。

### 2. 当前 main 小程序工程状态

已执行：

```bash
git status --short --branch
git switch -c feat/mp-resume-current-main-20260701 main
git ls-files apps/mp | sort
find apps/mp/src -maxdepth 4 -type f | sort
sed -n '1,220p' apps/mp/package.json
```

结论：

1. 当前分支从本地 `main` 创建；本轮继续前已合入本地 `main` 最新 `39a6adf docs(lead): record lead completion followups`。
2. `apps/mp` 当前 tracked 源码只有初始化骨架：`env.d.ts`、`package.json`、`src/App.vue`、`tsconfig.json`。
3. `apps/mp/package.json` 没有 `build:mp-weixin` 脚本；`lint` 和 `build` 均是 echo 占位。
4. 当前没有 resume 页面、adapter、request 封装、运行态配置、页面路由或 uni-app 小程序构建配置。
5. 当前 `App.vue` 仅验证 Vue 3、TypeScript 和 shared-kernel 示例常量引用，不是可接简历中心的页面骨架。

### 3. 为什么本轮不接入简历 API

API/shared-kernel 侧简历契约已经进入 `main`，可见：

```text
GET /api/v1/miniapp/resume/current
PUT /api/v1/miniapp/resume/current
packages/shared-kernel/src/contracts/index.ts 的 MiniappResumeDto / SaveMiniappResumeRequestDto
apps/api/src/modules/apps/miniapp/resume/*
```

但小程序当前 `main` 缺少承载这些契约的端内结构。若本轮强行添加 `miniapp-resume-api.ts` 和页面，就等于在初始化骨架上重新搭一套小程序工程；这会违反“不要复制旧整套工程”和“不要整分支合旧预览基线”的边界，也会把页面路由、请求层、运行态、样式和 mock 边界混在一个简历任务里。

因此本轮按派工第 3 条处理：当前 `main` 还没有完整小程序工程，只提交 handoff + 最小阻断说明。

### 3.1 最新线索池/投递口径

本轮已同步最新口径，后续小程序恢复开发时必须遵守：

1. 小程序只关心求职者自己的简历、投递记录、简历匹配状态和面试状态。
2. 平台投递线索池状态是平台客服运营后台状态，不在小程序展示，不由小程序驱动。
3. `待分配`、`待跟进`、`跟进中`、`已完单` 只用于平台线索池；即使投递后 API 生成平台线索，初始为待分配，小程序也只展示投递成功和自己的投递/面试进展。
4. 简历完成度、必填项和投递前置以 API/shared-kernel 返回为准；小程序不本地发明完成度、投递状态或线索状态机。
5. 投递前置只读取 API 返回的 `completion` / 缺失项；不得绕过 API，也不得用平台线索池状态反推求职者侧进度。

### 4. 旧切片取证

老梁点名的旧切片均依赖旧小程序工程：

```text
e4e5182 feat(mp): add resume center mock skeleton
3e687d6 feat(mp): prepare resume api adapter
9063130 feat(mp): align resume completion contract
```

取证结果：

1. `e4e5182` 新增/修改 `pages/resume/*`、`adapters/fixtures/*`、`mp-adapter.ts`、`mp-navigation.ts`、`pages.json`、`types/models.ts` 等 13 个文件。
2. `3e687d6` 依赖已存在的旧 adapter/request/config/page 结构，新增 `miniapp-resume-api.ts`、`miniapp-resume-mapper.ts` 和验证脚本。
3. `9063130` 继续修改旧 mapper、旧页面和旧投递校验页。

这些切片不能直接 cherry-pick 到当前 `main`，否则会把旧工程依赖一起拖进来或触发大量 modify/delete 冲突。

### 5. 验证结果

本轮已执行：

```bash
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp lint`：命令退出 0，但当前脚本只是占位 echo：`Mini program lint rules will be enabled after uni-app CLI integration.`，不代表真实 lint。
2. `pnpm --filter @nuanyi/mp typecheck`：失败，`src/App.vue(2,62): error TS2307: Cannot find module '@nuanyi/shared-kernel' or its corresponding type declarations.`；复跑后结果一致。
3. `pnpm --filter @nuanyi/mp build`：命令退出 0，但当前脚本只是占位 echo：`Mini program build pipeline will be added after base initialization.`，不生成产物。
4. `pnpm --filter @nuanyi/mp build:mp-weixin`：失败，当前 `@nuanyi/mp` 没有 `build:mp-weixin` 脚本。
5. `apps/mp/dist/build/mp-weixin`：本长期工位目录下存在旧 ignored 产物，但不是当前 `main` 分支构建生成，不能作为验收目录。
6. `git diff --check`：本 handoff 更新后执行，结果见本轮回复。
7. 本轮为纯文档/handoff 更新，不影响运行时代码；按 handoff 协议属于允许不重启服务的情况。

### 6. 需要老梁先集成的基线清单

为了后续能做真正的 `MP-RESUME-CURRENT-MAIN-01` 代码接入，需要先把小程序工程基线以可审小切片合入 `main`。建议顺序：

1. 小程序工程脚本与 uni-app 构建基线：`package.json`、`manifest.json`、`pages.json`、`src` 目录结构、`build:mp-weixin`。
2. 小程序公共 request/config/adapter 边界：集中 `uni.request`，页面不直接请求 API。
3. 职位/记录/我的 P0 页面基线和运行态边界。
4. 简历中心页面骨架：`pages/resume/index.vue`、`pages/resume/edit.vue`、导航入口。
5. 在上述基线上，再按 shared-kernel/API 契约最小接入 `GET/PUT /api/v1/miniapp/resume/current`。
6. 投递记录/面试进展接入时，只消费求职者侧 application/interview 状态；平台 lead 状态只进入平台端 adapter 和页面。

不建议整合旧分支或直接 cherry-pick 旧简历切片；应从旧提交中按文件和语义拆小刀移植，避免跨端/旧工程冲突。

### 7. 触碰范围

本轮修改范围仅限：

```text
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/mp 源码
packages/shared-kernel
apps/api
apps/enterprise-web
apps/admin-web
根依赖
lockfile
Prisma schema
```

说明：`pnpm --filter @nuanyi/mp lint` 在当前工位同步了 ignored `node_modules` 依赖目录；未改 tracked 根依赖或 lockfile。

## MP-BASELINE-RESTORE-01 小程序工程基线恢复

更新日期：2026-07-02

### 1. 本轮目标

本轮解除 `MP-RESUME-CURRENT-MAIN-01` 的小程序 P0 阻断：把 `apps/mp` 从当前 `main` 的初始化骨架恢复为可构建 uni-app 小程序工程，为后续 `MP-RESUME-CURRENT-API-01` 在 adapter 层接入简历 API 做准备。

硬边界：

1. 不整分支 merge 旧小程序分支。
2. 不整目录覆盖旧 worktree。
3. 不接 `GET/PUT /api/v1/miniapp/resume/current`。
4. 不做完整简历中心。
5. 不改 API、企业端、平台端、shared-kernel 或 Prisma。

### 2. 迁移来源和切片

本轮只参考旧提交 `f028816 refactor(mp): retire local job mock data`，按文件语义恢复工程基线。选择该提交的原因：

1. 已包含 uni-app 构建脚本、`manifest.json`、`pages.json`、`main.ts`、基础样式和静态 tabBar 图标。
2. 已包含 `职位 / 记录 / 我的` 三个主 tab，消息是 `pages/messages/index` 普通页面，通过悬浮入口进入，不是 tab。
3. 已包含 `mp-config.ts`、`mp-request.ts`、`mp-adapter.ts` 等 request/config/adapter 边界；页面不直接散落 `uni.request`。
4. 尚未包含 `miniapp-resume-api.ts`、`miniapp-resume-mapper.ts`、`pages/resume/*` 或 `VITE_MP_RESUME_*`，不会提前接简历 API。

实际迁移的小切片：

```text
apps/mp/package.json
apps/mp/.eslintrc.cjs
apps/mp/index.html
apps/mp/tsconfig.json
apps/mp/vite.config.ts
apps/mp/src/App.vue
apps/mp/src/main.ts
apps/mp/src/manifest.json
apps/mp/src/pages.json
apps/mp/src/adapters/**
apps/mp/src/components/**
apps/mp/src/composables/**
apps/mp/src/pages/jobs/**
apps/mp/src/pages/records/**
apps/mp/src/pages/profile/**
apps/mp/src/pages/applications/**
apps/mp/src/pages/messages/**
apps/mp/src/static/tabbar/**
apps/mp/src/styles/**
apps/mp/src/types/**
apps/mp/scripts/verify-miniapp-*.ts
```

未迁移：

```text
apps/mp/src/pages/resume/**
apps/mp/src/adapters/miniapp-resume-api.ts
apps/mp/src/adapters/miniapp-resume-mapper.ts
apps/mp/pnpm-lock.yaml
apps/mp/pnpm-workspace.yaml
```

### 3. 边界检查

本轮已确认：

1. `rg "miniapp-resume|resume/current|VITE_MP_RESUME" apps/mp/src apps/mp/scripts apps/mp/dist/build/mp-weixin` 无结果。
2. `rg "待分配|待跟进|跟进中|已完单|leadStatus|DeliveryLead|线索" apps/mp/src apps/mp/scripts apps/mp/dist/build/mp-weixin` 无结果。
3. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`。
4. `apps/mp/src/pages.json` 和构建产物 `app.json` 的 tabBar 只有 `职位`、`记录`、`我的`；`messages` 是普通页面，不是 tab。
5. 当前 mock/fixture 集中在 `apps/mp/src/adapters/fixtures` 和 `mp-fixture.ts`，没有散落到页面外作为正式状态机。

### 4. 根依赖和 workspace 说明

本轮恢复 uni-app 工程后，`apps/mp/package.json` 新增 `@dcloudio/*`、`vite`、`sass`、`eslint` 等构建依赖，因此必须更新根 `pnpm-lock.yaml`，否则 CI/其他 worktree 无法复现小程序构建。

`pnpm --filter @nuanyi/mp lint` 首次运行时，pnpm 11 自动在 `pnpm-workspace.yaml` 写入 `@parcel/watcher`、`core-js`、`core-js-pure` 的 build-script 审批占位并阻断命令。本轮将三项显式设为 `false`，保留既有 `@prisma/client`、`@prisma/engines`、`esbuild`、`prisma`、`sharp` 为 `true`，用于避免非必要 install scripts 交互阻断。

### 5. 验证

本轮已执行：

```bash
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
test -d apps/mp/dist/build/mp-weixin
rg -n "miniapp-resume|resume/current|VITE_MP_RESUME|待分配|待跟进|跟进中|已完单|leadStatus|DeliveryLead|线索" apps/mp/src apps/mp/scripts apps/mp/dist/build/mp-weixin
rg -n "uni\\.request|pages/messages|tabBar|\"text\": \"职位\"|\"text\": \"记录\"|\"text\": \"我的\"|build:mp-weixin" apps/mp/src apps/mp/package.json apps/mp/dist/build/mp-weixin/app.json
```

结果：

1. `pnpm --filter @nuanyi/mp lint`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
4. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
5. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成，包含 `app.json`、`project.config.json`、`adapters/*`、`components/*` 等微信预览产物。
6. 边界扫描确认没有简历 API、平台线索池状态词进入小程序源码或产物。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改：

```text
apps/mp/**
pnpm-lock.yaml
pnpm-workspace.yaml
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
Prisma schema
```

### 7. 剩余任务和风险

1. 后续 `MP-RESUME-CURRENT-API-01` 再接 `GET/PUT /api/v1/miniapp/resume/current`，落点应在 adapter/mapper 层，不直接在页面请求。
2. 简历完成度、缺失项、投递前置必须继续消费 API/shared-kernel 返回，不在小程序本地发明状态机。
3. 当前职位 API adapter 已恢复，但真实 API 联调和微信开发者工具人工点击验收不属于本刀。
4. 记录页仍是 P0 mock；后续投递/面试记录接入时只展示求职者侧进展，不展示平台线索池状态。
5. 本轮改了构建配置和页面资源；完成 commit 后如需要给用户测试，应导入本轮预览目录到微信开发者工具重新编译。

## MP-RESUME-CURRENT-API-01 当前简历 API 接入

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-BASELINE-RESTORE-01` 的 clean HEAD `5e96688 feat(mp): restore miniapp baseline`，从 `feat/mp-baseline-restore-20260702` 切出 `feat/mp-resume-current-api-20260702`，在已恢复的小程序工程基线上最小接入当前简历 API：

```text
GET /api/v1/miniapp/resume/current
PUT /api/v1/miniapp/resume/current
```

边界：

1. 不 cherry-pick 旧小程序简历切片，不整目录覆盖旧 worktree。
2. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
3. 页面不直接散落 `uni.request`，请求集中在 `apps/mp/src/adapters/mp-request.ts` 和简历 adapter。
4. 简历完成度、缺失项只消费 API/shared-kernel 返回的 `completion`，小程序不本地发明状态机。
5. 平台线索池状态 `pending_assignment`、`pending_follow`、`following`、`completed` 及其中文展示不进入小程序页面。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/src/adapters/miniapp-resume-api.ts
apps/mp/src/adapters/miniapp-resume-mapper.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/adapters/mp-navigation.ts
apps/mp/src/adapters/mp-request.ts
apps/mp/src/adapters/fixtures/profile.fixture.ts
apps/mp/src/pages/resume/index.vue
apps/mp/src/pages.json
apps/mp/src/types/models.ts
apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
apps/mp/scripts/verify-miniapp-resume-api-source.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. 新增 `miniapp-resume-api.ts`：封装 `GET/PUT /api/v1/miniapp/resume/current`。
2. 新增 `miniapp-resume-mapper.ts`：将 API 的 `MiniappResumeDto` 兼容映射为小程序 `ResumeCenterViewModel`，优先使用 `completion.score` / `completion.missingItems`，仅兼容旧字段 `completenessScore` / `missingRequiredFields`。
3. `mp-request.ts` 支持 `PUT` 和 JSON 对象 payload，仍是页面请求的唯一 `uni.request` 集中点。
4. `pages/resume/index.vue` 新增最小在线简历页：展示完成度、缺失项、基础信息、求职期望、经历数量和附件数量；支持保存姓名、手机号两个最小字段。
5. `profile.fixture.ts` 将“在线简历”入口从 toast 改为 `pages/resume/index`，主 tab 仍保持 `职位 / 记录 / 我的`。

### 3. shared-kernel 类型消费说明

API/shared-kernel 当前契约已存在：

```text
MiniappResumeDto
SaveMiniappResumeRequestDto
ResumeCompletionDto
```

本轮没有在 `apps/mp/package.json` 增加 `@nuanyi/shared-kernel` 依赖，也没有改根 lockfile。原因是老梁本刀明确边界为不改根依赖或 lockfile；当前 `@nuanyi/mp` 的 package 依赖中没有 shared-kernel，直接 type import 会要求补依赖并触碰 lockfile。

因此本轮在 `miniapp-resume-mapper.ts` 内定义了与 shared-kernel 当前字段对齐的兼容类型，并用验证脚本锁定：

1. mapper 必须读取 `completion.score` / `completion.missingItems`。
2. 保存 payload 只发送 `SaveMiniappResumeRequestDto` 对齐的 `basicInfo` 最小字段。
3. 页面不得直接调用 `uni.request`。

后续如允许调整依赖，可把 adapter 内兼容类型替换为 `@nuanyi/shared-kernel` 的 type-only import。

### 4. 公共底座和业务边界

本轮没有新增或修改共享状态、权限、日志、字典或跨端 DTO 契约，只消费既有 API/shared-kernel 简历契约。

已检查并遵守：

1. 简历完成度和缺失项来自 API 返回的 `completion`。
2. 小程序不展示、不驱动平台线索池状态。
3. 投递前置页未在本轮修改；后续接入时也必须读取 API 返回的 completion/缺失项，不绕过 API。
4. mock/fixture 未散落到简历页面；简历页面只通过 adapter 加载和保存。

### 5. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/app.json apps/mp/dist/build/mp-weixin/pages/resume/index.js
rg -n "uni\\.request" apps/mp/src apps/mp/scripts
rg -n "pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单" apps/mp/src apps/mp/scripts
```

结果：

1. 新增简历 mapper/source 验证：通过。
2. 既有职位 mapper/source 验证：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `git diff --check`：通过。
8. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物时间为 `2026-07-02 09:54:08`，包含 `pages/resume/index.js`。
9. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`；验证脚本里的正则只用于防回归。
10. 平台线索池状态词未出现在小程序源码页面/adapter，验证脚本里的禁止正则除外。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 7. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. `@nuanyi/mp` 暂未直接依赖 `@nuanyi/shared-kernel`，adapter 内保留兼容类型；后续若允许改依赖，可替换为 shared-kernel type-only import。
3. 当前简历页只做最小读写，不包含完整经历、附件上传、求职期望编辑和投递前置联动。
4. 真实 API 需要小程序登录态或请求头 `x-miniapp-session-user-id` 等环境配合；本轮只接 adapter 路径和构建验证，没有启动 API 联调。
5. 记录页仍是 P0 mock；后续投递/面试进展接入时继续只展示求职者侧进展，不展示平台客服线索池状态。

## MP-APPLICATION-CREATE-API-01 投递 precheck/create 接入

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-RESUME-CURRENT-API-01` 的 clean HEAD `9ecb053 feat(mp): connect current resume api`，从 `feat/mp-resume-current-api-20260702` 切出 `feat/mp-application-create-api-20260702`，在小程序端最小接入职位投递前置校验和投递创建 API：

```text
POST /api/v1/miniapp/applications/precheck
POST /api/v1/miniapp/applications
```

边界：

1. 不 cherry-pick 旧切片，不从旧 worktree 拿整目录。
2. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
3. 页面不直接散落 `uni.request`，请求集中在 `apps/mp/src/adapters/mp-request.ts` 和投递 adapter。
4. 投递前置以 API 返回的 `canApply`、`blockReasons`、`resumeCompletion`、`existingApplicationId` 为准，小程序不本地发明阻断状态机。
5. 投递成功页只展示投递成功、职位/企业摘要、简历快照完成度；不展示、不驱动平台线索池状态。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/src/adapters/miniapp-application-api.ts
apps/mp/src/adapters/miniapp-application-mapper.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/adapters/mp-request.ts
apps/mp/src/pages/applications/check.vue
apps/mp/src/types/models.ts
apps/mp/scripts/verify-miniapp-application-api-mapper.ts
apps/mp/scripts/verify-miniapp-application-api-source.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. 新增 `miniapp-application-api.ts`：封装 `POST /api/v1/miniapp/applications/precheck` 和 `POST /api/v1/miniapp/applications`。
2. 新增 `miniapp-application-mapper.ts`：将 API precheck/create 结果映射为小程序投递校验/投递成功 view model。
3. `mp-request.ts` 支持 `POST`，继续保持 `uni.request` 集中在 request 层。
4. `pages/applications/check.vue` 从旧的字段矩阵占位页改为真实 API 流程：进入页面先 precheck，可投递时执行 create；简历不完整时引导到上一刀新增的 `pages/resume/index`；重复投递时进入已有投递详情。
5. 阻断原因短中文映射为：职位不存在、职位已下架、简历不完整、已投递。

### 3. 公共底座和业务边界

本轮没有新增或修改共享状态、权限、日志、字典或跨端 DTO 契约，只消费既有 API/shared-kernel 投递契约。

已检查并遵守：

1. `canApply`、`blockReasons`、`resumeCompletion`、`existingApplicationId` 由 API 返回并经 adapter 映射。
2. 小程序不展示 API create 结果中的 `leadStatus` / `leadId`；view model 故意不暴露平台线索字段。
3. 页面未出现 `pending_assignment`、`pending_follow`、`following`、`completed` 及其中文平台线索池状态。
4. 投递成功只展示求职者侧结果：投递成功、职位/企业摘要、简历快照完成度。

### 4. shared-kernel 类型消费说明

与上一刀一致，本轮没有给 `@nuanyi/mp` 增加 `@nuanyi/shared-kernel` 依赖，也没有改根 lockfile。原因是老梁本刀明确边界为不改根依赖或 lockfile；当前 `@nuanyi/mp` package 仍未声明 shared-kernel 依赖。

因此本轮在 `miniapp-application-mapper.ts` 内定义了与 shared-kernel 当前字段对齐的兼容类型，并用验证脚本锁定：

1. mapper 必须消费 `resumeCompletion`。
2. mapper 必须保留 `existingApplicationId` 供重复投递跳转。
3. create view model 不暴露 `leadStatus` / `leadId`。
4. 页面不得直接调用 `uni.request`。

### 5. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/app.json apps/mp/dist/build/mp-weixin/pages/applications/check.js
rg -n "uni\\.request" apps/mp/src
rg -n "pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单" apps/mp/src
```

结果：

1. 新增投递 mapper/source 验证：通过。
2. 既有简历、职位、request 边界验证：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `git diff --check`：通过。
8. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物时间为 `2026-07-02 10:05:00`，包含 `adapters/miniapp-application-api.js`、`adapters/miniapp-application-mapper.js`、`pages/applications/check.js`。
9. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`。
10. 平台线索池状态词未出现在 `apps/mp/src`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 7. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. 真实 API 需要小程序登录态或请求头 `x-miniapp-session-user-id` 等环境配合；本轮只接 adapter 路径和构建验证，没有启动 API 联调。
3. 当前投递成功后仍依赖记录页 P0 mock；后续投递/面试进展接入时继续只展示求职者侧进展，不展示平台客服线索池状态。
4. `@nuanyi/mp` 暂未直接依赖 `@nuanyi/shared-kernel`，adapter 内保留兼容类型；后续若允许改依赖，可替换为 shared-kernel type-only import。

## MP-APPLICATION-RECORD-REFRESH-01 投递记录刷新

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-APPLICATION-CREATE-API-01` 的 clean HEAD `89d5044 feat(mp): connect application create api`，从 `feat/mp-application-create-api-20260702` 切出 `feat/mp-application-record-refresh-20260702`，补齐小程序投递成功后的记录页/详情页最小闭环：

1. 用户投递成功后可查看投递详情。
2. 回到记录页时能看到本次投递记录。
3. 详情页展示求职者侧信息：职位、企业、投递时间、投递进度、简历快照完整度、面试进展空态。
4. 不展示、不驱动平台线索池状态。

边界：

1. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
2. 不新增或修改投递状态、简历匹配状态、面试状态、DTO 或公共流程。
3. 不在页面直接请求 API；请求仍集中在 adapter/request/mapper。
4. 如 API 暂缺小程序投递记录列表/详情字段，本轮只在 adapter 内保留最小端内记录闭环，并在风险中记录缺口。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/src/adapters/miniapp-application-record-mapper.ts
apps/mp/src/adapters/miniapp-application-record-store.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/pages/applications/check.vue
apps/mp/src/pages/applications/detail.vue
apps/mp/src/pages/records/index.vue
apps/mp/src/types/models.ts
apps/mp/scripts/verify-miniapp-application-record-refresh.ts
apps/mp/scripts/verify-miniapp-application-record-source.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. 新增 `miniapp-application-record-mapper.ts`：把 `ApplicationCreateViewModel` 转成求职者侧 `ApplicationRecord`，状态文案为 `已投递`，简历快照完整度来自 create 结果。
2. 新增 `miniapp-application-record-store.ts`：在小程序 adapter 内维护本会话新投递记录，并与既有 P0 fixture 合并；新记录排在投递列表顶部，不进入面试列表。
3. `mp-adapter.ts`：投递创建成功后调用记录 store；`getRecordData()` / `getApplicationDetail()` 改为从记录 store 读取。
4. `pages/applications/check.vue`：投递成功后的主按钮改为“查看投递详情”，仍保留查看投递记录入口。
5. `pages/records/index.vue`：使用 `onShow` 每次进入记录页重新读取 adapter 数据，支持从投递成功返回后刷新。
6. `pages/applications/detail.vue`：按路由 id 加载详情；新增无面试安排时的温和空态；简历快照展示投递时完整度。

### 3. 公共底座和业务边界

本轮只消费上一刀的投递创建结果和现有端内记录 view model，没有新增或修改公共状态/DTO。

已检查并遵守：

1. 新增记录文案只用于小程序端展示本次投递成功结果，不作为公共投递状态机。
2. 没有在页面或 adapter 展示 `待分配`、`待跟进`、`跟进中`、`已完单`，也没有展示 `pending_assignment`、`pending_follow`、`following`、`completed`。
3. create 返回中的平台线索字段仍不进入小程序记录 view model。
4. 面试缺口用空态说明，不写假面试状态机。

### 4. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-refresh.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/pages/records/index.js apps/mp/dist/build/mp-weixin/pages/applications/detail.js apps/mp/dist/build/mp-weixin/adapters/miniapp-application-record-store.js
rg -n "uni\\.request" apps/mp/src
rg -n "pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单" apps/mp/src apps/mp/scripts
```

结果：

1. 新增投递记录刷新/源码边界验证：通过。
2. 既有投递、简历、职位、request 边界验证：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `git diff --check`：通过。
8. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物时间为 `2026-07-02 10:18:15`，包含 `adapters/miniapp-application-record-store.js`、`pages/records/index.js`、`pages/applications/detail.js`。
9. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`。
10. 平台线索池状态词只出现在验证脚本的禁止正则和上一刀 API mapper 测试入参中，未出现在 `apps/mp/src` 页面/adapter 展示代码。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 5. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 6. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. 当前新投递记录刷新是小程序 adapter 内的本会话最小闭环；真实持久记录列表/详情仍需要后续小程序记录 API 或现有 API 字段补齐。
3. 记录页既有历史记录仍来自 P0 fixture；本轮只保证新投递成功后能在本会话记录页和详情页看到。
4. 面试详情 API 暂未接入；无面试时显示温和空态，不写假状态机。

## MP-INTERVIEW-STATUS-DISPLAY-01 面试状态展示

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-APPLICATION-RECORD-REFRESH-01` 的 clean HEAD `ec8450c feat(mp): refresh application records after create`，从 `feat/mp-application-record-refresh-20260702` 切出 `fix/mp-interview-status-display-20260702`，收口小程序求职者侧面试进展展示：

1. 记录页“面试”tab 不再写死待确认文案，统一从面试状态映射展示。
2. 投递详情页“面试进展”展示状态 badge、说明、轮次、时间、方式、地点/链接、联系人和备注。
3. 待确认状态下接受/拒绝按钮可见但禁用，并提示动作待 API 接入；不模拟成功。
4. 无面试时仍保留温和空态。
5. 不接真实面试动作 API，不展示平台线索池状态。

边界：

1. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
2. 不新增或修改面试状态、投递状态、简历匹配状态、DTO、流程或权限。
3. 页面不直接调用 `uni.request`；请求和展示映射仍集中在 adapter/model 层。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/src/adapters/miniapp-interview-status.ts
apps/mp/src/adapters/fixtures/records.fixture.ts
apps/mp/src/pages/records/index.vue
apps/mp/src/pages/applications/detail.vue
apps/mp/src/types/models.ts
apps/mp/scripts/verify-miniapp-application-record-source.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. 新增 `miniapp-interview-status.ts`：在 adapter 层薄封装 shared-kernel 当前 `InterviewStatus` 九态值和展示 meta，输出 `label/tone/description/canRespond/isTerminal`。
2. `types/models.ts`：给 `ApplicationRecord.interview` 增加 `status: InterviewStatus` 和 `statusView`，页面只消费 view model。
3. `records.fixture.ts`：fixture 覆盖 `pending_confirmation`、`pending_interview`、`passed` 三种状态，方便记录页验证不是写死待确认。
4. `records/index.vue`：面试 tab 标题改为“面试进展”，状态 badge 和说明来自 `item.interview.statusView`。
5. `applications/detail.vue`：面试区展示状态 badge 和说明；仅 `canRespond` 时显示禁用的接受/拒绝按钮；终态提示“企业可能再次发起邀约”。
6. `verify-miniapp-application-record-source.ts`：补充静态 guard，锁住页面不直接请求、记录页不写死“面试待确认”、不出现平台线索池状态、不出现 `no_show/爽约/已爽约`，并检查九态 helper 覆盖。

### 3. 状态映射规则

小程序当前展示九态与 shared-kernel 当前契约保持一致：

```text
pending_confirmation -> 待确认 / warning / 可见禁用接受拒绝
accepted -> 已接受 / success
rejected -> 已拒绝 / muted / 企业可能再次发起邀约
cancelled -> 已取消 / muted / 企业可能再次发起邀约
expired -> 已超时 / warning / 企业可能再次发起邀约
pending_interview -> 待面试 / info
completed -> 已完成 / success
passed -> 面试通过 / success / 企业可能再次发起邀约
not_passed -> 暂未通过 / muted / 企业可能再次发起邀约
```

说明：当前 `@nuanyi/mp` 仍未声明 `@nuanyi/shared-kernel` 依赖，本轮按“不改根依赖或 lockfile”边界，没有新增 workspace 依赖；adapter helper 中的九态值和 meta 是对 `packages/shared-kernel/src/status/interview.ts`、`packages/shared-kernel/src/meta/index.ts` 的薄兼容封装，并由静态 guard 锁住覆盖范围。后续如果允许调整依赖，可替换为直接消费 shared-kernel export。

### 4. 公共底座和业务边界

本轮涉及面试状态展示，但只消费既有 shared-kernel 面试九态口径，不新增、不修改状态机或流程。

已检查并遵守：

1. 小程序只展示求职者可理解的面试进展，不展示平台客服线索池状态。
2. 页面和 adapter 未展示 `待分配`、`待跟进`、`跟进中`、`已完单`。
3. 页面和 adapter 未展示 `no_show`、`爽约`、`已爽约`。
4. 接受/拒绝动作未接真实 API，本轮只做禁用提示，不伪造成功。
5. 记录页和详情页没有直接调用 `uni.request`。

### 5. 验证

本轮已执行：

```bash
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' apps/mp/dist/build/mp-weixin/app.js apps/mp/dist/build/mp-weixin/app.json
```

结果：

1. 面试状态展示源码 guard：通过。
2. `pnpm --filter @nuanyi/mp lint`：通过。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
5. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `git diff --check`：通过。
7. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物 `app.js`、`app.json`、`adapters/miniapp-interview-status.js` 时间为 `Jul  2 10:30:49 2026`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 7. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. 面试接受/拒绝真实动作 API 尚未接入；当前按钮按派工要求可见但禁用，不会改变状态。
3. 当前面试记录仍来自 P0 fixture/adapter view model；真实面试记录列表和详情字段后续应由 API 返回后在 adapter 层映射。
4. `@nuanyi/mp` 暂未直接依赖 `@nuanyi/shared-kernel`；本轮以 adapter 薄兼容方式对齐九态，后续若允许改依赖再替换为 shared-kernel import。

## MP-INTERVIEW-MESSAGE-ALIGN-01 面试消息展示

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-INTERVIEW-STATUS-DISPLAY-01` 的 clean HEAD `f5fc30b fix(mp): align interview status display`，从 `fix/mp-interview-status-display-20260702` 切出 `fix/mp-interview-message-align-20260702`，收口小程序消息页/消息浮层里的“面试通知”展示口径：

1. 面试通知消息不再依赖旧的“面试待确认”硬编码。
2. 消息页和消息浮层统一展示面试九态 badge 和说明文案。
3. 展示口径复用上一刀 `miniapp-interview-status.ts` adapter helper，不在页面自造状态机。
4. 不接真实消息 API，不做假已读或假状态变更。
5. 不新增主 tab，消息仍是右下角浮层和普通消息页入口。

边界：

1. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
2. 不新增或修改消息 DTO、面试状态、投递状态、流程、权限或字段字典。
3. 页面不直接调用 `uni.request`；消息 fixture/mock 仍集中在 adapter 层。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/scripts/verify-miniapp-interview-message-source.ts
apps/mp/src/adapters/fixtures/messages.fixture.ts
apps/mp/src/components/MessagePanel.vue
apps/mp/src/pages/messages/index.vue
apps/mp/src/types/models.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. `types/models.ts`：给 `MessageItem` 增加可选 `interviewStatus` 与 `interviewStatusView`，只用于面试通知消息展示。
2. `messages.fixture.ts`：面试通知 fixture 使用 `getInterviewStatusView('pending_confirmation')` 派生 badge 和说明，摘要改为中性提示“请在投递详情查看安排”。
3. `pages/messages/index.vue`：面试通知消息标题行展示 `StatusBadge`，摘要下展示九态说明；非面试消息不受影响。
4. `components/MessagePanel.vue`：消息浮层与消息页一致展示状态 badge 和说明；标题行允许换行，避免大字模式挤压。
5. `verify-miniapp-interview-message-source.ts`：新增静态 guard，锁住消息页/浮层不直接请求、不展示平台线索池状态、不出现 `no_show/爽约/已爽约` 或旧“面试待确认”文案。

### 3. 状态映射规则

本轮不新增状态映射，只消费上一刀 adapter helper：

```text
pending_confirmation -> 待确认 / warning / 企业已发出面试邀约，等待你确认是否参加。
accepted -> 已接受 / success
rejected -> 已拒绝 / muted
cancelled -> 已取消 / muted
expired -> 已超时 / warning
pending_interview -> 待面试 / info
completed -> 已完成 / success
passed -> 面试通过 / success
not_passed -> 暂未通过 / muted
```

说明：当前 `@nuanyi/mp` 仍未声明 `@nuanyi/shared-kernel` 依赖，本轮继续沿用 `apps/mp/src/adapters/miniapp-interview-status.ts` 的薄兼容封装，没有新增 workspace 依赖或改 lockfile。

### 4. 公共底座和业务边界

本轮涉及面试状态展示，但只在消息展示 view model 上复用既有九态 meta，不新增、不修改公共状态、消息 DTO 或流程。

已检查并遵守：

1. 小程序消息只展示求职者可理解的面试进展，不展示平台客服线索池状态。
2. 消息页、消息浮层和消息 fixture 未展示 `待分配`、`待跟进`、`跟进中`、`已完单`。
3. 消息页、消息浮层和消息 fixture 未展示 `no_show`、`爽约`、`已爽约`。
4. 消息不会反向驱动业务状态；点击仍走既有 `mockTarget` 到投递详情或提示。
5. 未接真实消息 API，未做假已读或假状态变更。

### 5. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' apps/mp/dist/build/mp-weixin/app.js apps/mp/dist/build/mp-weixin/app.json apps/mp/dist/build/mp-weixin/pages/messages/index.js
```

结果：

1. 面试消息源码 guard：通过。
2. `pnpm --filter @nuanyi/mp lint`：通过。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
5. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `git diff --check`：通过。
7. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物 `app.js`、`app.json`、`pages/messages/index.js` 时间为 `Jul  2 10:39:03 2026`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 7. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. 真实消息 API 尚未接入；当前面试通知仍来自 adapter fixture，后续接入时应继续在 adapter 层映射 `interviewStatusView`。
3. 当前“全部已读”仍是既有 mock toast，不会改变真实已读状态。
4. `@nuanyi/mp` 暂未直接依赖 `@nuanyi/shared-kernel`；本轮继续复用 adapter 薄兼容九态，后续若允许改依赖再替换为 shared-kernel import。

## MP-INTERVIEW-READ-API-INTEGRATION-01 面试读 API 接入

更新日期：2026-07-02

### 1. 本轮目标

本轮从本地 `main` 最新提交 `8b1a674 docs(lead): refresh integration status and dispatch` 切出 `feat/mp-interview-read-api-integration-20260702`，基于已进入 `main` 的小程序面试读接口，把求职者侧面试进展接回小程序记录、投递详情和消息展示。

接口范围：

```text
GET /api/v1/miniapp/interviews
GET /api/v1/miniapp/interviews/:interviewId
```

边界：

1. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
2. 不接真实消息 API，不新增消息 DTO；消息页仅从面试 read 数据派生面试通知，失败或未启用 API 时回退 fixture。
3. 页面不直接拼接口、不直接调用 `uni.request`，请求集中在 `mp-request`、`miniapp-interview-api`、mapper 和 `mp-adapter`。
4. 继续展示求职者视角面试九态和文字说明，不展示平台投递线索池状态。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
apps/mp/src/adapters/fixtures/messages.fixture.ts
apps/mp/src/adapters/miniapp-application-record-store.ts
apps/mp/src/adapters/miniapp-interview-api.ts
apps/mp/src/adapters/miniapp-interview-mapper.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/pages/applications/detail.vue
apps/mp/src/pages/messages/index.vue
apps/mp/src/pages/records/index.vue
apps/mp/src/types/models.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. `miniapp-interview-api.ts`：新增 `fetchMiniappInterviews`、`fetchMiniappInterviewDetail`，集中消费面试列表和详情路径，详情 id 使用 `encodeURIComponent`。
2. `miniapp-interview-mapper.ts`：把 API list/detail DTO 映射为小程序 `MiniappInterviewViewModel`，复用 `getInterviewStatusView` 输出九态 badge、说明和时间线展示文案。
3. `miniapp-application-record-store.ts`：新增 `mergeInterviewRecordsFromApi`，将 API 面试数据合并到既有投递记录；找不到投递记录时生成求职者侧最小记录。
4. `mp-adapter.ts`：新增 `loadRecordData`、`loadApplicationDetail`、`loadMessages`；沿用现有 `isJobApiEnabled()` 开关决定是否走真实 API，失败时回退端内 fixture。
5. `records/index.vue`：进入记录页或重试时重新加载面试进展，面试 tab 不写死旧状态。
6. `applications/detail.vue`：进入详情时先显示本地 fallback，再通过 adapter 刷新面试详情。
7. `messages/index.vue` 和 `messages.fixture.ts`：消息页可从面试 read 数据派生“面试通知”，真实消息 API 仍未接入；API 面试消息存在时不重复展示旧面试 fixture。
8. `verify-miniapp-interview-read-api-source.ts`：新增静态 guard，锁住页面不直接请求、adapter 消费两个接口、不出现平台线索池状态、不出现 `no_show/爽约/已爽约`。

### 3. 状态映射和公共底座边界

本轮继续复用小程序 adapter 薄封装的面试九态展示 helper：

```text
pending_confirmation -> 待确认
accepted -> 已接受
rejected -> 已拒绝
cancelled -> 已取消
expired -> 已超时
pending_interview -> 待面试
completed -> 已完成
passed -> 面试通过
not_passed -> 暂未通过
```

说明：

1. 本轮只消费既有 API/shared-kernel 面试读契约，不新增或修改状态机、DTO、流程、权限或字段字典。
2. 小程序不展示平台线索池状态 `待分配`、`待跟进`、`跟进中`、`已完单`。
3. 小程序不展示 `no_show`、`爽约`、`已爽约`。
4. API `statusHistory.sourceType = platform` 在小程序里映射为中性的“进度同步”，不暴露平台线索池语义。
5. 当前 `@nuanyi/mp` 仍未声明 `@nuanyi/shared-kernel` 依赖；本轮遵守“不改根依赖或 lockfile”，以 adapter 内兼容类型消费 API 返回。后续若允许调整依赖，可替换为直接 import shared-kernel DTO。

### 4. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin
```

结果：

1. 面试 read API 源码 guard：通过。
2. 投递记录源码 guard：通过。
3. 面试消息源码 guard：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp typecheck`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
8. `git diff --check`：通过。
9. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成，目录时间为 `2026-07-02 11:07:26`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

本轮改了运行时 JS 和页面加载逻辑，微信开发者工具如已打开旧产物，需要刷新/重新编译该预览目录；若仍指向旧 worktree，需要重新导入以上目录。

### 5. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 6. 剩余风险和后续任务

1. `mp-request` 当前仍依赖既有小程序会话/环境配置；API 服务端需要的 `x-miniapp-session-user-id` 真实注入链路不在本轮范围内，未配置时 adapter 会回退 fixture。
2. 真实消息 API 仍未接入；消息页/浮层当前只消费面试 read 数据派生通知或使用 fixture，不做已读状态变更。
3. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应刷新或重新导入本工位 `apps/mp/dist/build/mp-weixin`。

## MP-INTERVIEW-DETAIL-POLISH-01 面试详情体验收口

更新日期：2026-07-02

### 1. 本轮目标

本轮从本地 `main` 最新提交 `2c8a5f9 docs(lead): record merge sweep and next dispatch` 切出 `fix/mp-interview-detail-polish-20260702`，基于上一刀已合入 `main` 的面试 read API 接入，优化小程序面试详情、消息跳转、空态和加载态。

硬边界：

1. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
2. 不接真实消息 API，不新增消息 DTO，不做假已读或假消息状态变更。
3. 页面不直接拼接口、不直接调用 `uni.request`，仍通过 adapter/mapper。
4. 不展示平台线索池状态，不引入 `no_show`、`爽约`、`已爽约`。
5. 不新增主 tab，消息仍是页面/浮层入口。

### 2. 实际改动

本轮修改：

```text
apps/mp/scripts/verify-miniapp-interview-message-source.ts
apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
apps/mp/src/adapters/fixtures/messages.fixture.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/adapters/mp-navigation.ts
apps/mp/src/components/MessagePanel.vue
apps/mp/src/pages/applications/detail.vue
apps/mp/src/pages/messages/index.vue
apps/mp/src/pages/records/index.vue
apps/mp/src/types/models.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. `MockNavigationTarget` 增加端内 `focus: 'interview'`，`mp-navigation.ts` 统一生成 `focus=interview` 跳转参数；这是小程序内部导航 view model，不是跨端 DTO。
2. 面试通知 fixture 和 API 派生消息都携带 `focus: 'interview'`，消息页和消息浮层点击后进入对应投递详情并聚焦面试进展。
3. 记录页“面试”tab 的卡片也跳到投递详情的面试视图，并增加“查看投递详情和面试安排”文字提示。
4. `mp-adapter.ts` 新增 `loadRecordDataWithState`、`loadApplicationDetailWithState`、`loadMessagesWithState`，保留原 `load*` 兼容入口；页面只消费 adapter 返回的 source/notice，不直连 API。
5. 投递详情页补充“正在同步面试进展”、失败 fallback、来自面试通知的聚焦提示、无面试安排空态和重试按钮。
6. 记录页补充面试进展同步中、失败 fallback、本地预览说明和无面试安排空态。
7. 消息页补充面试通知同步中、失败 fallback、真实消息 API 尚未接入说明；“全部已读”仍是既有 toast，不改变真实已读状态。
8. 消息浮层补充“点开查看面试安排”的文字与 aria 语义，状态仍用 badge + 文字说明，不只靠颜色。
9. 两个面试相关 guard 增加聚焦跳转、加载/失败/空态文案和 API 边界校验。

### 3. 公共底座和业务边界

本轮只优化端内展示和导航，不新增或修改面试九态、投递状态、线索状态、消息 DTO、流程或权限。

已检查并遵守：

1. 面试状态展示仍复用 `getInterviewStatusView` 的九态 view model。
2. 小程序不展示平台线索池状态 `待分配`、`待跟进`、`跟进中`、`已完单`。
3. 小程序不展示 `no_show`、`爽约`、`已爽约`。
4. 消息不会反向驱动业务状态；点击只导航到投递/面试详情视图。
5. 真实消息 API 仍未接入，未做假已读或假状态变更。

### 4. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/app.js apps/mp/dist/build/mp-weixin/pages/applications/detail.js apps/mp/dist/build/mp-weixin/pages/messages/index.js apps/mp/dist/build/mp-weixin/pages/records/index.js
```

结果：

1. 面试 read API 源码 guard：通过。
2. 面试消息源码 guard：通过。
3. 投递记录源码 guard：通过。
4. `pnpm --filter @nuanyi/mp lint`：通过。
5. `pnpm --filter @nuanyi/mp typecheck`：通过。
6. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
8. `git diff --check`：通过。
9. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；目录和关键产物 `app.js`、`pages/applications/detail.js`、`pages/messages/index.js`、`pages/records/index.js` 时间为 `2026-07-02 11:18:50`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

本轮改了页面跳转和运行时文案，微信开发者工具如已打开旧产物，需要刷新/重新编译该预览目录；若仍指向旧 worktree，需要重新导入以上目录。

### 5. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 6. 剩余风险和后续任务

1. 真实消息 API 仍未接入；当前消息页/浮层只展示面试 read 数据派生通知或 fixture，不会改变已读状态。
2. 小程序真实会话/header 注入不在本轮范围内；API 同步失败时页面会显示 fallback 文案并保留本地可用展示。
3. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应刷新或重新导入本工位 `apps/mp/dist/build/mp-weixin`。

## MP-INTERVIEW-ACTIONS-API-INTEGRATION-01 面试动作 API 接入

更新日期：2026-07-02

### 1. 本轮目标

本轮从本地 `main` 最新提交 `d3b846a docs(lead): record latest integration and dispatch` 切出 `feat/mp-interview-actions-api-20260702`，基于已进入 `main` 的小程序面试动作接口，最小接入求职者侧接受/拒绝面试。

接口范围：

```text
POST /api/v1/miniapp/interviews/:interviewId/actions/accept
POST /api/v1/miniapp/interviews/:interviewId/actions/reject
```

硬边界：

1. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
2. 不接真实消息已读，不新增消息 DTO，不做假已读或假消息状态变更。
3. 页面不直接拼接口、不直接调用 `uni.request`，动作和 read 刷新都走 adapter/mapper。
4. 只在 `pending_confirmation` 展示接受/拒绝按钮；其它状态展示文字说明，不给假按钮。
5. 不展示平台线索池状态，不引入 `no_show`、`爽约`、`已爽约`。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/scripts/verify-miniapp-application-record-source.ts
apps/mp/scripts/verify-miniapp-interview-actions-source.ts
apps/mp/src/adapters/miniapp-interview-api.ts
apps/mp/src/adapters/miniapp-interview-mapper.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/pages/applications/detail.vue
docs/tasks/mp/task-handoff.md
```

功能说明：

1. `miniapp-interview-api.ts`：新增 `acceptMiniappInterview`、`rejectMiniappInterview`，集中调用两个 action API；路径显式声明在 adapter 层，页面不拼接接口。
2. `miniapp-interview-mapper.ts`：新增 `MiniappInterviewActionResponse` 和 `mapMiniappInterviewActionResponse`，动作响应继续映射为既有 `MiniappInterviewViewModel`。
3. `mp-adapter.ts`：新增 `acceptInterviewInvitation`、`rejectInterviewInvitation`；真实 API 模式下先提交动作，再 `fetchMiniappInterviewDetail` 刷新 read 数据，并通过 `mergeInterviewRecordsFromApi` 合并记录/详情展示。
4. `applications/detail.vue`：仅 `application.interview.status === 'pending_confirmation'` 展示接受/拒绝按钮；提交中禁用按钮并显示“正在接受/正在拒绝”，防止重复点击。
5. 动作失败或预览模式下只展示用户友好中文提示，不透出后端内部 Error 字符串。
6. 非待确认状态不展示动作按钮，只展示“当前状态不需要你确认操作”的说明。
7. 新增 `verify-miniapp-interview-actions-source.ts`，并更新记录页 guard，锁住动作 API 只能在 adapter 层、页面不直连、不做消息已读、不带平台线索池状态和 no-show 文案。

### 3. 刷新策略和公共底座边界

刷新策略：

1. 接受/拒绝提交成功后，adapter 使用返回的 `interviewId` 再调用 `GET /api/v1/miniapp/interviews/:interviewId`。
2. 详情 read 数据进入 `mergeInterviewRecordsFromApi`，因此投递详情立即刷新，记录页下次进入也使用同一份合并后的数据。
3. API 失败时不本地伪造 `accepted/rejected` 状态；页面保持原展示并提示稍后重试。
4. 本地预览或未启用 API 时不伪造成功，只提示真实动作需要登录态和 API 接通。

公共底座判断：

1. 本轮只消费既有 API/shared-kernel 面试动作契约，不新增或修改面试状态机、DTO、流程、权限或字段字典。
2. 面试状态展示仍复用 `getInterviewStatusView` 的九态 view model。
3. 小程序不展示平台线索池状态 `待分配`、`待跟进`、`跟进中`、`已完单`。
4. 小程序不展示 `no_show`、`爽约`、`已爽约`。
5. 消息不会反向驱动业务状态；本轮没有任何真实或模拟已读状态变更。

### 4. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-actions-source.ts
node apps/mp/scripts/verify-miniapp-application-record-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-read-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-interview-message-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/app.js apps/mp/dist/build/mp-weixin/pages/applications/detail.js
```

结果：

1. 面试动作源码 guard：通过。
2. 投递记录源码 guard：通过。
3. 面试 read API 源码 guard：通过。
4. 面试消息源码 guard：通过。
5. `pnpm --filter @nuanyi/mp lint`：通过。
6. `pnpm --filter @nuanyi/mp typecheck`：通过。
7. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
8. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
9. `git diff --check`：通过。
10. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；目录、`app.js`、`pages/applications/detail.js` 时间为 `2026-07-02 11:39:46`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

本轮改了详情页运行时动作和 adapter，请在微信开发者工具里刷新/重新编译该预览目录；若仍指向旧 worktree，需要重新导入以上目录。

### 5. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 6. 剩余风险和后续任务

1. 小程序真实会话/header 注入不在本轮范围内；如果 API 因登录态缺失返回失败，页面会显示中文 fallback，不会伪造状态成功。
2. 真实消息 API/消息已读仍未接入；接受/拒绝面试不会改变消息已读状态。
3. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应刷新或重新导入本工位 `apps/mp/dist/build/mp-weixin`。
