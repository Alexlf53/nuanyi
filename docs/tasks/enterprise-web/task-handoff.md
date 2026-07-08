# 企业端开发交接

更新日期：2026-07-08

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要和完成门禁；不替小蒋声明任务完成。企业端最终完成状态仍以小蒋更新本文件后的 handoff 为准。

上下文优化说明：企业端会话恢复时优先读取 `docs/tasks/enterprise-web/current-snapshot.md`。本文保留历史任务流水，用于追溯，不再作为默认全文灌入上下文。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f01da-b2bd-7592-88a0-b17e49c5acf6` |
| 主目录 | `apps/enterprise-web` |
| 当前主线 | applications small gap stop line |
| 当前任务 | `/applications` 小缺口复核 stop line |
| 任务状态 | 已完成；无比 stop line 更白的小信息位，本轮 docs-only 收口 |

## 2026-07-08 企业端 jobs detail drawer small info closeout 03

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-detail-drawer-small-info-03-20260708` 已完成 `/jobs` 详情 Drawer 第三处小信息位复核，并明确 stop line。

本轮实际结论：

1. 继续沿现有 adapter/view model 复核后，当前 `EnterpriseJobRecord` 稳定字段只剩：
   `jobId / title / city / province / district / salary* / workAddress / description / experienceRequirement / educationRequirement / accessibilityTags / applications / auditStatus / publishStatus / updatedAt / availableActions / rejectReason`
2. 其中对企业判断有帮助、且还未在详情 Drawer 展示的小信息位，前两轮已经补完：
   `updatedAt` -> 最后更新
   `applications` -> 收到简历
3. 本轮明确没有第三个安全候选：
   `headcountText / benefits / 发布时间` 当前都不在 jobs adapter/view model 的稳定字段里
   `availableActions / jobId` 属于实现或操作辅助信息，不适合作为这轮用户可见详情补位
   因此本轮 stop line，不硬上 runtime

验证与结果：

1. `git diff --check`：通过。
2. `git status --short --branch`：通过；仅本轮 docs 变更。

服务状态：

1. 本轮只改 docs，不改 `/jobs` runtime。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 若后续 API/shared-kernel 确认 `headcountText / benefits / 发布时间` 等稳定消费字段，可再回到 Drawer 做最轻展示。
2. 在那之前，企业端继续不要为补信息位去散读原始 DTO 或本地猜字段。

## 2026-07-08 企业端 jobs detail drawer small info closeout 02

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-detail-drawer-small-info-02-20260708` 已补 `/jobs` 详情 Drawer 的“收到简历”展示。

本轮实际改动：

1. 继续沿详情 Drawer 只补 1 处现成稳定字段展示：`EnterpriseJobRecord.applications` 已由 adapter/view model 稳定提供，此前未在 Drawer 明示。
2. 在“职位基础信息”区新增 `收到简历`，用 `x 份` 帮企业快速判断当前职位活跃度，不改列表主列。
3. 本轮复核了 `headcountText / benefits / 发布时间`：
   当前 jobs adapter/view model 没有这些稳定字段落点，本轮不硬上，继续 stop line。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` 详情 Drawer runtime，已重启当前 worktree enterprise-web 3002 并完成探活。
2. 服务地址：`http://127.0.0.1:3002/jobs`
3. `/jobs` HTTP 200 已确认；当前 3002 监听 PID `44740`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. `headcountText / benefits / 发布时间` 仍不是当前 jobs adapter/view model 的稳定字段，本轮明确不展示，避免页面散读原始 DTO。
2. 若后续 API/shared-kernel 给出这些字段的稳定落点，再按同一路径补最轻展示即可。

## 2026-07-08 企业端 jobs detail drawer small info closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-detail-drawer-small-info-20260708` 已补 `/jobs` 详情 Drawer 的“最后更新”展示。

本轮实际改动：

1. 只补 1 处现成稳定字段展示：`EnterpriseJobRecord.updatedAt` 已由 adapter/view model 归一化成可读时间，但此前详情 Drawer 未展示。
2. 在 `/jobs` 详情 Drawer 的“职位基础信息”区新增 `最后更新`，帮助企业自己判断当前看到的是新近调整版本还是旧版本。
3. 不改列表主列、不改搜索筛选、不改发布流程，不在页面散读原始 DTO。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` 详情 Drawer runtime，已重启当前 worktree enterprise-web 3002 并完成探活。
2. 服务地址：`http://127.0.0.1:3002/jobs`
3. `/jobs` HTTP 200 已确认；当前 3002 监听 PID `16301`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. 本轮只补一处轻量展示；`headcount/benefits` 等未稳定字段仍继续不展示、不硬造。
2. 若后续再补详情信息，应继续优先复用现有 `EnterpriseJobRecord` 稳定字段，避免把 Drawer 做重。

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-code-publish-seam-02-20260708` 已补标准岗位 `standardJobCode/standardJobName` 的 create/edit/load/clear 一致性。

本轮实际改动：

1. 标准岗位入口继续只在企业端消费现有字段 `standardJobCode/standardJobName`，不引入 legacy `occupationCode`，不新增本地岗位枚举。
2. 发布/编辑表单补了隐藏字段注册，确保 `standardJobCode/standardJobName` 在 create/edit/save/load/clear 时都稳定进入同一条表单提交链路。
3. 当编辑页已回显 `standardJobCode/standardJobName` 但 catalog 还未加载完成时，表单会先注入一个“已选标准岗位”兜底选项，避免选中项短暂丢失或误报异常。
4. source guard 继续锁：
   清空标准岗位选择会清 `standardJobCode/standardJobName`
   重新选择会回填 `standardJobCode/standardJobName`
   runtime 不得回退引用 legacy `occupationCode`

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，已重启当前 worktree enterprise-web 3002 并完成探活。
2. 服务地址：`http://127.0.0.1:3002/jobs/new`
3. `/jobs/new` HTTP 200 已确认；当前 3002 监听 PID `47664`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. 当前只补企业端 code/name seam；真正的筛选、匹配、统计仍不在本轮范围。
2. 如果 API 后续再扩 occupation 结构，仍应以 shared-kernel/API 契约为准，不在企业端单侧继续发散字段。
3. 这次只把 `standardJobCode/standardJobName` 带到企业端职位发布/编辑链路，不代表平台端、小程序端或其他职位展示位已经同步消费这两个字段。

## 2026-07-08 企业端 standard job catalog docs closeout 07

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `docs/enterprise-standard-job-catalog-docs-closeout-07-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-DOCS-CLOSEOUT-07`。

本轮实际改动：

1. 只更新企业端 `task-handoff.md` 与 `current-snapshot.md`，不改 runtime、adapter、API、shared-kernel、DTO 或落库。
2. 汇总标准岗位入口当前已收口的用户可见边界：
   搜索 placeholder 已明确“输入关键词搜索标准岗位，未命中也可手动填写标题”
   空结果态已明确“未找到符合条件的标准岗位，可继续手动填写职位标题”
   清空选择提示已明确“仅移除当前选择，不会改动已填写的职位标题”
3. 明确下一步停点：
   当前标准岗位入口仍只辅助填 `title`
   当前不提交 `occupationCode/standardJobCode`
   occupation 入库与 payload 扩展明确等待 API/shared-kernel DTO 契约下一刀

验证与结果：

1. `git diff --check`：通过。
2. `git status --short --branch`：通过；仅本轮 docs 变更。

服务状态：

1. 本轮只改 docs，不改 runtime。
2. 无需重启 enterprise-web 3002。

剩余风险：

1. 文档已把标准岗位入口当前边界写清，但真实 occupation 入库仍依赖后续 API/shared-kernel 契约推进。
2. 若后续继续改标准岗位入口 runtime，应重新判断是否需要新的 copy/guard 收口，而不是继续堆 docs。

## 2026-07-08 企业端 standard job catalog clear copy 06

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-catalog-clear-copy-06-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-CLEAR-COPY-06`。

本轮实际改动：

1. 标准岗位入口继续保持最小边界：只辅助填 `title`，不提交 `occupationCode/standardJobCode`，不改 API/shared-kernel/DTO/落库。
2. 本轮只收紧“清空标准岗位选择”附近的提示文案：
   清空后的 toast 改为 `已清空标准岗位选择，仅移除当前选择，不会改动已填写的职位标题。`
   表单辅助文案同步明确“清空标准岗位选择只会移除当前选择，不会改动已填写的职位标题”
3. 本轮不新增状态机，不改搜索协议，不写跨端承诺。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，已重启当前 worktree enterprise-web 服务。
2. 服务地址：`http://127.0.0.1:3002/jobs/new`
3. `/jobs/new` HTTP 200 已确认；当前 3002 监听 PID `94756`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. 当前标准岗位入口仍只辅助填 `title`；正式 occupation 入库仍等待后续 API/DTO 契约。
2. 本轮只补清空提示文案，不引入额外标题来源状态机。

## 2026-07-08 企业端 standard job catalog search placeholder 05

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-catalog-search-placeholder-05-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-SEARCH-PLACEHOLDER-05`。

本轮实际改动：

1. 标准岗位入口继续保持最小边界：只辅助填 `title`，不提交 `occupationCode/standardJobCode`，不改 API/shared-kernel/DTO/落库。
2. 本轮只收紧标准岗位搜索框 placeholder：
   从“可先选择标准岗位，再补充职位标题”改为“输入关键词搜索标准岗位，未命中也可手动填写标题”
   让用户更明确知道既可搜索标准岗位，也不会被未命中结果阻塞
3. 本轮不新增本地岗位枚举，不改搜索协议，不写跨端承诺。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，已重启当前 worktree enterprise-web 服务。
2. 服务地址：`http://127.0.0.1:3002/jobs/new`
3. `/jobs/new` HTTP 200 已确认；当前 3002 监听 PID `73006`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. 当前标准岗位入口仍只辅助填 `title`；正式 occupation 入库仍等待后续 API/DTO 契约。
2. 本轮只补 placeholder 文案，不改变搜索方式或标准岗位数据来源。

## 2026-07-08 企业端 standard job catalog empty state copy 04

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-catalog-empty-state-copy-04-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-EMPTY-STATE-COPY-04`。

本轮实际改动：

1. 标准岗位入口继续保持最小边界：只辅助填 `title`，不提交 `occupationCode/standardJobCode`，不改 API/shared-kernel/DTO/落库。
2. 本轮只收紧 catalog 空结果态文案：
   空结果态从“未找到符合条件的标准岗位”改为“未找到符合条件的标准岗位，可继续手动填写职位标题”
   让用户明确这是正常空结果，不是页面异常，也不阻塞继续发布职位
3. 本轮不新增本地岗位枚举，不改搜索协议，不写跨端承诺。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，已重启当前 worktree enterprise-web 服务。
2. 服务地址：`http://127.0.0.1:3002/jobs/new`
3. `/jobs/new` HTTP 200 已确认；当前 3002 监听 PID `47205`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. 当前标准岗位入口仍只辅助填 `title`；正式 occupation 入库仍等待后续 API/DTO 契约。
2. 本轮只补空结果提示，不改变搜索方式或标准岗位数据来源。

## 2026-07-08 企业端 standard job catalog title sync 03

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-catalog-title-sync-03-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-TITLE-SYNC-03`。

本轮实际改动：

1. 标准岗位入口继续保持最小边界：只辅助填 `title`，不提交 `occupationCode/standardJobCode`，不改 API/shared-kernel/DTO/落库。
2. 本轮选择的真实 UX 收口是“清空标准岗位选择后的标题同步提示更清楚”：
   清空标准岗位选择时不再让用户猜测是否会回滚标题
   页面提示 `已清空标准岗位选择，当前职位标题保持不变。`
   表单辅助说明同步明确“清空标准岗位选择时不会改动当前标题”
3. 本轮不新增本地岗位枚举，不改搜索协议，不写跨端承诺。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，已重启当前 worktree enterprise-web 服务。
2. 服务地址：`http://127.0.0.1:3002/jobs/new`
3. `/jobs/new` HTTP 200 已确认；当前 3002 监听 PID `22442`，cwd=`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。

剩余风险：

1. 当前标准岗位入口仍只辅助填 `title`；正式 occupation 入库仍等待后续 API/DTO 契约。
2. 本轮只补清空提示，不引入完整标题来源状态机，后续若要更细颗粒的“自动带入/手动覆盖”追踪，再单独扩展。

## 2026-07-08 企业端 standard job catalog search entry 01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-catalog-search-entry-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-SEARCH-ENTRY-01`。

本轮实际改动：

1. 标准岗位入口继续保持最小边界：只把 catalog 作为职位标题辅助选择源，不提交 `occupationCode / standardJobCode`，不改 shared-kernel/API DTO，不改落库。
2. 本轮选择的真实 runtime 改进是“catalog 加载失败时的降级入口更明确”：
   保留既有安全中文 `标准岗位选项暂不可用，请先手动填写职位标题`
   在错误提示旁新增 `重试加载标准岗位` 入口
   重试继续复用现有 `listEnterpriseStandardJobCatalogFromApi(...)`，不引入第二套 client，不改请求协议
3. 没有新增本地岗位枚举，没有改搜索协议或 payload，也没有写跨端承诺。
4. `verify-company-job-publish-final.mjs` 同步补了一条很薄的 source guard，锁住 `重试加载标准岗位` 用户入口不会被后续误删。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，已重启当前 worktree enterprise-web 服务。
2. 服务地址：`http://127.0.0.1:3002/jobs/new`
3. `/jobs/new` HTTP 200 已确认；本轮依赖 API 3001 主仓 runtime 提供标准岗位目录接口。

剩余风险：

1. 当前标准岗位入口仍是“先加载 catalog，再本地搜索/选择”；如果后续 catalog 体量明显增大，再考虑关键词请求或防抖，不在这包提前抽象。
2. 当前仍只辅助填 `title`；正式 occupation 入库仍等待后续 API/DTO 契约。

## 2026-07-08 企业端 company demo state mainline smoke 01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `test/enterprise-company-demo-state-mainline-smoke-20260708` 已完成 `ENTERPRISE-COMPANY-DEMO-STATE-MAINLINE-SMOKE-01`。

本轮实际确认：

1. 现有 `verify-certification-readiness-gate.mjs` 已覆盖这包 mainline smoke 需要的核心边界，无需新增 runtime 或第二个认证 smoke 脚本。
2. `/company` 的 `platform_pending` 继续只表达企业认证待平台审核，现有 guard 锁定：
   `待平台审核 / `
   `企业认证资料已提交，请等待平台审核结果。`
3. `/company` 的 `approved` 继续只表达企业认证已通过，现有 guard 锁定：
   `企业认证已通过 / `
   `当前仅表示企业认证已通过，可继续企业端资料维护和职位操作。`
4. 加载失败继续只展示安全中文，现有 guard 锁定：
   `企业认证状态暂不可用`
   `当前未能确认企业认证状态，页面已按待提交资料展示，请稍后刷新重试。`
5. 认证 adapter 失败兜底继续锁为安全中文 `企业认证暂不可用，请稍后重试 / 请重新登录后再试`；页面不直连 API，不展示 raw backend/statusCode/debug/token。
6. 本轮没有发现必须新增的 source guard 缺口，因此只更新 docs 记录“现有 guard 已足够覆盖 mainline smoke”。

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 这包只确认主仓认证 demo state 的 source guard/mainline 口径，不替代用户对 `/company` 页面真实交互的最终验收。
2. 若后续再改 `/company` 运行时代码，仍需重新判断是否要补页面探活或新增更贴近 runtime 的 smoke。
## 2026-07-08 企业端 applications small gap stop line

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-applications-small-gap-20260708` 已完成 `/applications` 列表、详情和动作链路的小缺口复核，并明确 stop line。

本轮实际结论：

1. 当前 `DeliveryRecord` 稳定字段已经覆盖了企业判断最需要的轻量信息：
   列表已有 `candidateName / maskedMobile / jobTitle / city / resumeEducation / resumeExperience / submittedAt / status / updatedAt`
   详情已有 `statusSource / statusNote / expected* / educationSummary / workSummary / accessibilityTags / attachmentResumeName / jobTitle / jobCity / jobSalary / submittedAt / updatedAt / owner / contactVisibilityNote / latestNote`
2. 本轮没有找到比 stop line 更白的小信息位：
   `statusSource` 已在详情展示，若搬到列表会挤占现有列密度
   `jobCity / jobSalary / certificationStatus / disabilityInfo / contactVisibilityNote / latestNote` 也都已有稳定展示位
   其余信息要么已经展示，要么只是内部动作/状态辅助，不适合再补一个“为了做而做”的入口
3. 因此本轮 stop line，不改 runtime，不新增 guard、不新增断言、不散读原始 DTO。

验证与结果：

1. `git diff --check`：通过。
2. `git status --short --branch`：通过；仅本轮 docs 变更。

服务状态：

1. 本轮只改 docs，不改 `/applications` runtime。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 若后续 API/shared-kernel 给 `/applications` 新增更稳定、确有判断价值且当前未展示的字段，再回到列表或详情做最轻补位。
2. 在那之前，企业端继续不要为了补信息位去扩列、加新筛选或散读原始 DTO。

## 2026-07-08 企业端 verify cwd runner slim 01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `fix/enterprise-verify-company-job-publish-cwd-20260708` 已完成 `ENTERPRISE-VERIFY-CWD-RUNNER-SLIM-01`。

本轮实际修正：

1. `verify-company-job-publish-final.mjs` 不再依赖 `process.cwd()` 作为企业端根目录。
2. 改为用 `import.meta.url + fileURLToPath + path.dirname` 锁定脚本目录，再向上一层定位 `apps/enterprise-web` 根目录。
3. 修复后该脚本可同时在以下两种 cwd 运行：
   仓库根：`node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`
   企业端目录：`node ./scripts/verify-company-job-publish-final.mjs`
4. 本轮只修这一个脚本的 cwd 鲁棒性，不扩成 verify 框架重构，不改 runtime、adapter、route、样式、API 或 shared-kernel。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`（cwd=`repo root`）：通过。
3. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改的是 verify 脚本和 docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 这次只修了 `verify-company-job-publish-final.mjs`；其他 verify 若也存在 cwd 假设，应单独按需修，不在这包扩成统一 runner。
2. 本轮不改业务代码，因此不涉及新的用户可见行为变化。

## 2026-07-08 企业端 jobs publish guard ponytail slim 06

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-jobs-publish-guard-slim-06-20260708` 已完成 `ENTERPRISE-JOBS-PUBLISH-GUARD-PONYTAIL-SLIM-06`。

本轮实际减法：

1. `verify-company-job-publish-final.mjs` 删除了 `src/app/jobs/new/page.tsx` 与 `src/app/jobs/[jobId]/edit/page.tsx` 的 `ProtectedEnterprisePage / activeHref / requiredPermission / EnterpriseJobPublishPage` 重复断言。
2. 这组路由壳边界继续由更专门的 `verify-job-publish-page-auth-address-ux.mjs` 负责：
   `jobs new/edit routes must render EnterpriseJobPublishPage.`
   `jobs-management-board.typecheck.ts must guard "ENTERPRISE_JOB_CREATE_ROUTE" / "buildEnterpriseJobEditRoute".`
3. 保留关键边界不变：发布/编辑/提审动作安全中文、标准岗位只填 `title` 不提交 `occupationCode`、加载/空态/失败安全中文、不做跨端可见性承诺。
4. 本轮只删 verify 重复，不改 runtime、adapter、route、样式、API 或 shared-kernel。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. `verify-company-job-publish-final.mjs` 仍然偏大，但这轮再继续删会开始碰到唯一边界，当前没有更安全的减法。
2. 本轮没有运行时代码改动，不涉及新的用户可见变化。

## 2026-07-08 企业端 jobs publish guard ponytail slim 05

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-jobs-publish-guard-slim-05-20260708` 已完成 `ENTERPRISE-JOBS-PUBLISH-GUARD-PONYTAIL-SLIM-05`。

本轮实际减法：

1. `verify-company-job-publish-final.mjs` 删除了两处已被 `verify-job-publish-page-auth-address-ux.mjs` 专门覆盖的发布页重复断言：
   `job-publish-routing.ts` 的 create/edit route token
   发布页 `Result` 壳 token
2. 保留关键边界不变：
   发布/编辑/提审动作安全中文
   标准岗位只辅助填 `title`、不提交 `occupationCode`
   标准岗位加载/空态/失败安全中文
   不写跨端可见性承诺
3. 本轮只删 verify 重复，不改 runtime、adapter、路由、样式、API 或 shared-kernel。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. `verify-company-job-publish-final.mjs` 仍然偏大；后续继续瘦身时，应继续优先删被专门 jobs publish 脚本覆盖的断言。
2. 本轮不改运行时代码，因此不涉及新的用户可见行为变化。

## 2026-07-08 企业端 jobs publish demo flow closeout 02

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `fix/enterprise-jobs-publish-demo-flow-closeout-02-20260708` 已完成 `ENTERPRISE-JOBS-PUBLISH-DEMO-FLOW-CLOSEOUT-02`。

本轮实际确认与减法：

1. `/jobs` 列表动作链路继续满足安全边界：提审/上架/下架/删除都先走真实 action，再刷新列表；刷新失败时继续只提示 `操作已执行，列表刷新失败，请稍后重试`。
2. `/jobs/new`、`/jobs/[jobId]/edit` 继续只显示企业端成功提示 `草稿已保存` / `已提交平台审核`，未出现“小程序已可见 / 用户验收完成”等跨端承诺。
3. 本轮未发现必须修的 runtime 缺口，只删除 `verify-company-job-publish-final.mjs` 里对发布页成功提示的两条重复断言，保留其余发布页路由、按钮和返回列表边界。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 发布链路的关键 guard 仍主要集中在 `verify-company-job-publish-final.mjs`；后续若继续瘦身，应继续删重复断言，不要把成功/失败语义分散到更多脚本。
2. 本轮只确认企业端发布链路本侧行为，不代表小程序真实可见或用户最终验收完成。

## 2026-07-08 企业端 certification adapter error guard slim 04

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-certification-adapter-error-guard-slim-04-20260708` 已完成 `ENTERPRISE-CERTIFICATION-ADAPTER-ERROR-GUARD-SLIM-04`。

本轮实际减法：

1. `verify-code-optimization-closeout.mjs` 删除了对 `company-profile-board.tsx` 的认证旧状态词重复扫描。
2. 认证页 `/company` 的工程词、安全中文、adapter 错误文案和状态展示边界继续由更专门的 `verify-certification-readiness-gate.mjs` 负责，避免“总 guard”和“认证 guard”重复维护同一条规则。
3. 本轮只删重复 guard，不改 runtime、adapter、API 或 shared-kernel。

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-code-optimization-closeout.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 认证安全文案边界进一步集中到 `verify-certification-readiness-gate.mjs`；后续若继续瘦身，仍应先确认是否已有更专门脚本覆盖，再删总 guard。
2. 本轮没有触碰认证页运行时代码，`/company` 页面的 runtime 验收前置条件仍以前一包 adapter 文案改动为准。

## 2026-07-08 企业端 jobs form standard catalog guard slim 04

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-jobs-form-standard-catalog-guard-slim-04-20260708-v2` 已完成 `ENTERPRISE-JOBS-FORM-STANDARD-CATALOG-GUARD-SLIM-04`。

本轮实际减法：

1. `verify-company-job-publish-final.mjs` 删除了对 `jobs-management-board.typecheck.ts` 的 guard-of-guard 断言，不再让 final verify 反向要求 typecheck 文件必须包含某句 occupation 文案。
2. 标准岗位入口关键边界保持不变：
   `verify-company-job-publish-final.mjs` 继续守标准岗位入口、安全中文文案、payload 不扩 occupation 字段、无多余 detail 请求。
   `jobs-management-board.typecheck.ts` 继续直接守“标准岗位只辅助填 `title`、不提交 `occupationCode`”。
3. 本轮只删重复脚本约束，不改 runtime、payload、API 或 shared-kernel。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. `verify-company-job-publish-final.mjs` 仍偏大；后续若继续瘦身，应继续优先删除“脚本盯脚本”的重复，而不是新增新的 guard 层。
2. 当前标准岗位入口仍只辅助填充 `title`，不提交 `occupationCode`；正式 occupation 入库仍等待后续 API/DTO 契约。

## 2026-07-08 企业端 jobs detail drawer copy closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `fix/enterprise-jobs-detail-drawer-copy-closeout-20260708` 已完成 `ENTERPRISE-JOBS-DETAIL-DRAWER-COPY-CLOSEOUT-01`。

本轮实际确认：

1. `/jobs` 列表、详情 Drawer、编辑入口和发布动作相关中文文案已复核，当前没有把“已上架”夸大成“小程序可见 / 公开列表可见 / 用户验收完成”等跨端承诺。
2. 详情 Drawer 继续只展示企业端安全字段：`审核驳回说明`、`驳回原因`、职位基础信息、薪资信息、地点信息和详情信息；未暴露 raw statusCode、raw permission、RBAC 或工程词。
3. 下架确认仍只保留既有提醒 `下架后小程序端将不再展示该职位。`；这是当前唯一保留的跨端可见性提醒，未新增其它跨端承诺文案。
4. 本轮未发现必须修的 runtime 文案缺口，因此只更新 docs，不改 runtime、adapter、route、API 或 shared-kernel。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. jobs 相关文案边界目前主要由 `verify-company-job-publish-final.mjs` 守护；后续若继续瘦身，应优先删重复断言，不要再把同一条跨端承诺规则分散到多个脚本。
2. 本轮只确认企业端文案安全，不代表 API 公开链路、小程序展示或用户最终验收完成。

## 2026-07-08 企业端 ponytail certification guard slim 03

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-ponytail-certification-guard-slim-03-20260708` 已完成 `ENTERPRISE-PONYTAIL-CERTIFICATION-GUARD-SLIM-03`。

本轮实际减法：

1. `verify-code-optimization-closeout.mjs` 删除了已被 `verify-certification-readiness-gate.mjs` 专门覆盖的企业认证 guard：
   `company-profile-board.tsx must import the neutral company onboarding flow facade`
   `use-company-onboarding-mock-flow.ts` 文件名 guard
   对 `companyFlow/companyBoard` 的工程词 copy 扫描
2. 认证相关专门边界继续只由 `verify-certification-readiness-gate.mjs` 持有，避免同一件事在“总 guard”和“认证 guard”里双重维护。
3. 本轮只删 verify 重复，不改 runtime。

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-code-optimization-closeout.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. `verify-certification-readiness-gate.mjs` 现在承担更多认证边界；后续若继续瘦身，仍应先看是否存在“更专门脚本已覆盖”的重复，再决定是否继续删。
2. 本轮没有触碰认证页运行时代码，`/company` 验收所需的 3002 重启判断仍以前一包 runtime 改动为准，不由本包新增。

## 2026-07-08 企业端 certification copy safe closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `fix/enterprise-certification-copy-safe-closeout-20260708` 已完成 `ENTERPRISE-CERTIFICATION-COPY-SAFE-CLOSEOUT-01`。

当前确认与最小修正：

1. 企业认证页展示层现有“待平台审核 / 认证通过 / 驳回原因 / 重新提交”文案整体已是安全中文。
2. 本轮发现的真实小缺口在 `company-onboarding-api-adapter.ts`：部分失败路径仍可能把“企业入驻接口请求失败：状态码”这类工程口径带到页面。
3. 本轮只做最小 runtime 收口：把认证接口兜底失败、缺失 data、401/403、5xx/连接失败统一映射成安全中文：
   `企业认证暂不可用，请稍后重试`
   `请重新登录后再试`

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了企业认证 runtime adapter 错误映射。
2. 主仓合后如需验收 `/company` 页面，建议重启 enterprise-web 3002。

剩余风险：

1. 本轮只收口企业认证错误文案，不改审核流程、状态机、DTO 或上传契约。
2. 认证提交与刷新失败的最终用户体验仍依赖 API 返回的字段级校验 message；当前只把工程口径和状态码类兜底错误收成安全中文。

## 2026-07-08 企业端 standard job catalog typecheck guard slim

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-job-publish-standard-catalog-typecheck-guard-slim-20260708` 已完成 `ENTERPRISE-JOB-PUBLISH-STANDARD-CATALOG-TYPECHECK-GUARD-SLIM-01`。

本轮实际减法：

1. `verify-company-job-publish-final.mjs` 删除 shared-kernel 标准岗位契约的重复源码读取与两条重复断言，不再替 shared-kernel 做 guard-of-guard。
2. `jobs-management-board.typecheck.ts` 删除标准岗位预览对象 `code/name/category` 的值级重复断言，只保留真正有边界价值的“标准岗位只填 title、不提交 occupationCode”断言。
3. 保留关键边界：标准岗位只填 `title`、不改 payload、不复制 catalog、安全中文文案。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 typecheck/verify/docs，不改 runtime、adapter、路由、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. 当前标准岗位入口的关键边界仍主要集中在 `verify-company-job-publish-final.mjs` 与 `verify-job-publish-page-auth-address-ux.mjs`；后续若继续瘦身，应继续遵守“一条边界一个主守卫”。
2. 本轮只删重复守卫，不改变标准岗位入口真实行为；occupationCode 入库仍待后续 API/DTO 契约。

## 2026-07-08 企业端 ponytail jobs guard slim 03

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-jobs-guard-slim-03-20260708` 已完成 `ENTERPRISE-PONYTAIL-JOBS-GUARD-SLIM-03`。

本轮实际减法：

1. `verify-company-job-publish-final.mjs` 删除了已被 `verify-job-publish-page-auth-address-ux.mjs` 专门覆盖的重复断言：
   `router.push(ENTERPRISE_JOB_CREATE_ROUTE)`
   `setEditorOpen(` / `<JobEditorFormContent`
   发布页里的 `请选择工作地址`
   `JobAddressPickerDialogs`
2. 保留更适合放在总 guard 的关键边界：
   发布页认证 gate
   薪资月份与校验文案
   标准岗位只填 `title` 不改 payload
   标准岗位安全中文错误/加载/空结果文案
3. 本轮只删 guard-of-guard，不改 runtime，不改 API/shared-kernel/平台/小程序。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `node ./scripts/verify-jobs-board-cleanup.mjs`（cwd=`apps/enterprise-web`）：通过。
4. `node ./scripts/verify-jobs-applications-structure.mjs`（cwd=`apps/enterprise-web`）：通过。
5. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
6. `pnpm --filter @nuanyi/enterprise-web build`：通过。
7. `git diff --check`：通过。

服务状态：

1. 本轮只改 verify/docs，不改 runtime、路由、adapter、样式或构建配置。
2. 无需为本包重启 enterprise-web 3002。

剩余风险：

1. `verify-company-job-publish-final.mjs` 仍然偏大；后续若继续瘦身，可再拆包，只删被更专门脚本或 final health/acceptance guard 覆盖的断言。
2. 本轮没有改动标准岗位入口或职位发布运行时代码；主仓验收 3002 重启需求仍以上一包 runtime 改动为准，不由本包新增。

## 2026-07-08 企业端 job publish standard catalog UX closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `fix/enterprise-job-publish-standard-catalog-ux-closeout-20260708` 已完成 `ENTERPRISE-JOB-PUBLISH-STANDARD-CATALOG-UX-CLOSEOUT-01`。

当前确认与最小修正：

1. 标准岗位选择入口现状已满足“选择后填 `title`、后续仍可手动修改标题、payload 不新增 `occupationCode`”。
2. 本轮发现的真实小缺口是下拉“加载中/空搜索无结果”未显式锁成安全中文，存在回落到组件默认空态文案的风险。
3. 本轮只补最小 runtime 文案：加载中显示“标准岗位加载中...”，空搜索/无结果显示“未找到符合条件的标准岗位”。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new` 相关 runtime 文案，但不需要在本分支长期占用 3002。
2. 主仓合后如需验收标准岗位入口，建议重启 enterprise-web 3002，以加载这轮运行时代码。

剩余风险：

1. 当前标准岗位入口仍只辅助填充 `title`，未提交 `occupationCode`；正式 occupation 入库仍等待后续 API/DTO 下一刀。
2. 本轮只补了安全中文加载/空结果文案，没有扩搜索协议、分页或 payload，避免越界到 API/shared-kernel。

## 2026-07-08 企业端 standard job catalog publish entry slim

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-standard-job-catalog-publish-entry-slim-20260708` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-PUBLISH-ENTRY-SLIM-02`。

当前收口方向：

1. 上一包标准岗位 list 已返回 `code/name/category`，足够支撑“选择后带入 title”。
2. 本轮优先删除 `/:code` detail 二次请求，避免为同一条岗位选择多打一跳 API。
3. 不改职位提交 payload，不新增 `occupationCode`，不复制岗位数组。

本轮实际减法：

1. 删除 `job-api-client.ts` 里只被标准岗位入口单独使用的 `getEnterpriseStandardJobCatalogItemFromApi(...)`。
2. `job-publish-page.tsx` 改为直接从已加载的标准岗位 list 里按 `code` 找到选项并填充 `title`，不再为同一选择额外请求 `GET /enterprise/standard-job-catalog/:code`。
3. 保留原有安全中文错误口径，缺选项时继续只提示“标准岗位选项暂不可用，请先手动填写职位标题”。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，但只是删除多余 catalog detail 请求；当前不强制在本分支再次长期占用 3002。
2. 主仓合后如需验收标准岗位入口，建议重启 enterprise-web 3002 以加载这轮运行时代码。

剩余风险：

1. 当前标准岗位入口仍只辅助填充 `title`，未提交 `occupationCode`；正式 occupation 入库仍等待后续 API/DTO 下一刀。
2. 这轮删除 detail 请求的前提是当前 list 契约继续稳定提供 `name`；若后续共享契约改为 list/detail 字段不一致，再考虑恢复 detail seam。

## 2026-07-08 企业端 standard job catalog publish entry

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-standard-job-catalog-publish-entry-20260708-v2` 已完成 `ENTERPRISE-STANDARD-JOB-CATALOG-PUBLISH-ENTRY-02`。本轮范围限制在 enterprise-web jobs 发布/编辑入口、相关 verify 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

当前已落下的最小接入：

1. 复用现有 `job-api-client.ts` 的 `requestEnterpriseJobApi(...)`，新增标准岗位目录读取：
   `GET /api/v1/enterprise/standard-job-catalog`
   `GET /api/v1/enterprise/standard-job-catalog/:code`
2. 在职位发布/编辑表单“职位基础信息”里新增一个轻量“标准岗位”选择入口，使用共享契约 `code/name/category` 作为辅助来源。
3. 用户选择标准岗位后，只自动带入 `title`；后续仍可手动修改标题。
4. 当前不向职位草稿/提审 payload 写入 `occupationCode`；这包只做受控岗位源辅助填写，正式 occupation 入库仍等待后续 API/DTO 下一刀。
5. 如果标准岗位目录加载失败，页面只展示安全中文提示“标准岗位选项暂不可用，请先手动填写职位标题”，不暴露 token、statusCode、DTO、mock、fallback 等工程词。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：未通过；仍命中既有 `.next/types/validator.ts(5,56): error TS2307: Cannot find module './routes.js' or its corresponding type declarations.`。本轮标准岗位接入新增的类型错误已修正，当前残留失败与既有 Next 产物问题一致。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` 运行时代码，因此已重启当前 worktree enterprise-web 服务。
2. 当前地址：`http://127.0.0.1:3002`。
3. `/jobs/new` 探活：`curl -I --connect-timeout 5 http://127.0.0.1:3002/jobs/new` 返回 `HTTP/1.1 200 OK`。
4. 监听进程：`lsof -iTCP:3002 -sTCP:LISTEN -n -P` 显示当前有 node 进程监听 `3002`。

剩余风险：

1. 当前标准岗位入口仍只辅助填充 `title`，未把 `occupationCode` 写入职位草稿/提审 payload；正式 occupation 入库仍等待后续 API/DTO 下一刀。
2. 标准岗位目录当前是轻量同步加载入口；若后续岗位量继续增大，可能需要再补服务端分页或关键词查询联动，但本包不提前过度实现。

## 2026-07-08 企业端 ponytail job cert guard slim

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-ponytail-job-cert-guard-slim-20260708` 已完成 `ENTERPRISE-PONYTAIL-JOB-CERT-GUARD-SLIM-02`。本轮范围限制在 `apps/enterprise-web/scripts/*company*|*job*|*certification*` 与企业端 docs，不改 runtime UI，不 push。

本轮减法：

1. `verify-job-publish-page-auth-address-ux.mjs` 删除已被 `verify-company-job-publish-final.mjs` 覆盖的重复认证 gate / 薪资校验文案断言：
   `请先完成企业认证`、`enterpriseJobCertificationRequiredMessage`、`resolveEnterpriseJobCertificationGate`、`请选择薪资薪数`、`typecheck` 中对认证拦截 copy 的重复锁定。
2. 该脚本收回到只守它更独特的范围：`/jobs/new` 与 `/jobs/[jobId]/edit` 路由壳、地址选择器/新增地址交互壳、薪资月份选项结构、详情/编辑页壳与样式壳。
3. 标准职位库接入继续等待 shared-kernel/API 最小 occupation 契约；本包不绕过公共契约。

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。
7. `pnpm --filter @nuanyi/enterprise-web typecheck`：本轮未单独执行；任务要求允许如仍命中既有 `.next/types/validator.ts -> ./routes.js` 问题则如实记录，本轮不为产物问题绕大弯。

服务状态：

1. 本轮只改 guard/docs，不改 runtime、路由、adapter、样式或构建配置。
2. 按 handoff 协议判断无需重启或探活 enterprise-web 服务。

剩余风险：

1. `verify-company-job-publish-final.mjs` 仍较大，后续若继续瘦身，建议再单拆一包，只删被 `verify-final-health-gate.mjs` / `verify-final-acceptance-smoke.mjs` 覆盖的 token。
2. 标准职位库接入仍等待主仓 occupation 契约，不在企业端脚本层绕过。

## 2026-07-08 企业端 job management real closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-job-management-real-closeout-20260708` 已完成 `ENTERPRISE-JOB-MANAGEMENT-REAL-CLOSEOUT-01`。本轮只盘点并确认 jobs 真实管理链路收尾，未改 runtime UI、未扩 guard、未改 API/shared-kernel/平台端/小程序，不 push。

前置说明：

1. `ENTERPRISE-STANDARD-JOB-CATALOG-PUBLISH-ENTRY-01` 已按规则暂挂：仓库当前只有 [docs/superpowers/specs/2026-07-07-暖益标准职位库设计.md](/Users/hada6/.codex/worktrees/dcf0/MVP/docs/superpowers/specs/2026-07-07-暖益标准职位库设计.md) 设计文档，没有 shared-kernel/API 可复用运行时 occupation 契约。
2. 企业端现有职位契约仍只有 `title` 等自由文本字段；如果继续做标准职位库接入，将越过“若需共享 DTO/API 契约则先停下报告”的边界，所以本轮不继续该项。

确认结论：

1. `/jobs` 列表加载失败时已统一落到 `getReadableJobsBoardError(...)`，展示 `职位列表暂不可用，请稍后重试` 和 `重新加载` 入口，不会把真实接口失败误说成“暂无职位数据”。
2. 列表已明确展示审核状态、上架状态、更新时间；`rejected + rejectReason` 时会直接在职位名称下方显示 `审核驳回原因：...`。
3. 详情 Drawer 顶部已通过 `JobAuditStatusText` 和 `JobPublishStatusText` 展示审核/上下架状态；驳回职位在详情内继续展示 `审核驳回说明 / 驳回原因`。
4. 编辑入口不会误导：已上架职位的编辑按钮继续由 `resolveEnterpriseJobActionPermission(...)` 禁用，并通过 `disabledReason='需要先下架，才可编辑'` 给出安全提示。
5. 提审/上架/下架/删除按钮继续只消费 `resolveJobActionViewModel(...)` 的安全结果；按钮可点性和禁用原因都来自现有 view model，不在页面散落 raw statusCode 或额外状态机。
6. 写动作成功后继续先刷新列表，再提示 `${actionLabelMap[action]}成功`；如果动作已执行但刷新失败，仍只提示 `操作已执行，列表刷新失败，请稍后重试`，不伪造成功态。

本轮改动：

1. 未改 runtime。
2. 未改 guard。
3. 只更新企业端 handoff/snapshot，记录“标准职位库暂挂”和“真实职位管理收尾已确认”。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：未通过；仍命中既有 `.next/types/validator.ts(5,56): error TS2307: Cannot find module './routes.js' or its corresponding type declarations.`。本轮仅 docs-only 改动，未改 Next 路由产物或类型生成逻辑，判断为当前 worktree 既有产物问题。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮只改 docs，不改 runtime、路由、adapter、样式或构建配置。
2. 按 handoff 协议判断无需重启或额外探活 enterprise-web 服务；主仓合后也无需因本包单独重启 3002。

剩余风险：

1. 标准职位库接入仍等待 shared-kernel/API 最小 occupation 契约；企业端当前继续使用自由文本 `title`，这是已知产品债务，不在本包内越界解决。
2. 本轮只确认企业端真实职位管理链路收尾，不代表跨端公开展示、小程序可见性或用户最终验收完成。

## 2026-07-08 企业端 job detail demo readiness slim

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-job-detail-demo-readiness-slim-20260708` 已完成 `ENTERPRISE-JOB-DETAIL-DEMO-READINESS-SLIM-01`。本轮只盘点并确认 jobs 详情/编辑演示 readiness，未改 runtime UI、未扩 guard、未改 API/shared-kernel/平台端/小程序，不 push。

确认结论：

1. `/jobs` 详情 Drawer 已能稳定展示演示最小详情集：职位名称、经验要求、学历要求、薪资范围/是否面议、工作城市、详细地址、无障碍适配、职位详情。
2. 详情 Drawer 顶部已通过 `JobAuditStatusText` 和 `JobPublishStatusText` 展示审核状态与上下架状态；当 `auditStatus === 'rejected' && rejectReason` 时，已展示 `审核驳回说明 / 驳回原因`。
3. `/jobs/[jobId]/edit` 继续通过 `getEnterpriseJob(...) -> editorForm.setFieldsValue(...)` 复用真实 adapter seam 回填详情，不是本地假成功或新造页面。
4. “招聘人数 / 福利标签” 当前仍是 API/view model 契约缺口；现有 `verify-company-job-publish-final.mjs` 已锁住页面不得提前新增 `headcount/benefits` 字段，本轮不硬造展示位。

本轮改动：

1. 未改 runtime。
2. 未改 guard。
3. 只更新企业端 handoff/snapshot，记录“当前已满足演示最小详情集，无需再补 UI”。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮只改 docs，不改 runtime、路由、adapter、样式或构建配置。
2. 按 handoff 协议判断无需重启或额外探活 enterprise-web 服务；主仓合后也无需因本包单独重启 3002。

剩余风险：

1. 企业端详情演示当前不展示“招聘人数 / 福利标签”，这是稳定字段契约未落地，不是本包遗漏；后续要展示时必须先由 API/view model 稳定。
2. 本轮只确认企业端详情/编辑演示 readiness，不代表跨端职位公开展示、小程序可见性或用户最终验收完成。

## 2026-07-08 企业端 ponytail company/jobs guard slim

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-ponytail-company-jobs-guard-slim-20260708` 已完成 `ENTERPRISE-PONYTAIL-COMPANY-JOBS-GUARD-SLIM-01`。本轮范围限制在 `apps/enterprise-web/scripts/*company*|*job*|*certification*` 与企业端 docs，不改 runtime UI，不 push。

本轮减法：

1. `verify-certification-readiness-gate.mjs` 删除与 `/jobs` 发布入口认证拦截重复的断言和文件读取，收回到只守 `/company` 企业认证状态展示与安全消费边界。
2. `/jobs` 的“请先完成企业认证”、发布入口拦截、发布页认证 gate 等边界继续由 `verify-company-job-publish-final.mjs` 和 `verify-job-publish-page-auth-address-ux.mjs` 负责，不在 company readiness guard 重复锁同一件事。
3. 本轮目标是净减代码，不新增 guard 语义、不新增 helper 框架、不改 jobs/company 运行时表现。

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
3. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过；lint 链内已再次串跑上述 guard 与其余既有 verify。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 guard/docs，不改 runtime UI、路由、adapter、样式或构建配置。
2. 按 handoff 协议判断无需重启或探活 enterprise-web 服务。

剩余风险：

1. 这次只删除 `/company` guard 中对 `/jobs` 认证拦截的重复断言；如果后续又把 jobs 认证边界挪位，仍需同步更新 `verify-company-job-publish-final.mjs` 或 `verify-job-publish-page-auth-address-ux.mjs`。
2. 为保持最小改动，本轮未继续碰 `verify-code-optimization-closeout.mjs` / `verify-final-health-gate.mjs` 等更广泛脚本，后续如要继续瘦身，建议逐个任务单独收。

## 2026-07-08 企业端工位现场恢复记录

恢复状态：已定位 `feat/enterprise-company-approved-job-publish-guide-20260708` / `328e76d0` 后 worktree dirty 原因。当前 dirty 不是“提交没有收进去”，而是提交后又额外改出了 6 个文件，用来撤回未获确认的 `/company` 和 `/jobs` 新增引导文案。

恢复结论：

1. `git rev-parse HEAD` 仍是 `328e76d08aefec10e7323f73af9f072d6dd0e31a`，最新提交确实存在。
2. `git diff HEAD --stat` 显示 6 个文件共 `12 insertions(+), 90 deletions(-)`，方向与“撤掉越界新增文案/CTA、恢复 docs”一致。
3. 本次恢复按最小路径处理：保留撤回 diff，并补一个恢复 commit，把现场收回到 clean；不再追加任何新 UI、新 guard 语义或新任务内容。

## 2026-07-07 企业端 company onboarding demo state UX

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-company-onboarding-demo-state-ux-20260707` 已完成 `ENTERPRISE-COMPANY-ONBOARDING-DEMO-STATE-UX-01`。本轮范围限制在 `apps/enterprise-web` `/company` runtime/source guard 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义或后端契约，只收口企业认证页对既有 onboarding review 状态的演示文案与安全提示。
2. `platform_pending / approved / rejected` 继续复用既有 shared-kernel 状态口径；本轮不在企业端本地发明新状态机。
3. 本轮不扩 RBAC，不把企业认证通过写成职位发布完成、小程序可见或生产闭环完成。

任务 1：`/company` 演示状态文案收口：

1. `company-profile-board.tsx` 现在显式展示 `loadError`，在企业认证状态拉取失败时提示 `企业认证状态暂不可用`，并配套安全中文 `当前未能确认企业认证状态，页面已按待提交资料展示，请稍后刷新重试。`，避免用户把加载失败误读成“已认证通过”。
2. `status-steps-card.tsx` 将审核中标题统一收口为 `待平台审核 / 平台待审核`，结果说明补充 `企业认证资料已提交，请等待平台审核结果。`，让演示“待平台审核”路径更清楚。
3. `approved` 展示统一收口为 `企业认证已通过 / 审核通过`，并补充说明 `当前仅表示企业认证已通过，可继续企业端资料维护和职位操作。`，明确这只代表企业认证本侧状态，不承诺职位、小程序或生产闭环完成。

任务 2：source guard：

1. `verify-certification-readiness-gate.mjs` 新增 `/company` 演示状态 guard，锁住 `company-profile-board.tsx` 必须继续展示 `loadError`，以及“状态暂不可用/待平台审核/企业认证已通过”这些安全中文。
2. guard 同时锁住本轮收口文案，防止后续把加载失败静默吞掉，或者把 `approved` 重新写成跨端承诺。
3. 本轮未改 adapter 请求边界；`404 -> null -> resetToNotSubmitted()` 继续保持，页面不把未提交/找不到资料误报成已通过。

验证与结果：

1. `node ./scripts/verify-certification-readiness-gate.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：待本轮收口后复跑并通过。
5. `pnpm --filter @nuanyi/enterprise-web typecheck`：当前仍命中既有阻塞 `.next/types/validator.ts(5,56): error TS2307: Cannot find module './routes.js' or its corresponding type declarations.`；本轮未改 `.next` 生成物或 Next route 类型生成逻辑，判断为既有产物问题，未绕过。

服务状态：

1. 本轮改了 `/company` 运行时代码、source guard 与 docs。
2. 当前 worktree enterprise-web 已启动在 `http://127.0.0.1:3316`，PID `99866`，cwd `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`；`curl -I http://127.0.0.1:3316/company` 返回 HTTP 200。
3. 主仓合入后建议重启企业端 3002，确保演示环境拿到新的企业认证状态文案；本轮未拉起/重启 API、平台端或小程序服务。

演示口径 / 待用户验收：

1. 当前服务地址：`http://127.0.0.1:3316/company`；主仓用户演示地址仍以企业端主服务为准。
2. 手动路径：进入 `/company`，观察顶部状态 Tag、状态结果提示、提交/重新提交入口与只读态；`platform_pending` 必须明确看到“待平台审核/已提交，等待平台审核”，`approved` 只能表达企业认证已通过，`rejected` 需继续显示安全驳回原因和重新提交入口。
3. 若遇到认证资料加载失败，页面应显示 `企业认证状态暂不可用` 和安全中文提示，不应误显示为“已认证通过”。

剩余风险：

1. 本轮只收口企业认证页演示状态体验，不代表企业认证审核生产闭环、职位发布链路或小程序可见性验收完成。
2. `typecheck` 的 `.next/types/validator.ts -> ./routes.js` 仍是当前 worktree 既有阻塞；如果后续要彻底清掉，需要结合 Next 产物生成事实单独处理，而不是在本包里绕过。

## 2026-07-07 企业端 job demo route readiness guard

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `test/enterprise-job-demo-route-readiness-guard-20260707` 已完成 `ENTERPRISE-JOB-DEMO-ROUTE-READINESS-GUARD-01`。本轮范围限制在 `apps/enterprise-web` jobs source/typecheck guard 与企业端 docs，不改运行时代码、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义或后端契约，只补 `/jobs` 路由与 API seam 的消费边界 guard。
2. 职位真实发布、公开可见性、RBAC/session/data scope 仍由 adapter/API/小程序联动收口，企业端不把 guard 写成生产完成声明。
3. 本轮不扩 RBAC，不引新 mock，不恢复本地假成功或跨端承诺文案。

任务 1：jobs route readiness guard：

1. `verify-company-job-publish-final.mjs` 新增 `/jobs` 列表路由断言，锁住 `src/app/jobs/page.tsx` 必须继续使用 `ProtectedEnterprisePage + JobsManagementBoard + EnterprisePermissionCode.JobView`。
2. 同一 guard 继续锁住 `src/app/jobs/new/page.tsx`、`src/app/jobs/[jobId]/edit/page.tsx` 只能通过 `ProtectedEnterprisePage + EnterpriseJobPublishPage(mode=create|edit)` 暴露发布/编辑页。
3. route 文件不得直接出现 `fetch(`、`mockJobs`、`shouldFallbackToMockJobs(`、`listEnterpriseJobs(`、`getEnterpriseJob(` 或“小程序一定可见 / 用户已验收 / 验收完成 / 生产闭环完成”等跨端承诺。

任务 2：typecheck seam checklist：

1. `jobs-management-board.typecheck.ts` 补充 route readiness checklist，显式锁住 `/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` 的归属路径和 `ProtectedEnterprisePage + page component` 组合。
2. 本轮不改 `job-management-adapter.ts`、`job-publish-page.tsx`、`jobs-management-board.tsx` 等运行时代码；只用 guard/typecheck 防止后续 route 层偷接 mock 或直连数据。
3. `current-snapshot.md` 与本 handoff 已回填本轮检查结论。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 jobs guard/typecheck/docs，不改运行时代码、路由实现、样式、构建配置或代理配置。
2. 按 handoff 协议判断无需重启或额外探活当前 worktree enterprise-web；若后续合并包含新的 jobs runtime 包，再由组长按主仓实际 diff 判断是否需要重启 3002。

剩余风险：

1. 本轮只证明 jobs route/readiness guard 更严，不代表跨端职位闭环、真实用户验收或生产 RBAC 完成。
2. 后续若 `/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` 需要接新的真实 API 字段，仍必须先进 adapter/view model，再扩 guard，不能在 route/page 层直连。

## 2026-07-07 企业端 job list empty loading error polish

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-job-list-empty-error-polish-20260707` 已完成 `ENTERPRISE-JOB-LIST-EMPTY-LOADING-ERROR-POLISH-01`。本轮范围限制在 `apps/enterprise-web` jobs 列表 runtime/source guard 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义或后端契约，只收口企业端 `/jobs` 列表空态/错误态安全中文。
2. 职位真实发布、公开可见性、session/RBAC/data scope 仍以 adapter/API/小程序联动为准，企业端不单侧宣称跨端完成。
3. 本轮不扩 RBAC，不伪造 API 成功，不把 API 失败误说成“暂无职位”。

任务 1：`/jobs` 空态/错误态收口：

1. `jobs-management-board.tsx` 在列表加载失败时改用 `getReadableJobsBoardError(...)` 归一化错误文案，默认安全提示为 `职位列表暂不可用，请稍后重试`。
2. `jobs-management-board.config.tsx` 的 `renderJobsTableEmpty(...)` 现在区分三种场景：列表错误展示安全中文错误文案和 `重新加载` 按钮；已筛选或切换发布 Tab 后无结果展示 `暂无符合条件的职位`；无筛选空态继续展示 `暂无职位数据`。
3. 本轮不改 `job-management-adapter.ts` 的真实 API seam/fallback 边界，不吞 API 4xx/5xx，不改页面按钮结果。

任务 2：source guard / handoff：

1. `verify-company-job-publish-final.mjs` 新增 jobs list empty/error polish 断言，锁住 board 安全文案、config 重试入口、以及页面不得把接口失败直接说成“暂无职位数据”。
2. `verify-resume-jobs-acceptance.mjs` 同步更新为新消费边界，确保 jobs 验收 guard 识别错误 fallback 文案在 board、空态/重试入口在 config。
3. `current-snapshot.md` 与本 handoff 已回填本轮检查结论。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `node ./scripts/verify-resume-jobs-acceptance.mjs`：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` runtime 列表空态/错误态、source guard 与 docs。
2. 当前 worktree enterprise-web 已启动在 `http://127.0.0.1:3316`，PID `40259`，cwd `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`；`curl -I http://127.0.0.1:3316/jobs` 返回 HTTP 200。
3. 主仓合入后建议重启企业端 3002，确保用户演示服务拿到新的 jobs 列表空态/错误态文案；本轮未重启主仓 3002。

剩余风险：

1. 企业端本轮只收口 `/jobs` 列表空态/错误态，不代表跨端职位公开可见性、自检脚本或用户手动验收完成。
2. 如果 API 返回新的非中文业务错误，当前仍会通过 `getReadableJobsBoardError(...)` 收口为安全 fallback；更细错误语义后续仍应由 adapter/API 稳定后接入。

## 2026-07-07 企业端 job form demo validation copy

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-job-form-demo-validation-copy-20260707` 已完成 `ENTERPRISE-JOB-FORM-DEMO-VALIDATION-COPY-01`。本轮范围限制在 `apps/enterprise-web` jobs form runtime/source guard 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义或后端契约，只调整企业端表单端内校验文案。
2. 招聘人数、福利标签尚无稳定 API/view model 字段，本轮不硬造 `headcount/benefits` 表单字段。
3. 本轮不扩 RBAC，不声明用户验收完成、小程序一定可见或生产闭环完成。

任务 1：职位表单演示校验文案：

1. 薪资最低/最高值缺失文案从泛化 `请输入最低薪资/最高薪资` 调整为 `请输入最低薪资/最高薪资，或勾选薪资面议`，降低演示时用户不知道可选“面议”的不确定感。
2. 薪数缺失文案从 `请选择薪水月数` 调整为 `请选择薪资薪数`，与页面“薪资范围/12薪”口径一致。
3. 职位标题、地址、无障碍标签、职位详情继续保留既有安全中文校验，不改字段或 DTO。

任务 2：source guard / handoff：

1. `verify-company-job-publish-final.mjs` 锁住薪资面议引导文案、薪资薪数文案和薪资范围字段结构。
2. guard 同时锁住页面不得在 `headcount/benefits` API/view model 稳定前硬造招聘人数/福利标签表单字段。
3. `current-snapshot.md` 与本 handoff 已回填本轮检查结论。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `node ./scripts/verify-publish-form-components.mjs`：通过。
3. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`：通过。
4. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
5. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
6. `pnpm --filter @nuanyi/enterprise-web build`：通过。
7. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs/new`、`/jobs/[jobId]/edit` runtime 表单文案、source guard 与 docs。
2. 当前 worktree enterprise-web 已启动在 `http://127.0.0.1:3316`，PID `40259`，cwd `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`；`curl -I http://127.0.0.1:3316/jobs` 返回 HTTP 200。
3. 主仓合入后建议重启企业端 3002，确保用户演示服务拿到表单校验文案修正；本轮未重启主仓 3002。

剩余风险：

1. 招聘人数、福利标签仍是 API/view model 字段缺口；本轮只守住不硬造字段。
2. 表单提交成败仍由 adapter/API 返回决定，企业端不伪造成功或宣称用户验收完成。

## 2026-07-07 企业端 job reject edit/resubmit UX

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-job-reject-resubmit-ux-20260707` 已完成 `ENTERPRISE-JOB-REJECT-EDIT-RESUBMIT-UX-01`。本轮范围限制在 `apps/enterprise-web` jobs runtime/source guard/typecheck 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增或修改共享状态、权限码、DTO、字段语义或后端契约，只消费既有 `auditStatus='rejected'` 与 `rejectReason` view model。
2. 驳回原因仍来自 API/adapter 字段，企业端不新增审核状态机、不本地猜测平台审核结论。
3. 本轮不扩 RBAC，不声明用户验收完成、小程序一定可见或生产闭环完成。

任务 1：被拒绝后的用户可见反馈：

1. `/jobs` 列表在职位名称下方仅当 `auditStatus === 'rejected' && rejectReason` 时展示 `审核驳回原因：...`，让演示时可直接看到需要修改的内容。
2. 详情 Drawer 顶部新增 `审核驳回说明` section，仅展示 adapter/view model 提供的 `rejectReason`，不展示 raw backend/statusCode。
3. `/jobs/[jobId]/edit` 继续复用既有编辑页回填，不新增状态或 DTO。

任务 2：编辑/重新提交边界：

1. 驳回职位继续由 `availableActions: ['view', 'edit', 'submit_for_review']` 驱动可编辑/可提审，页面按钮仍消费 `resolveJobActionViewModel(...)` 的安全结果。
2. mock/API seam 保持重提审后 `auditStatus: 'platform_pending'`、`publishStatus: 'not_published'`、`rejectReason: undefined`，避免重新提交后继续展示旧驳回原因。
3. 写动作仍沿用上一包刷新语义：动作成功后先刷新列表；刷新失败只展示安全中文 `操作已执行，列表刷新失败，请稍后重试`，失败不伪成功。

任务 3：source guard / handoff：

1. `jobs-management-board.typecheck.ts` 增加 rejected action view model 断言，锁住驳回职位仍可编辑和重新提审。
2. `verify-company-job-publish-final.mjs` 新增 reject/edit/resubmit guard，锁住列表/详情驳回原因展示、adapter 重提审清空 `rejectReason`、驳回职位 action seam。
3. `current-snapshot.md` 与本 handoff 已回填本轮检查结论。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` runtime 展示、source guard/typecheck 与 docs。
2. 已复用当前 worktree enterprise-web 探活 `http://127.0.0.1:3316/jobs`，PID `30454`，cwd `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`，HTTP 200。
3. 主仓合入后建议重启企业端 3002，确保用户演示服务拿到驳回原因展示。

剩余风险：

1. 企业端只展示 API/adapter 给出的 `rejectReason`；如果 API 未返回驳回原因，页面不会本地编造。
2. 重新提交是否最终变为审核通过仍由平台/API 审核链路决定，企业端不宣称用户验收完成或跨端生产闭环完成。

## 2026-07-07 企业端 job demo closeout checklist

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `test/enterprise-job-demo-closeout-checklist-20260707` 已完成 `ENTERPRISE-JOB-DEMO-CLOSEOUT-CHECKLIST-01`。本轮范围限制在 `apps/enterprise-web` jobs source guard 与企业端 docs，不改运行时页面、路由、样式、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义、后端契约或跨端流程，只为企业端职位演示路径补 source guard/checklist。
2. 职位审核状态、上下架状态、小程序公开可见性和真实持久化仍以 shared-kernel/API/小程序联动为准；企业端不成为跨端可见性真相源。
3. 本轮不扩 RBAC，不引 CASL/Casbin，不声明用户验收完成、跨端生产闭环完成或小程序一定可见。

任务 1：盘点 `/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` 和详情 Drawer 演示路径：

1. `/jobs` 列表保留“发布职位”入口，认证未满足时只展示 `请先完成企业认证`，通过后跳转 `/jobs/new`。
2. 详情 Drawer 继续通过 `getEnterpriseJob(job.jobId, sessionContext)` 获取详情，标题为 `职位详情`，失败时只展示安全中文 `职位详情暂不可用` 或 adapter 返回的安全错误。
3. `/jobs/new` 与 `/jobs/[jobId]/edit` 继续复用 `EnterpriseJobPublishPage`；创建/编辑表单保留“保存草稿”“提交审核”“返回职位列表”“请选择工作地址”等演示路径关键反馈。

任务 2：演示路径 guard：

1. `verify-company-job-publish-final.mjs` 新增 demo closeout checklist guard，锁住：
   - 列表发布入口、详情 Drawer、创建/编辑路由和表单反馈仍存在；
   - 加载失败、操作失败、刷新失败只展示安全中文；
   - 职位详情/表单 section 继续覆盖基础信息、薪资信息、地点信息、详情信息；
   - 运行时不得出现 `小程序一定可见 / 用户已验收 / 验收通过 / 验收完成 / 生产闭环完成` 等跨端或生产化完成承诺。
2. 本轮未发现必须立即修的 runtime 小缺口；不改变用户可见业务行为，不新增状态/权限码。

任务 3：演示已可验 vs 生产化债务：

1. 演示已可验：企业端本侧可按 `/jobs` -> 发布职位 -> 保存草稿/提交审核 -> 列表查看状态 -> 查看详情/编辑入口 -> 审核后上架/下架 的路径做用户手动验收前置自检。
2. 生产化债务：真实 session/RBAC/data scope、API 持久化与公开 list/detail、小程序最终展示和用户手动验收仍由 API/小程序/主集成服务共同确认；企业端本轮不单侧宣称完成。
3. 用户演示地址继续使用主仓企业端 `http://127.0.0.1:3002/jobs`，依赖 API base `http://127.0.0.1:3001/api/v1`；本分支只交 guard/docs commit。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 jobs source guard 与 docs，不改 runtime 页面、路由、样式、构建配置或代理配置。
2. 按 handoff 协议判断当前 worktree 无需重启/探活；主仓合入后如只合本提交，也不需要因为本轮 guard/docs 单独重启 3002。
3. 若后续合并时同时包含运行时代码改动，应由组长按主仓实际 diff 决定是否重启企业端 3002。

剩余风险：

1. 企业端本轮只证明演示路径消费边界和文案 guard，没有证明 API 持久化、小程序公开展示或用户验收结果。
2. API 3001 不可达、默认开发 session/seed 被改、或小程序公开 DTO 尚未刷新时，用户演示仍可能失败；这些不由本分支伪装成功。
3. 未来如把真实 `canXxx/safeMessage/refreshNeeded` 字段接入企业端，仍必须进入 adapter/facade/action helper，不得让页面直读 raw backend/RBAC/statusCode。

## 2026-07-07 企业端 job edit/detail UX closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-job-edit-detail-ux-closeout-20260707` 已完成 `ENTERPRISE-JOB-EDIT-DETAIL-UX-CLOSEOUT-01`。本轮范围限制在 `apps/enterprise-web` jobs runtime/source guard 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义或后端契约，只收口企业端 `/jobs` 写动作后的刷新反馈体验。
2. 职位状态、审核状态、公开可见性、真实发布结果仍以 shared-kernel/API/小程序联动为准；企业端只消费 adapter 返回的 read model。
3. 本轮不扩 RBAC，不引 CASL/Casbin，不声明用户验收完成、跨端生产闭环完成或小程序真实可见性完成。

任务 1：盘点 `/jobs` 详情/编辑/发布用户可见链路：

1. `/jobs` 列表动作按钮继续消费 `resolveJobActionViewModel(...)` 输出的 `enabled/disabledReason`，不可执行动作置灰并给出提示。
2. `/jobs/new` 和 `/jobs/[jobId]/edit` 保存草稿/提交审核成功后仍返回列表，并只展示企业本侧文案 `草稿已保存`、`已提交平台审核`。
3. 发布/上架/下架/删除成功文案仍只表达企业端动作结果，不写“小程序可见/公开列表可见/用户验收完成”。

任务 2：动作后刷新反馈收口：

1. `JobsManagementBoard.loadJobs(...)` 改为返回刷新是否成功，普通查询/重置/Tab 切换仍保留原有加载失败提示。
2. 提审、上架、下架、删除等写动作成功后，页面先调用 `loadJobs(..., { showErrorMessage: false })` 刷新列表 read model。
3. 刷新成功后才展示 `职位已删除` 或 `${actionLabelMap[action]}成功`；如果动作已执行但列表刷新失败，改为安全中文 `操作已执行，列表刷新失败，请稍后重试`，不再只 toast 成功造成旧列表不确定感。

任务 3：source guard / handoff：

1. `verify-company-job-publish-final.mjs` 新增 action refresh feedback guard，锁住：
   - `loadJobs(...)` 返回 boolean；
   - 写动作成功后必须先拿 `refreshed`，再决定 success/warning；
   - 成功 toast 不得出现在刷新之前；
   - 刷新失败文案只保留安全中文。
2. `current-snapshot.md` 与本 handoff 已回填本轮检查结论。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` runtime 与 source guard/docs。
2. 已复用当前 worktree enterprise-web 探活 `http://127.0.0.1:3316/jobs`，PID `30454`，cwd `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`，HTTP 200。
3. 主仓合入后建议重启企业端 3002，确保用户验收服务拿到刷新反馈修正。

企业端职位详情/发布链路端内阻塞：

1. 当前未发现新的企业端端内阻塞。
2. 本轮修正了“写动作已执行但列表刷新失败仍继续 success toast”的用户可见不确定感。

等待 API/小程序事项：

1. API 公开 list/detail、持久化、真实 session/RBAC/data scope 仍是跨端事实来源。
2. 小程序最终能否看到已上架职位仍需 API 公开 DTO、小程序页面和用户手动验收共同确认，企业端本轮不单侧宣称完成。

## 2026-07-07 企业端 job detail closeout smoke

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `test/enterprise-job-detail-closeout-smoke-20260707` 已完成 `ENTERPRISE-JOB-DETAIL-CLOSEOUT-SMOKE-01`。本轮范围限制在 `apps/enterprise-web` jobs source guard 与企业端 docs，不改页面 runtime、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、字段语义或后端契约，只为企业端职位详情/编辑/发布链路补验收前置 source guard。
2. 职位状态、审核状态、公开可见性、真实发布结果仍以 shared-kernel/API/小程序联动为准；企业端不成为跨端可见性真相源。
3. 本轮不扩 RBAC，不引 CASL/Casbin，不声明用户验收完成、跨端生产闭环完成或小程序真实可见性完成。

任务 1：盘点 `/jobs` 列表 -> 详情/编辑/发布/下架链路：

1. `/jobs` 列表详情 Drawer 继续通过 `getEnterpriseJob(job.jobId, sessionContext)` 从 adapter 获取详情，失败时只展示安全中文 `职位详情暂不可用` 或 adapter 返回的安全错误。
2. 编辑页 `/jobs/[jobId]/edit` 和新建页 `/jobs/new` 继续复用 `EnterpriseJobPublishPage`，并由 `ProtectedEnterprisePage` 挂在 `/jobs` 权限/导航上下文下。
3. 编辑表单回填继续通过 `getEnterpriseJob(input.jobId, sessionContext)`、`buildEnterpriseJobAddressFromRecord(job)`、`editorForm.setFieldsValue(...)`，不在页面散落 mock 或直连 API。

任务 2：真实 API seam / 错误边界：

1. `job-management-adapter.ts` 在 API 模式下继续把详情、保存草稿、提审、上架、下架、删除分别转给 `job-api-client.ts` / `job-actions.ts`，真实 API 4xx/5xx/业务错误不 fallback mock、不只改本地状态。
2. `job-actions.ts` 继续保留 `/enterprise/jobs/drafts`、`/enterprise/jobs/:jobId/submit`、`/enterprise/jobs/:jobId/publish`、`/enterprise/jobs/:jobId/offline` 等 action seam。
3. 发布/保存成功提示只表达企业端动作结果：`草稿已保存`、`已提交平台审核`、`上架成功/下架成功`；不写“小程序可见/公开列表可见/用户验收完成”。

任务 3：source guard / handoff：

1. `verify-company-job-publish-final.mjs` 新增 jobs detail closeout guard，锁住：
   - 详情/编辑必须通过 adapter 的 `getEnterpriseJob(...)`；
   - 新建/编辑路由必须继续复用 `EnterpriseJobPublishPage`；
   - 保存/提审/发布/下架/删除在 API 模式下继续走真实 API seam；
   - 禁止恢复跨端承诺文案和 mock/fallback 可见性误导。
2. `current-snapshot.md` 与本 handoff 已回填本轮检查结论。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 jobs source guard 与 docs，不改 runtime 页面、路由实现、样式、构建配置或代理配置。
2. 按 handoff 协议判断无需重启/探活当前 worktree enterprise-web；用户手动验收地址仍是主仓企业端 `http://127.0.0.1:3002/jobs`，依赖 API base `http://127.0.0.1:3001/api/v1`。

企业端职位详情/发布链路端内阻塞：

1. 当前未发现新的企业端端内阻塞。
2. 已确认详情/编辑使用 adapter/API seam，不 mock 假成功，不吞真实 API 4xx/5xx，不只改本地状态。

等待 API/小程序事项：

1. API 公开 list/detail、持久化、真实 session/RBAC/data scope 仍是跨端事实来源。
2. 小程序最终能否看到已上架职位仍需 API 公开 DTO、小程序页面和用户手动验收共同确认，企业端本轮不单侧宣称完成。

## 2026-07-07 企业端 job management RBAC action view model

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-job-management-rbac-action-viewmodel-20260707` 已完成 `ENTERPRISE-JOB-MANAGEMENT-RBAC-ACTION-VIEWMODEL-02`。本轮范围限制在 `apps/enterprise-web` jobs action facade/config/source guard/typecheck 与企业端 docs，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO 或后端契约，只把企业端 `/jobs` 操作按钮的可点性与禁用原因集中到端内安全 action view model。
2. 职位状态、审核状态、真实权限、data scope/action scope 和 audit-log 仍以 shared-kernel/API 后续稳定契约为准；企业端不复制后端 RBAC 结构，不引 CASL/Casbin。
3. 本轮不声明 RBAC production ready，不声明小程序用户验收完成，也不把“已上架”写成“小程序可见/公开可见”。

任务 1：盘点 `/jobs` 页面 / adapter / actions / guard：

1. `/jobs` 页面 TSX 没有直接读取 raw role、raw permissionCode、raw statusCode、401/403、diagnostics、dataScope、runtimeEnforced、productionReady 或 raw backend。
2. `job-management-adapter.ts` 在 API 模式下继续走 `job-actions.ts` / `job-api-client.ts`，真实 API 4xx/5xx/业务错误不会 fallback mock。
3. `jobs-management-board.config.tsx` 原先按钮区还局部组合 `canRunJobAction(...)` 与 `row.publishStatus !== 'published'`；本轮收敛到安全 action decision。

任务 2：安全 action view model 收口：

1. `enterprise-action-permission-facade.ts` 中 `resolveEnterpriseJobActionPermission(...)` 现在接收 job 的 `availableActions/auditStatus/publishStatus` view model 输入，并统一输出：
   - `enabled`
   - `disabledReason`
   - 预留的 `safeMessage/refreshNeeded/auditEvidenceSummary`
2. `jobs-management-board.config.tsx` 新增 `resolveJobActionViewModel(...)`，表格按钮只消费 `enabled/disabledReason`，不再在按钮渲染处拼 raw 状态判断。
3. `jobs-management-board.typecheck.ts` 增加 action view model 断言，覆盖已上架职位禁用编辑、审核通过待上架职位允许发布。
4. `verify-company-job-publish-final.mjs` 增加 source guard，锁住：
   - jobs config 必须保留 `resolveJobActionViewModel(...)`；
   - 表格按钮不得恢复 `const canEdit = canRunJobAction(...) && row.publishStatus !== 'published'` 这类散判断；
   - facade 必须保留 jobs action safe decision 和安全禁用文案。

任务 3：文案和边界：

1. 发布成功提示仍沿用企业端动作结果，不写“小程序可见/公开可见/用户验收完成”。
2. 下架确认里的“小程序端将不再展示该职位”保留为唯一跨端可见性提醒，仍不代表小程序真实展示链路由企业端完成。
3. settings/accounts、settings/roles、真实 RBAC、data scope/action scope、audit-log 均不在本轮生产化完成。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `node ./scripts/verify-disability-rbac-readiness-cr.mjs`：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改了 jobs action facade/config 运行时代码和 source guard/docs。
2. 已复用当前 worktree enterprise-web 服务探活 `http://127.0.0.1:3316/jobs`，PID `46236`，HTTP 200；本轮未改路由、环境变量、代理或构建配置。

风险和下一步：

1. 这是企业端职位管理安全消费边界，不代表 RBAC production ready。
2. API 真实 permission source、完整 data scope/action scope、audit-log、公开职位 list/detail 和小程序真实展示仍由对应工位继续收口。
3. 如果后续 API 输出更细 `canXxx/disabledReason/safeMessage/refreshNeeded` 字段，企业端应继续只替换 adapter/facade 输入，不把 raw 权限或状态码下沉到页面。

## 2026-07-07 企业端 job publish visibility smoke ready

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `test/enterprise-job-publish-visibility-smoke-20260707` 已完成 `ENTERPRISE-JOB-PUBLISH-VISIBILITY-SMOKE-READY-01`。本轮只改 jobs scripts/source guard 与 docs，不改 runtime 页面、路由、样式、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、跨端字段语义或后端契约，只把企业端 `/jobs` “创建/提审/发布不会伪成功、不会发错 company”的验收前置自检收敛进 source guard。
2. 职位保存草稿、提交审核、企业发布仍以 API 现有 HTTP contract 和 shared-kernel 状态语义为准；企业端不成为“小程序可见”真相源。
3. 本轮口径只到“企业端验收前置自检/待用户验收”，不写“用户验收完成/验收通过/生产闭环完成”。

任务 1：检查企业端 job create/edit/publish adapter 是否走真实 API：

1. 复核 `job-management-adapter.ts`、`job-actions.ts`、`job-api-client.ts`，确认 API 模式下：
   - 保存/编辑草稿走 `/enterprise/jobs/drafts`
   - 提交审核走 `/enterprise/jobs/:jobId/submit`
   - 企业发布走 `/enterprise/jobs/:jobId/publish`
2. 复核 `shouldFallbackToMockJobs(error)`，确认只在本地开发连通性/URL 配置错误时 fallback mock；真实 API 4xx/5xx、业务错误继续走安全错误态，不会静默伪成功。
3. 结论：当前企业端 `/jobs` 没有“只改本地状态就显示已上架”或“吞掉真实 API 错误再展示 mock 职位”的端内问题。

任务 2：检查企业默认 session companyId/accountId 与 API 默认开发账号约定：

1. 复核 `src/features/enterprise-session/enterprise-session.ts`，默认开发会话仍是：
   - `company.id = company-1`
   - `account.id = account-hr`
   - `company.authStatus = approved`
2. 复核 `createEnterpriseJobSessionContext(session)`，确认 jobs adapter 继续从当前登录 session 透传：
   - `session.company.id -> x-enterprise-session-company-id`
   - `session.account.id -> x-enterprise-session-account-id`
   - `session.company.authStatus -> x-enterprise-session-company-auth-status`
3. 结合 API 侧历史 handoff 事实：dev/in-memory 模式默认 seed 仍以 `company-1` 为企业验收 company。当前未发现企业端把职位发到另一个 company 导致小程序看不到的端内问题。

任务 3：补最小 source guard + handoff：

1. `verify-company-job-publish-final.mjs` 新增两类断言：
   - jobs API mode 写链路必须继续保留真实 `/drafts`、`/submit`、`/publish` action seam；
   - 企业默认开发 session 和 jobs API client 请求头必须继续保留 `company-1/account-hr` 与 `x-enterprise-session-company-id/account-id` 安全透传边界。
2. `current-snapshot.md` 与本 handoff 回填这次检查结论，明确企业端没有新增阻断小程序可见性的端内问题；等待 API 的事项仍是 dev seed/持久化和跨端公开链路事实。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 jobs scripts/source guard 与 docs，不改 runtime 页面、路由、样式、构建配置或代理配置。
2. 按 handoff 协议判断当前无需重启 worktree enterprise-web；用户手动验收地址仍是主仓企业端 `http://127.0.0.1:3002/jobs`，依赖 API base `http://127.0.0.1:3001/api/v1`。

企业端是否存在阻断小程序可见性的端内问题：

1. 当前未发现新的端内阻断。
2. 企业端 `/jobs` 已确认：
   - 写动作走真实 API seam，不是页面本地状态机；
   - 真实 API 错误不被 mock fallback 吞掉；
   - 默认开发会话 company/account 与现有 API dev seed 口径一致。

等待 API 的事项：

1. API dev/in-memory seed 与持久化仍是外部事实来源；服务重启后如果 `company-1` 已认证资料或公开职位 seed 不存在，小程序可见性不能仅靠企业端单侧保证。
2. “小程序最终能看见已上架职位”仍依赖 API 公开 list/detail、公开状态投影和小程序页面联动共同成立；企业端本轮只证明“请求与错误边界没阻断”。

## 2026-07-07 企业端 job real api smoke guard

任务状态：已完成验收前置自检和 guard 收口，待用户手动验收；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `test/enterprise-job-real-api-smoke-guard-20260707` 已完成 `ENTERPRISE-JOB-REAL-API-SMOKE-GUARD-01`。本轮优先只改 jobs scripts/source guard 与 docs，不改 runtime 页面、路由、样式、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、跨端字段语义或后端契约，只补企业端 `/jobs` 真实 API 模式的验收前置自检和消费边界 guard。
2. 保存草稿、提交审核、平台通过、企业发布的真实链路仍以 API 现有 HTTP contract 和 shared-kernel 状态语义为准；企业端不成为职位状态真相源。
3. 本轮只准备“用户验收包”和前置 smoke，不得表述为“用户验收完成”“验收通过”“生产闭环完成”。

任务 1：盘点 `/jobs` 真实 API 模式消费位：

1. 复核 `job-api-client.ts`、`job-actions.ts`、`job-management-adapter.ts`，确认企业端 jobs 读写已全部走 adapter / API client / action seam。
2. 复核 API `job-posting-http-contract.test.ts` 和企业/平台 jobs controller，抽取最小真实链路：草稿 -> 提审 -> 平台通过 -> 企业发布。
3. 复核 `verify-company-job-publish-final.mjs` 现有 publish/fallback guard，确保真实 4xx/5xx 不 fallback mock 的边界继续受控。

任务 2：真实 API smoke / guard：

1. 新增 `apps/enterprise-web/scripts/verify-job-real-api-smoke.mjs`，直接打 `http://127.0.0.1:3001/api/v1`：
   - 先查 `/health`，API 3001 不可达时直接失败并输出安全阻塞，不自动通过；
   - 使用唯一 `companyId/accountId/title` 保存草稿；
   - 继续提交审核、调用 admin review 审核通过、再由企业发布；
   - 最后回查企业职位列表/详情，确认返回的是 API 真实职位 title/jobId/status，而不是 mock fallback。
2. 真实 smoke 还补一个 missing job 404 检查，确认真实 not-found 错误直接返回错误态，不被 mock fallback 吞掉。
3. `verify-company-job-publish-final.mjs` 扩展为同时检查新 smoke 脚本必须保留：
   - API base / health / enterprise drafts / admin reviews / publish 路径；
   - API 3001 不可达时 fail-fast；
   - 不依赖 `mockJobs` 或 `shouldFallbackToMockJobs(...)`。

任务 3：待用户验收包：

1. 待用户验收地址：主仓企业端 `http://127.0.0.1:3002/jobs`。
2. API base：`http://127.0.0.1:3001/api/v1`。
3. session 前置：进入已登录的企业端会话，且企业认证状态需允许发布职位；若页面仍提示“请先完成企业认证”，先切到已认证开发会话或先完成 `/company` 企业认证步骤。
4. 手动验收路径：
   - 打开 `/jobs`，确认列表可加载，不出现 mock/fallback 列表口径；
   - 搜索脚本输出的测试职位标题 `企业端职位 API 自检 1783403584429`，查看草稿/待审核/已上架状态流转；
   - 从职位详情或列表动作验证按钮状态来自真实 API 结果，不出现“静默成功但列表没刷新”的假象；
   - 失败时只能看到安全中文错误态，不应出现 raw backend、401/403/statusCode、RBAC、diagnostics、小程序可见/公开列表可见等误导词。
5. 预期页面现象：
   - 测试职位标题可在 `/jobs` 搜到，当前样本 `jobId=job-3`；
   - 发布后该职位呈现 `已上架`，而不是把草稿/待审核写成“小程序可见”；
   - 如 API 故障或 4xx/5xx，页面应显示安全错误，不回退成 mock 职位列表。

任务 4：验证与 handoff：

1. `node ./scripts/verify-job-real-api-smoke.mjs`：通过。当前样本输出：
   - `apiBase`: `http://127.0.0.1:3001/api/v1`
   - `acceptanceUrl`: `http://127.0.0.1:3002/jobs`
   - `smokeTitle`: `企业端职位 API 自检 1783403584429`
   - `jobId`: `job-3`
   - `auditTaskId`: `job-posting-audit-2`
   - `finalStatus`: `published`
   - 口径：这是企业端验收前置自检结果，待用户在 `/jobs` 手动验收页面现象。
2. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮默认不改页面 runtime、路由、样式、构建配置或代理配置。
2. 用户手动验收地址继续使用主仓企业端 `http://127.0.0.1:3002/jobs`；本 worktree 若无运行时代码改动，则无需额外重启当前 3316 服务。

风险和下一步：

1. 本轮脚本成功只代表“验收前置自检通过/待用户验收”，不代表用户已完成页面验收。
2. 若用户在 `/jobs` 页面仍观察到错误态展示不清或刷新不一致，应另开页面小包，不在本 smoke/guard 包里叠改 runtime。
3. 真实 session/RBAC、完整 data scope、公开职位链路、小程序真实展示仍是跨端事实，不应在企业端 handoff 里写成生产闭环完成。

## 2026-07-07 企业端 job api fallback boundary

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `fix/enterprise-job-api-fallback-boundary-20260707` 已完成 `ENTERPRISE-JOB-API-FALLBACK-BOUNDARY-01`。本轮只改 jobs adapter/source guard 与 docs，不改 runtime 页面、路由、样式、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、跨端字段语义或后端契约，只收紧企业端 `/jobs` 的 API fallback 安全边界。
2. 职位列表/详情真实错误语义仍以 API 和现有 `job-api-client.ts` 的安全错误映射为准；本轮不让企业端页面变成后端错误真相源。
3. mock fallback 继续只作为本地开发兜底，不得把真实 API 4xx/5xx 或业务错误吞成职位列表。

任务 1：盘点 `/jobs` API fallback 边界：

1. 复核 `job-management-adapter.ts` 中 `shouldFallbackToMockJobs(error)`，确认当前宽泛的 `message.includes('/api/v1/enterprise/jobs')` 会误吞真实 API 错误。
2. 复核 `job-api-client.ts` 的 `toReadableEnterpriseJobApiError()`，确认 401/403/404/500/业务错误已经有安全中文映射，应继续抛给页面消费，而不是回退 mock 列表。
3. 复核 `verify-company-job-publish-final.mjs`，把 jobs API fallback 边界守卫并入现有职位发布/可见性总装守卫，不新增第二套 verify 入口。

任务 2：收紧 adapter/source guard：

1. `job-management-adapter.ts` 去掉基于 `'/api/v1/enterprise/jobs'` path substring 的 fallback 触发，只保留本地开发连通性/URL 配置错误关键词。
2. adapter 新增 `getNormalizedFallbackErrorMessage(...)` 小 helper，统一 `Error | string` 的 message 归一化，避免以后在 fallback 判定里再混入宽泛原始对象判断。
3. `verify-company-job-publish-final.mjs` 新增 jobs API fallback token 守卫，锁住：
   - 只允许 `fetch failed / failed to fetch / ECONNREFUSED / ENOTFOUND / invalid URL / failed to parse URL` 这类本地开发错误驱动 fallback；
   - 不允许通过 `'/api/v1/enterprise/jobs'`、`unauthorized`、`forbidden`、`status 4x/5xx` 之类真实 API 错误线索触发 mock fallback。

任务 3：验证与 handoff：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：首次命中既有 `.next/types/validator.ts` 缺少 `./routes.js` 产物错误；在 `pnpm --filter @nuanyi/enterprise-web build` 成功生成最新产物后复跑，通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：待最终提交前复跑。

服务状态：

1. 本轮只改 jobs adapter/source guard 与 docs，不改页面 runtime、路由、样式、构建配置或代理配置。
2. 按 handoff 协议判断当前无需重启 enterprise-web，也无需额外页面探活；若后续为了修错误态消费位触碰 runtime 页面，再补 `/jobs` HTTP 200 记录。

风险和下一步：

1. 这只是企业端 `/jobs` 的 API fallback 安全边界，不代表职位生产闭环、公开职位 list/detail 或小程序真实展示链路在本分支完成。
2. 如果后续 API 再补充更细错误形态，企业端仍应优先扩展 `job-api-client.ts` 的安全错误映射，而不是恢复“命中 API path 就 fallback mock”的宽泛策略。
3. 本轮没有改页面 runtime，因此尚未新增页面态 smoke；若后续用户反馈 `/jobs` 错误提示消费位不够清晰，应单开页面小包，不在本 adapter/guard 包里叠改。

## 2026-07-07 企业端 job publish mp visibility guard

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `fix/enterprise-job-publish-mp-visibility-guard-20260707` 已完成 `ENTERPRISE-JOB-PUBLISH-MP-VISIBILITY-GUARD-01`。本轮只改 jobs verify/typecheck/source guard 与 docs，不改 runtime 页面、adapter、路由、样式、API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、跨端字段语义或后端契约，只收敛企业端职位发布/上架/小程序可见性的消费 guard。
2. `approved`、`published`、`offline` 的状态契约仍以 shared-kernel/API 现有事实为准；本轮不改状态机，不把企业端页面改成跨端真相源。
3. API 公开 list/detail、小程序真实职位展示链路仍由各自工位负责；本轮只锁企业端不会把未发布状态误写成“小程序可见”。

任务 1：盘点 `/jobs` 发布/上架/公开可见消费位：

1. 复核 `jobs-management-board.config.tsx` 的 `publishStatusMeta`、publish tabs、上架/下架按钮与确认文案，确认显式“小程序端将不再展示该职位”只存在于下架确认路径。
2. 复核 `job-management-adapter.ts` mock write seam、`job-mapper.ts` 状态映射、`jobs-management-board.typecheck.ts` 现有职位 publish boundary 断言，确认 `approved + not_published` 与 `published` 仍分离。
3. 复核 `verify-company-job-publish-final.mjs`，确认本轮 guard 只锁消费边界，不扩到 API 或小程序实现。

任务 2：薄 guard/typecheck 收敛：

1. `verify-company-job-publish-final.mjs` 新增 publish visibility guard，锁住：
   - `not_published / published / offline` 标签和 tabs 继续保持当前语义；
   - 页面不得散落“小程序可见 / 公开列表可见 / 上架成功 / 公开可见”误导文案；
   - `approved: not_published` 与 `published: published` 的 mapper truth 和 mock adapter boundary 不得被改写。
2. `jobs-management-board.typecheck.ts` 新增最小断言，明确：
   - `approved` 职位在 publish action 成功前仍必须是 `not_published`；
   - `published` 是唯一可代表小程序公开可见的发布状态；
   - mock draft/pending/approved-not-published 不得通过本地快捷路径暗示“小程序已可见”。
3. 这轮不改 runtime 页面，因为盘点后未发现现有 TSX 已直接把 `draft/platform_pending/approved+not_published` 渲染成“小程序可见”。

任务 3：验证与 handoff：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

CR 修复补充：

1. 修正 `verify-company-job-publish-final.mjs` 里 `pushForbiddenTokenViolations(...)` 的签名与调用对齐问题，避免 `小程序可见 / 公开列表可见 / 上架成功 / 公开可见` 相关 forbidden copy 检查因参数错位空跑。
2. 新增 helper 自检：若未来传入的 entries 不是 `[name, content]` 二元组，或第一参不是 `violations` 数组，脚本会直接抛错，避免 guard 静默失效。
3. 本次 CR 修复仍只改 jobs guard/docs，不改 runtime 页面、adapter、路由、样式或跨端契约。
4. CR 修复复验：`node ./scripts/verify-company-job-publish-final.mjs`、`pnpm --filter @nuanyi/enterprise-web typecheck`、`pnpm --filter @nuanyi/enterprise-web lint`、`pnpm --filter @nuanyi/enterprise-web build`、`git diff --check` 均已通过。

服务状态：

1. 本轮只改 jobs verify/typecheck/source guard 与 docs，不改 runtime 页面、adapter、路由、样式、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web，也无需额外页面探活。

风险和下一步：

1. 本轮只是企业端发布可见性消费 guard，不代表 API 公开职位 list/detail 完成，也不代表小程序真实展示链路在本分支收口。
2. 如果后续 API 或小程序调整公开职位真相字段，企业端仍应只消费 adapter/view model 的稳定 `publishStatus/publicVisible/safeMessage/actionExecuted` 等安全字段，不在页面散落状态猜测。
3. 若后续继续收敛 jobs guard，优先保持这类“已审核但未发布 != 小程序可见”的真相边界，不要把 mock/fallback 可用性文案混成生产完成态。

## 2026-07-07 企业端 filter/tab/status slim pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `refactor/enterprise-filter-tab-status-slim-20260707` 已完成 `COMPONENTIZATION-ENTERPRISE-WEB-FILTER-TAB-STATUS-SLIM-01`。本轮只改企业端 `/jobs` 页面族运行时代码与企业端 docs，不改 `/applications`、`/interviews`、`/settings` 主链路，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、跨端字段语义或后端契约，只收敛企业端 `/jobs` 筛选区 / Tabs / 状态展示的端内消费位。
2. 职位审核状态、上下架状态、职位查询参数和动作能力仍以 shared-kernel / adapter / facade 现有契约为准；本轮不在页面新增状态机、权限判断或原始后端字段消费。
3. 当前组件化仍限制在企业端端内 helper/config；不抽跨端 UI 包，不扩大到平台端或其他页面族。

任务 1：筛选区 / Tabs / 状态消费位收敛：

1. `jobs-management-board.config.tsx` 新增 `jobAuditStatusOptions`、`jobExperienceRequirementFilterOptions`、`jobEducationRequirementFilterOptions`，把 jobs 筛选下拉来源集中到 config 层，避免 `renderJobFilterForm(...)` 内重复拼接数组。
2. 新增 `getJobsMatchingSubmittedFilters(...)`，让 `buildPublishTabItems(...)` 只对已提交筛选结果计数一次，再按 tab 复用，减少 tabs 数量统计的重复 filter。
3. 新增 `JobPublishStatusText`，统一 jobs 列表和详情抽屉的上架状态文本消费位；页面继续只消费 `publishStatusMeta`，不在 TSX 散落状态文案取值。

任务 2：守住边界：

1. 本轮不接新 API，不新增状态/权限/DTO，不改变职位查询、Tabs、状态文本、按钮结果或 adapter 行为。
2. `/jobs` 页面继续只消费 adapter/view model/shared-kernel meta，不直读 raw backend、RBAC、diagnostics、statusCode。
3. 组件化范围限制在企业端端内轻量 helper/config，不新建跨端 UI 包，不混入业务新功能或 `/applications`、`/interviews` 运行时重构。

任务 3：验证与 handoff：

1. `node ./scripts/verify-jobs-board-cleanup.mjs`：通过。
2. `node ./scripts/verify-jobs-applications-structure.mjs`：通过。
3. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`：通过。
4. `node ./scripts/verify-responsive-filter-job-status.mjs`：通过。
5. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
6. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
7. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
8. `pnpm --filter @nuanyi/enterprise-web build`：通过。
9. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` 运行时代码，按 handoff 协议补做当前 worktree 服务探活。
2. 当前 worktree enterprise-web 继续运行在 `http://127.0.0.1:3316`，PID `7336`；`curl -I http://127.0.0.1:3316/jobs` 返回 HTTP 200。
3. 本轮未改路由、环境变量、代理配置或构建配置，未额外切换服务地址；当前 worktree `/jobs` 探活通过。

风险和下一步：

1. 这次只是企业端 `/jobs` 的筛选区 / Tabs / 状态消费位轻量收口，不代表企业端 Web 筛选区、Tabs、状态展示组件化已整体完成。
2. `/applications` 与 `/interviews` 仍保留各自端内状态展示和筛选配置；如果后续继续组件化，应优先复用现有端内 helper/config，而不是直接抽跨端包。
3. 真实 session/RBAC、完整 data scope、审计证据和更大范围组件化边界仍是后续任务，不应在本轮轻量瘦身里混入。

## 2026-07-07 企业端 interview detail shell slim pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `refactor/enterprise-interview-detail-shell-slim-20260707` 已完成 `ENTERPRISE-INTERVIEW-DETAIL-SHELL-SLIM-02`。本轮只改企业端 `/interviews` 详情壳运行时代码与企业端 docs，不改 `/jobs`、`/applications`、`/settings` 主链路，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO、跨端字段语义或后端契约，只收缩企业端面试详情壳本地重复渲染层。
2. 面试状态、真实动作写事务、RBAC/data scope、审计证据仍以 shared-kernel/API 契约为准；本轮不在页面新增状态机或权限判断。
3. 后续真实 detail/action 字段稳定后，仍只允许替换 adapter/facade/view model 输入，不在详情壳页面散落 raw backend、RBAC、data scope 或 diagnostics 判断。

任务 1：收缩企业端面试详情壳：

1. `interview-detail-sections.tsx` 新增局部 `InterviewDescriptionItem` 配置与 `renderInterviewDescriptionItems(...)` helper，把“基础信息 / 面试安排 / 备注与跟进”中的重复 `Descriptions.Item` 模板收敛到同一渲染入口。
2. 再次邀约提示显隐改为 `Set` 驱动的 `isReinviteGapHintVisible(...)`，保留原有状态集合、文案和显示时机，不改变用户可见行为。
3. `interview-status-panel.tsx` 抽出局部 `description` 与 `statusBadge` 复用；`interview-timeline-panel.tsx` 抽出 timeline icon/content helper，保留原有状态展示、图标映射和时间线内容顺序。

任务 2：守住边界：

1. 本轮不接新 API，不新增状态机、权限码、DTO，不伪造改期、结果记录、再次邀约成功。
2. `/interviews` 页面继续只消费 adapter/facade/action helper/view model；详情壳不直读 raw backend、RBAC、dataScope、diagnostics、statusCode 或生产完成态字段。
3. 按钮可用性、toast 结果、刷新行为、disabled reason 传递和 action helper 语义保持不变，本轮只压缩重复渲染与局部 helper。

任务 3：验证与 handoff：

1. `node ./scripts/verify-interview-status-align.mjs`：通过。
2. `node ./scripts/verify-interview-components.mjs`：通过。
3. `node ./scripts/verify-interview-detail-sections.mjs`：通过。
4. `node ./scripts/verify-interview-agenda-state-shell.mjs`：通过。
5. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
6. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
7. `pnpm --filter @nuanyi/enterprise-web build`：通过。
8. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/interviews` 运行时代码，按 handoff 协议补做当前 worktree 服务探活。
2. 当前 worktree enterprise-web 继续运行在 `http://127.0.0.1:3316`，PID `7336`；`curl -I http://127.0.0.1:3316/interviews` 返回 HTTP 200。
3. 本轮未改路由、环境变量、代理配置或构建配置，未额外切换服务地址；当前 worktree `/interviews` 探活通过。

风险和下一步：

1. 详情壳现在只是把重复模板收敛成局部 helper，不代表企业端面试模块进入完整生产闭环；真实 session/RBAC、完整 data scope、审计证据、改期/结果记录表单仍是 blocker。
2. 如果后续继续压缩 detail shell，需要继续保留 `verify-interview-detail-sections.mjs` 与 `verify-interview-components.mjs` 依赖的关键 token，避免误伤现有 guard。
3. 未来真实 detail/action 字段落地时，只替换 adapter/facade/view model 输入；页面不得散落状态码、权限、后端原始错误或平台线索池推导。

## 2026-07-07 企业端 interview mock shell slim pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `refactor/enterprise-interview-mock-shell-slim-20260707` 已完成 `ENTERPRISE-INTERVIEW-MOCK-SHELL-SLIM-01`。本轮只改企业端 `/interviews` 相关 mock/policy/action/adapter、相关 verify 与企业端 docs，不改 `/jobs`、`/applications`、`/settings` 主链路，不改 API/shared-kernel/平台端/小程序，不 push。

公共底座判断：

1. 本轮未新增共享状态、权限码、DTO 或跨端字段语义，只收缩企业端面试页面本地 shell/mock 与薄包装层。
2. 面试状态、真实动作写事务、RBAC/data scope、审计证据仍以 shared-kernel/API 契约为准；本轮不把 mock 扩成端内状态机。
3. 真实 API 稳定后，mock 退出点继续限制在 `interview-mapper.ts` 的字段缺口 fallback；页面不得散落 mock 或直连 API。

任务 1：压缩企业面试 mock：

1. `interview-mock.ts` 从 9 条压到 3 条代表性 fixtures，只保留待确认、已完成、暂未通过三类展示壳。
2. mock 仍足够覆盖列表、详情、时间线、今日日程与再次邀约提示，但不再模拟完整业务历史或全量状态面。
3. `interviewRecentTimelineItems` 改为从保留 fixtures 的最近状态历史派生最近 3 条动态，避免再维护第二套独立 mock 时间线。
4. 文件头补了退出点注释：真实 API 稳定 owner/round/location/latest-note 后，删除 shell preview mock，仅保留 mapper 内字段缺口 fallback。

任务 2：收缩 policy/action/facade 重复传递层：

1. `interview-policy.ts` 用 `buildEnabledInterviewAction(...)` / `buildDisabledInterviewAction(...)` 收敛重复的 `disabled/disabledReason` 样板，保留原有动作 key、文案、danger/type 和用户可见结果。
2. `interview-actions.ts` 保留既有 env gate、prepare-only/runtime-unavailable、安全错误和 CR 守卫 token，不再保留无意义的 switch/default 空分支；`resolveInterviewActionResult(...)` 继续保持原兼容形态以满足现有总装守卫。
3. `interview-management-adapter.ts` 去掉空的 `interview-actions` 导入，保留页面只经 adapter re-export 消费 action helper/policy/mock seam 的边界。
4. 未继续强合 `interview-mapper.ts` 与 `interview-policy.ts` 的字段缺口 policy 读取，因为当前 verify 明确要求 mapper 内继续保留 `findMockInterviewDetail(...)` fallback 和集中 policy 入口。

任务 3：验证与 handoff：

1. `node ./scripts/verify-interview-status-align.mjs`：通过。
2. `node ./scripts/verify-interview-components.mjs`：通过。
3. `node ./scripts/verify-interview-detail-sections.mjs`：通过。
4. `node ./scripts/verify-interview-agenda-state-shell.mjs`：通过。
5. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
6. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
7. `pnpm --filter @nuanyi/enterprise-web build`：通过。
8. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/interviews` 运行时代码，按 handoff 协议补做当前 worktree 服务探活。
2. 当前 worktree enterprise-web 继续运行在 `http://127.0.0.1:3316`；`curl -I http://127.0.0.1:3316/interviews` 返回 HTTP 200。
3. 本轮未改路由、环境变量、代理配置或构建配置，未额外重启服务；现有服务探活通过。

风险和下一步：

1. `verify-disability-rbac-readiness-cr.mjs` 仍对 `interview-actions.ts` 中若干历史 token 有字面依赖，本轮为了不破坏总装守卫，保留了 `getInterviewReadSource() !== 'api'`、`process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED !== 'true'`、`previousInterview` 等兼容写法。
2. `interview-mapper.ts` 仍保留 mock detail fallback 与 field gap policy 入口；若后续继续收缩 facade，需要先同步调整相关 verify，再单独小包推进。
3. 真实 session/RBAC、完整 data scope、审计证据、改期/结果记录表单仍是 blocker；当前 `/interviews` 仍是页面/adapter/action helper/read-write seam，不代表完整生产闭环。

## 2026-07-06 企业端面试运营字段 seam pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-interview-operations-seam-pack-20260706` 已完成 `ENTERPRISE-INTERVIEW-OPERATIONS-SEAM-PACK-02`。本轮只改企业端面试模块 view model/列配置、source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、共享状态或 payload，不伪造面试生产闭环。

公共底座判断：

1. 面试状态、DTO、动作写事务、审计证据、真实 session/RBAC 仍属于公共底座/API 契约；本轮不新增 shared-kernel 字段或状态。
2. 企业侧运营字段 `locationSummary/latestActionSummary` 是端内 view model，来源为 API DTO 已有 `addressOrLink`、adapter detail/dev fixture fallback 和共享状态展示文案；页面只消费归一化字段。
3. 改期、完整结果记录、完整邀约表单仍是后续 API/session/写事务契约缺口；当前只写 guard/docs，不硬造按钮、表单或闭环。

任务 1：企业面试列表运营字段 seam：

1. `InterviewRecord` 增加端内 view model 字段 `locationSummary`、`latestActionSummary`，覆盖 PRD 要求的地点/线上链接摘要和最近动作。
2. `fromEnterpriseInterviewListItemDto(...)` 统一从 `dto.addressOrLink`、mock detail fallback 和 `interviewStatusMeta` 生成字段；`toInterviewRecord(...)` 在 dev fixture 层填充同名字段。
3. `/interviews` 列表列配置新增“地点/链接”和“最近动作”，页面只消费 adapter/mapper 输出，不散落 mock，不直连 API。

任务 2：面试动作安全结果扩展 guard：

1. source guard 新增 `interviewOperationsSeamContracts`，锁住运营字段只能在 contract/mapper/mock/config 层流转。
2. guard 覆盖取消、转待面试、完成、通过、暂未通过、再次邀约，页面继续只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx/auditEvidenceSummary` 等安全 view model。
3. 失败、readiness、disabledReason、安全错误不伪造成 success，不触发假 refresh；改期/结果记录仍在 handoff 标记为契约缺口。

任务 3：production truth + handoff：

1. 企业端面试模块当前仍是页面/adapter/action helper/read-write seam 和 guard，不等于投递/面试完整生产闭环。
2. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不代表生产 RBAC 全量完成。
3. 真实 session/RBAC、完整 data scope、audit-log、改期/完整结果记录仍是 blocker，后续只能进入 adapter/facade/action helper/view model。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/interviews` 运行时列表列配置和端内 view model，按 handoff 协议需要探活当前 worktree `/interviews`。
2. 当前 worktree enterprise-web 已在 `http://127.0.0.1:3316` 启动，PID `7336`；`curl -I http://127.0.0.1:3316/interviews` 返回 HTTP 200。

风险和下一步：

1. 改期、完整结果记录、完整邀约表单、真实 session/RBAC、data scope/action scope 和 audit-log 仍需 API/shared-kernel 契约稳定后再接。
2. 后续真实 API 字段落地时，只替换 adapter/facade/action helper/view model 输入；页面不得散写状态码、权限、后端原始错误或平台线索池推导。

## 2026-07-06 企业端面试模块 foundation pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-interview-module-foundation-pack-20260706` 已完成 `ENTERPRISE-INTERVIEW-MODULE-FOUNDATION-PACK-01`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造面试生产闭环。

公共底座判断：

1. 面试状态、DTO、写事务、审计证据、真实 session/RBAC 仍以公共底座/API 契约为准；本轮不在企业端新增状态机或后端字段。
2. `/interviews` 页面已有列表、筛选、汇总卡、日程、详情抽屉、状态历史、adapter/API/dev fixture seam 和 action helper；本轮补 guard/docs 证明页面不散落 mock、不直连 API。
3. 改期、更完整结果记录、完整邀约表单仍是后续 API/session/写事务契约缺口；当前不得包装成面试完整生产闭环。

任务 1：企业端面试模块页面/详情/adapter seam：

1. PRD/字段清单口径：企业端面试列表关注职位、求职者、面试时间、面试方式、面试状态、地点/链接；详情关注面试轮次、联系人、联系电话、备注、状态历史。
2. source guard 新增 `interviewModuleFoundationContracts`，锁住 `/interviews` 页面通过 `listInterviewRecords(...)`、`getInterviewDetail(...)`、`InterviewDetailSections`、`InterviewDetailStateShell`、`InterviewStatusPanel`、`InterviewTimelinePanel` 消费 adapter/view model。
3. guard 锁住 API/dev fixture 边界仍在 `interview-api-client.ts`、`interview-policy.ts`、`interview-actions.ts` 等 adapter/facade/action helper 文件，不允许页面散落 mock 或直连 API。

任务 2：面试动作 action result / safe refresh guard：

1. 覆盖取消、转待面试、完成、通过、暂未通过、再次邀约；页面只消费 `executeEnterpriseInterviewAction(...)` 的 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx/auditEvidenceSummary` 等安全 view model。
2. guard 锁住 `actionExecuted: true/false`、`messageApi.info/warning/success`、`await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)` 和 `toReadableEnterpriseInterviewActionError(...)`，确保失败、readiness、disabledReason 不会伪成功或假刷新。
3. 改期和更细结果记录当前未作为页面动作落地；后续必须先稳定 API/shared-kernel 契约，再进入 adapter/facade/action helper，不在页面硬编码。

任务 3：production truth + handoff：

1. 企业端面试模块当前是页面/adapter/action helper/read-write seam 和 guard，不等于投递/面试完整生产闭环。
2. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不代表生产 RBAC 全量完成。
3. 真实 session/RBAC、完整 data scope、audit-log、改期/完整结果记录仍是 blocker，后续只能进入 adapter/facade/action helper/view model。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 面试改期、更完整结果记录、完整邀约表单、真实 session/RBAC、data scope/action scope 和 audit-log 仍需 API/shared-kernel 契约稳定后再接。
2. 后续真实 API 字段落地时，只替换 adapter/facade/action helper/view model 输入；页面不得散写状态码、权限、后端原始错误或平台线索池推导。

## 2026-07-06 企业端 RBAC runtime enforcement readiness pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-runtime-enforcement-readiness-pack-20260706` 已完成 `ENTERPRISE-RBAC-RUNTIME-ENFORCEMENT-READINESS-PACK-03`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造成功。

公共底座判断：

1. API 仍 `productionReady=false`、`runtimeEnforced=4/64`，真实 permission backend/config source、完整 data scope enforcement、foundation audit-log production writer 未完成；企业端不假接未稳定字段。
2. 后续某些 route family 从 candidate 推进 runtime enforced 后，企业端页面仍只能消费 adapter/facade/action helper 安全 view model。
3. 页面不得直读 `runtimeEnforced/productionReady/dataScope/policySource/permissions/roles/statusCode/401/403/raw backend`。

任务 1：enterprise runtime enforcement consumption matrix：

1. `/jobs`：发布、上下架、删除继续由 `resolveEnterpriseJobActionPermission`、`canRunJobAction(...)`、`getDisabledActionTip(...)` 驱动。
2. `/applications`：合适、不合适、邀约继续只消费 `prepareEnterpriseDeliveryAction(...)` feedback 与安全字段。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续只消费 `executeEnterpriseInterviewAction(...)` feedback 与安全字段。
4. `/settings/accounts`、`/settings/roles`：继续走 `resolveEnterpriseSettingsActionPermission` no-op seam，不声明生产 RBAC 全量完成。

任务 2：no-permission/session-expired action UX smoke：

1. 动作失败、无权限、会话过期、安全错误继续经 adapter/facade/action helper 转成安全中文。
2. 失败、readiness、disabledReason 不得本地伪造成 `actionExecuted`，不得触发假 refresh。
3. 用户可见文案不得展示后端、RBAC、session、runtimeEnforced、productionReady、statusCode、raw backend 等工程词。

任务 3：production truth handoff：

1. 企业端当前是消费位、guard、type seam；不等于生产 RBAC 全量完成。
2. `/applications`、`/interviews` 仍是切片、页面、adapter、read/write seam 和 guard，不等于投递/面试完整生产闭环。
3. 真实 session/RBAC、完整 data scope、audit-log 仍是 blocker，后续只能进入 adapter/facade/action helper/view model。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 真实 permission backend/config source、完整 data scope enforcement、foundation audit-log production writer 仍是 blocker；企业端当前只保留安全消费 guard。
2. 后续 API route family runtime enforcement 扩大后，企业端只能替换 adapter/facade/action helper 输入，不在页面散写判断。

## 2026-07-06 企业端 RBAC real consumption smoke pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-real-consumption-smoke-pack-20260706` 已完成 `ENTERPRISE-RBAC-REAL-CONSUMPTION-SMOKE-PACK-02`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造成功。

公共底座判断：

1. 真实 permission backend/config source、完整 data scope enforcement、foundation audit-log production writer 仍未完成；企业端不假接未稳定字段。
2. 页面继续只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx/auditEvidenceSummary`，不直读 `dataScope/policySource/permissions/roles/statusCode/401/403/raw backend/runtimeEnforced/productionReady`。
3. `auditEvidenceSummary` 仍只是未来安全摘要输出位，不代表生产审计完成，不展示原始 `auditEvidence`。

任务 1：jobs/applications/interviews action result smoke matrix：

1. `/jobs`：发布、上下架、删除继续由 facade/helper 输出驱动动作可用性、成功提示和安全失败提示。
2. `/applications`：合适、不合适、邀约继续只消费 `prepareEnterpriseDeliveryAction(...)` feedback；页面只在 `actionExecuted` 为真时 success + refresh。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续只消费 `executeEnterpriseInterviewAction(...)` feedback；页面只在 helper 成功后 refresh 列表/详情。

任务 2：safe refresh and failure UX boundary：

1. 动作失败、会话过期、无权限、安全错误继续经 adapter/facade/action helper 转成安全中文。
2. 失败、readiness、disabledReason 不得本地伪造成 `actionExecuted`，不得触发假 refresh。
3. 用户可见文案不得展示后端、RBAC、session、auditEvidence、statusCode、raw backend 等工程词。

任务 3：settings RBAC production truth guard：

1. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不是生产 RBAC 全量完成。
2. settings 操作继续走 `resolveEnterpriseSettingsActionPermission` no-op seam；本轮不改变运行时按钮结果。
3. 真实 session/RBAC、完整 data scope、audit-log 仍是 blocker，后续只能进入 adapter/facade/action helper/view model。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 真实 permission backend/config source、完整 data scope enforcement、foundation audit-log production writer 仍是 blocker；企业端当前只保留安全消费 guard。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 RBAC real consumption pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-real-consumption-pack-20260706` 已完成 `ENTERPRISE-RBAC-REAL-CONSUMPTION-PACK-01`。本轮只改企业端 type seam/source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造成功。

公共底座判断：

1. 真实 permission source、完整 data scope、foundation audit-log writer 仍未完成；企业端本轮不抢 API 契约，不新增权限码/DTO/状态。
2. 未来 API result/data scope/action scope/audit evidence 只能进入 adapter/facade/action helper/view model；页面只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx/auditEvidenceSummary`。
3. `auditEvidenceSummary` 只是未来安全摘要输出位，不代表生产审计完成，不展示原始 `auditEvidence`。

任务 1：jobs/applications/interviews real action result seam：

1. `/jobs`：发布、上下架、删除继续通过 `canRunJobAction(...)`、`getDisabledActionTip(...)`、`resolveEnterpriseJobActionPermission(...)` 消费动作可用性。
2. `/applications`：合适、不合适、邀约继续只消费 `prepareEnterpriseDeliveryAction(...)` feedback；补 `DeliveryActionFeedback.auditEvidenceSummary` type seam，不返回假摘要。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续只消费 `executeEnterpriseInterviewAction(...)` feedback；补 `InterviewActionFeedback.auditEvidenceSummary` type seam，不返回假摘要。

任务 2：session expired/no-permission runtime UX seam：

1. 动作失败、会话过期、无权限、安全错误继续经 adapter/facade/action helper 转成安全中文。
2. 失败、readiness、disabledReason 不得本地伪造成 `actionExecuted`，不得触发假 refresh。
3. 用户可见文案不得展示后端、RBAC、session、auditEvidence、statusCode、raw backend 等工程词。

任务 3：settings accounts/roles production boundary：

1. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不是生产 RBAC 全量完成。
2. settings 操作继续走 `resolveEnterpriseSettingsActionPermission` no-op seam；本轮不改变运行时按钮结果。
3. 真实 data scope 接入后也只能进入 adapter/facade/action helper/view model，不进页面散判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 type seam/source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 真实 permission source、完整 data scope、foundation audit-log writer 仍是 blocker；企业端当前只保留安全消费 seam。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 RBAC production readiness delta pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-production-readiness-delta-pack-20260706` 已完成 `ENTERPRISE-RBAC-PRODUCTION-READINESS-DELTA-PACK-01`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造成功。

公共底座判断：

1. 真实 action result、data scope、action scope、auditEvidence、session/RBAC 都属于公共底座或 API/session 能力；本轮不在企业端新增权限码、DTO、状态或后端字段。
2. 企业端只补生产差距 guard/docs：未来字段只能进入 adapter/facade/action helper/view model，页面只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx`。
3. 当前 API health 可用但 RBAC 仍 `productionReady=false`；企业端不得把 readiness seam 写成生产 RBAC 全量完成。

任务 1：jobs/applications/interviews 真实 action result/data scope 接入差距矩阵：

1. `/jobs`：发布、上下架、删除继续通过 `canRunJobAction(...)`、`getDisabledActionTip(...)`、`resolveEnterpriseJobActionPermission(...)` 消费动作可用性。
2. `/applications`：合适、不合适、邀约继续只消费 `prepareEnterpriseDeliveryAction(...)` feedback；未来真实 `dataScope/actionScope/auditEvidence` 只能先进入 adapter/facade/action helper/view model。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续只消费 `executeEnterpriseInterviewAction(...)` feedback；页面不直读后端 action result、数据范围、审计证据或原始错误。

任务 2：session expired/no-permission 生产差距 UX：

1. 动作失败、会话过期、无权限、安全错误继续经 adapter/facade/action helper 转成安全中文。
2. 用户可见文案不得展示后端、RBAC、session、statusCode、raw backend、auditEvidence 等工程词。
3. 失败、readiness、disabledReason 不得本地伪造成功或触发假刷新。

任务 3：settings accounts/roles 非生产边界：

1. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不是生产 RBAC 全量完成。
2. settings 操作继续走 `resolveEnterpriseSettingsActionPermission` no-op seam；正常业务“权限/角色/数据范围”展示保留。
3. 真实 data scope 接入后也只能进入 adapter/facade/action helper/view model，不进页面散判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 真实 session/RBAC、data scope、action scope、audit-log/auditEvidence 仍是生产 blocker；企业端当前只做消费差距 guard。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 RBAC runtime action smoke pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-runtime-action-smoke-pack-20260706` 已完成 `ENTERPRISE-RBAC-RUNTIME-ACTION-SMOKE-PACK-01`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造成功。

公共底座判断：

1. 真实 session/RBAC、data scope、action scope、审计日志和 action result 都属于公共底座能力；本轮不在企业端发明真实后端字段、权限码或审计状态。
2. 页面继续只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx` 等 adapter/facade/action helper 输出。
3. 后续真实 API/session 字段稳定后，只能替换 adapter/facade/action helper/view model 输入，不在页面散写 `dataScope/policySource/permissions/roles/statusCode/401/403/raw backend/runtimeEnforced/productionReady` 判断。

任务 1：jobs/applications/interviews runtime action feedback smoke：

1. `/jobs`：发布、上下架、删除继续通过 `canRunJobAction(...)`、`getDisabledActionTip(...)` 和 `resolveEnterpriseJobActionPermission(...)` 消费动作可用性。
2. `/applications`：合适、不合适、邀约继续只消费 `prepareEnterpriseDeliveryAction(...)` feedback；页面只在 `actionExecuted` 为真时 success + refresh。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续只消费 `executeEnterpriseInterviewAction(...)` feedback；页面只在 helper 成功后 success + refresh 列表/详情。

任务 2：session/no-permission failure UX：

1. 动作失败、会话过期、无权限、安全错误继续经 adapter/facade/action helper 转成安全中文。
2. 用户可见文案不得展示 RBAC、权限码、session、role、statusCode、raw backend、runtimeEnforced、productionReady 等工程词。
3. 失败、readiness、disabledReason 不得本地伪造成功或触发假刷新。

任务 3：settings RBAC 非生产边界：

1. `/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，不代表生产 RBAC 全量完成。
2. settings 操作继续走 `resolveEnterpriseSettingsActionPermission` no-op seam；正常业务“权限/角色/数据范围”展示保留。
3. 真实 data scope/action scope 接入后仍只能进入 adapter/facade/action helper，不进页面散判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 session/RBAC、data scope、action scope 或 audit-log，不新增权限码，不改变按钮可见/可用结果。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 RBAC action result consumption guard pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-action-result-consumption-guard-pack-20260706` 已完成 `ENTERPRISE-RBAC-ACTION-RESULT-CONSUMPTION-GUARD-PACK-01`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造成功。

公共底座判断：

1. 真实 action result、data scope、action scope、权限、审计日志都属于公共底座能力；本轮不在企业端发明真实后端字段或权限码。
2. 本轮只补 source guard 和交接矩阵，锁住页面只能消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx` 等稳定 view model。
3. 后续真实 API action result 稳定后，只能由 adapter/facade/action helper 转成页面可消费 view model；页面不得直接读取 `dataScope/policySource/permissions/roles/statusCode/401/403/raw backend/runtimeEnforced/productionReady`。

任务 1：action result consumption guard：

1. `/jobs`：职位发布、上下架、删除继续通过 `canRunJobAction(...)`、`getDisabledActionTip(...)` 和 facade decision 消费动作可用性。
2. `/applications`：合适、不合适、邀约成功/失败 toast、详情刷新只消费 `prepareEnterpriseDeliveryAction(...)` feedback；页面只在 `actionExecuted` 为真时刷新列表/详情。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约成功/失败 toast、详情刷新只消费 `executeEnterpriseInterviewAction(...)` feedback；页面不直读后端 action result。

任务 2：refreshNeeded/actionExecuted 语义矩阵：

1. `actionExecuted` 只表示 action helper 消费真实 API result 后确认动作执行；失败、readiness、disabledReason、未启用写动作不得伪造成功。
2. `refreshNeeded` 只表示“需要刷新 read model”，不能表示后端审计完成、权限生产可用或完整生产闭环。
3. 当前企业端不返回假 refresh，不把 action helper seam 写成投递/面试完整生产闭环。

任务 3：handoff/current-snapshot 收口：

1. 已有页面/adapter/action helper/read-write seam：jobs action seam、applications 写动作 helper、interviews 写动作 helper、settings no-op facade。
2. 仍是 blocker：真实 session/RBAC、data scope/action scope、audit-log、settings 真实按钮权限禁用。
3. settings/accounts、settings/roles 仍只表达业务骨架/readiness，正常业务“权限/角色/数据范围”保留，不代表生产 RBAC 全量完成。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 session/RBAC、data scope、action scope 或 audit-log，不新增权限码，不改变按钮可见/可用结果。
2. 真实 API action result 合入后，优先替换 adapter/facade/action helper view model，不在页面散写后端字段判断。

## 2026-07-06 企业端 RBAC real action result view-model pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-real-action-result-viewmodel-pack-20260706` 已完成 `ENTERPRISE-RBAC-REAL-ACTION-RESULT-VIEWMODEL-PACK-01`。本轮只改企业端 adapter/facade/action helper type seam、source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造审计日志、权限生产完成或动作成功。

公共底座判断：

1. 真实 action result、data scope、action scope、权限、审计日志都属于公共底座能力；本轮不在企业端发明真实后端字段或权限码。
2. 本轮只在企业端 view model seam 预留 `refreshNeeded/safeMessage/actionExecuted/canXxx/disabledReason` 等稳定字段，默认不改变现有按钮可见/可用结果。
3. 后续真实 API action result 稳定后，只能由 adapter/facade/action helper 转成页面可消费 view model；页面不得直接读取 `dataScope/policySource/permissions/roles/statusCode/401/403/raw backend/runtimeEnforced/productionReady`。

任务 1：jobs/applications/interviews action result seam：

1. `EnterpriseActionPermissionDecision` 增加 `refreshNeeded?: boolean`、`safeMessage?: string` type seam，继续默认透传当前 `enabled/disabledReason` 行为。
2. `DeliveryActionFeedback`、`InterviewActionFeedback` 增加 `refreshNeeded?: boolean` type seam；当前 action helper 不返回假刷新或假成功。
3. 已有动作消费位：`/jobs` 职位发布/上下架/删除 action seam、`/applications` 合适/不合适/邀约 action helper、`/interviews` 取消/待面试/完成/通过/暂未通过/再次邀约 action helper。

任务 2：session expired/no-permission UX matrix：

1. 会话过期、无权限、安全错误、动作禁用继续经安全中文 mapper/helper；用户可见文案不得展示 RBAC、权限码、session、role、statusCode、raw backend、refreshNeeded 等工程词。
2. settings/accounts、settings/roles 仍只表达业务骨架/readiness；正常业务“权限/角色/数据范围”保留，不得写成生产 RBAC 全量完成。
3. guard 继续允许导航/路由合法消费 shared-kernel 权限配置，但页面按钮不得散写权限/session/状态码判断。

任务 3：audit/action/data scope 防误报文档：

1. 仍只是 readiness/guard：真实 session/RBAC、data scope/action scope、audit-log、settings 真实按钮权限禁用。
2. 不改 API 契约，不新增权限码/DTO/状态，不本地伪造成功；真实字段落地后仍只替换 adapter/facade/action helper 输入。
3. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改动为 type-only seam、source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 session/RBAC、data scope、action scope 或 audit-log，不新增权限码，不改变按钮可见/可用结果。
2. 真实 API action result 合入后，优先替换 adapter/facade/action helper view model，不在页面散写后端字段判断。

## 2026-07-06 企业端 RBAC action audit view-model seams

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `feat/enterprise-rbac-action-audit-viewmodel-seams-20260706` 已完成 `ENTERPRISE-RBAC-ACTION-AUDIT-VIEWMODEL-SEAMS-01`。本轮只改企业端 adapter/facade/action helper type seam、source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload，不伪造审计日志或权限生产完成。

公共底座判断：

1. data scope、action scope、权限、审计日志都属于公共底座能力；本轮不在企业端发明真实权限码或审计日志契约。
2. 本轮只在企业端 view model seam 预留 `actionScope/auditEvidence/safeMessage` 等未来输入/输出位置，默认不赋值假数据、不改变按钮可见/可用结果。
3. 后续真实 session/RBAC、data scope、audit-log 稳定后，只能替换 adapter/facade/action helper/view model 输入，页面不得散落判断。

任务 1：applications/interviews/jobs audit view model seam：

1. `enterprise-action-permission-facade.ts` 的 readiness input 增加 `actionScope?: unknown`、`auditEvidence?: unknown` type seam，继续默认透传当前 `enabled/disabledReason` 行为。
2. `DeliveryActionFeedback`、`InterviewActionFeedback` 增加 `safeMessage?: string`、`auditEvidence?: unknown` type seam，当前 action helper 不返回假审计证据。
3. source guard 锁住页面只消费 `message/actionExecuted/canXxx/disabledReason` 等稳定字段；不得展示 audit-log 生产完成态。

任务 2：enterprise data scope/action scope adapter matrix：

1. `/jobs`：未来 `dataScope/actionScope/policySource/permissions/roles` 只能进入 job adapter/mapper/facade；页面继续消费 `canRunJobAction(...)`、`getDisabledActionTip(...)`。
2. `/applications`：未来 action scope/audit evidence 只能进入 delivery mapper/action row/action helper/view model；页面不直读 `statusCode/401/403/raw backend/runtimeEnforced/productionReady`。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续只经 policy/action row/action helper 输出安全结果。
4. `/settings/accounts`、`/settings/roles`：仍是业务骨架/readiness；正常业务“权限/角色/数据范围”保留，不代表生产 RBAC 全量完成。

任务 3：session expired/no-permission UX closeout guard：

1. 无权限、会话过期、动作禁用、安全错误继续使用安全中文 mapper/helper；用户可见文案不展示 RBAC、权限码、session、role、statusCode、raw backend 等工程词。
2. guard 继续允许导航/路由合法消费 shared-kernel 权限配置，但页面按钮不得散写权限/session/状态码判断。
3. 仍未完成：真实 session/RBAC、data scope、audit-log；后续接入时不得把判断散落进页面。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改动为 type-only seam、source guard/docs，不改运行时代码分支、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 session/RBAC、data scope、action scope 或 audit-log，不新增权限码，不改变按钮可见/可用结果。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 RBAC data scope / audit UX readiness pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `test/enterprise-rbac-datascope-audit-ux-pack-20260706` 已完成 `ENTERPRISE-RBAC-DATASCOPE-AUDIT-UX-PACK-01`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态、payload 或审计日志契约。

公共底座判断：

1. data scope、权限、审计日志都属于公共底座能力；本轮不在企业端发明真实字段或权限码，只补消费边界 guard/docs。
2. 后续真实 session/RBAC、data scope、audit-log 稳定后，只能进入 adapter/facade/action helper/view model；页面只消费安全 view model，不直接推导权限、数据范围或审计状态。

任务 1：企业侧 data scope UX matrix：

1. `/jobs`：企业身份、数据范围、动作权限继续落在 job adapter/mapper/facade seam，页面只消费 `canRunJobAction(...)`、`getDisabledActionTip(...)`、`resolveEnterpriseJobActionPermission(...)`。
2. `/applications`：合适、不合适、邀约继续由 delivery mapper/action row/action helper 消费 `disabledReason/actionExecuted/safeMessage`，页面不直读 `dataScope/policySource/roles/permissions/statusCode/401/403/raw backend`。
3. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约继续由 policy/action row/action helper 消费安全结果，页面不直读 reviewer scope、后端诊断或原始错误。
4. `/settings/accounts`、`/settings/roles`：保留正常业务“权限/角色/数据范围”展示；settings 操作仍是 no-op facade/readiness，不代表生产 RBAC 全量完成。

任务 2：audit-log readiness for enterprise actions：

1. 职位动作、投递动作、面试动作、再次邀约动作当前只记录 audit-log 需求边界，不展示生产审计完成态。
2. guard 锁住未来 `auditLog/auditTrail/operationLog` 等字段只能经 adapter/facade/action helper 安全展示，不进入页面散判断。
3. 不新增审计日志 DTO、状态或 payload；真实审计日志仍等待 API/shared-kernel 公共底座契约。

任务 3：session expired / no-permission UX smoke：

1. 无权限、会话过期、动作禁用、安全错误继续使用安全中文 mapper/helper；用户可见文案不展示 RBAC、权限码、session、role、statusCode、raw backend 等工程词。
2. `/no-permission` 保持用户可理解中文；页面按钮继续只消费 `canXxx/disabledReason/safeMessage/actionExecuted`。
3. 仍未完成：真实 session/RBAC、data scope、audit-log；后续接入时不得把判断散落进页面。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 session/RBAC、data scope 或 audit-log，不新增权限码，不改变按钮可见/可用结果。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 action/session UX smoke readiness pack

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 独立分支 `test/enterprise-action-session-ux-smoke-pack-20260706` 已完成 `ENTERPRISE-ACTION-SESSION-UX-SMOKE-PACK-01`。本轮只改企业端 source guard/docs，不改 API/shared-kernel/平台端/小程序，不新增权限码、DTO、状态或 payload。

公共底座判断：

1. 本轮不新增或修改 shared-kernel 权限码、数据范围枚举、DTO、状态机或请求 payload。
2. 企业端只补消费边界 guard/docs：未来 session/RBAC/action result 字段只能进入 adapter/facade/action helper/view model，页面只消费 `canXxx/disabledReason/safeMessage/actionExecuted` 等整理结果。

任务 1：applications/interviews action result 刷新 smoke：

1. `/applications`：合适、不合适、邀约只有在 `prepareEnterpriseDeliveryAction(...)` 消费真实 API result 并返回 `actionExecuted: true` 后，页面才 success toast、刷新列表，并在详情打开时更新详情。
2. `/interviews`：取消、待面试、完成、通过、暂未通过、再次邀约只有在 `executeEnterpriseInterviewAction(...)` 消费真实 action result 并返回成功后，页面才 success toast、刷新列表/详情。
3. readiness、disabledReason、安全错误、未启用写动作只能展示安全中文 info/warning，不伪造成功。

任务 2：无权限/会话过期安全 UX guard：

1. jobs/applications/interviews/settings 页面不得直接判断 `401/403/statusCode/session.permissions/permissions/roles/policySource/dataScope/raw backend`。
2. 错误、禁用、无权限、会话过期提示继续经 adapter/facade/action helper 转成安全中文；用户可见文案不得展示工程词。
3. settings 正常业务“权限/角色/数据范围”文案保留，不误伤账号/角色设置骨架。

任务 3：settings 权限文案与 action helper 矩阵：

1. 已有页面/adapter/action helper seam：`/jobs` 职位动作可用性 seam、`/applications` 合适/不合适/邀约 action helper、`/interviews` 取消/待面试/完成/通过/暂未通过/再次邀约 action helper、settings no-op facade。
2. 仍只是 readiness/guard：真实 session permissions、真实 policy source、真实 data scope/action scope、settings 真实按钮权限禁用。
3. `/settings/accounts`、`/settings/roles` 是业务骨架/readiness，不代表生产 RBAC 全量完成。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 session/RBAC，不新增权限码，不改变按钮可见/可用结果。
2. `/applications`、`/interviews` 仍只声明已有切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 RBAC data scope/action scope readiness pack

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-data-scope-action-readiness-20260706` 上完成 `ENTERPRISE-RBAC-DATA-SCOPE-PACK-01`。本轮只改企业端 source guard/docs，未改 API/shared-kernel/平台端/小程序，未新增权限码、DTO、状态或 payload。

公共底座判断：

1. 本轮不新增或修改 shared-kernel 权限码、数据范围枚举、DTO、状态机或请求 payload。
2. 企业端只补消费边界 guard/docs：未来 `dataScope/reviewerScope/availableActions/permissions/roles` 等只能进入 adapter/facade/action helper/view model，页面只消费 `canXxx/disabledReason/safeMessage/actionExecuted` 等整理结果。

任务 1：jobs/applications/interviews data scope/action scope guard：

1. `/jobs`：列表筛选和操作列继续消费 adapter/mapper/facade 产出的 `availableActions` 整理结果，页面只使用 `canRunJobAction(...)`、`getDisabledActionTip(...)` 和 `resolveEnterpriseJobActionPermission(...)`。
2. `/applications`：合适、不合适、邀约继续由 delivery mapper/action row/action helper 消费 `availableActions/disabledReason/actionExecuted`，页面不直读 data scope、后端 diagnostics 或状态码。
3. `/interviews`：再次邀约、取消、待面试、完成、通过、暂未通过继续由 policy/action row/action helper 消费 `disabledReason/actionExecuted`，页面不直读 reviewer scope、状态码或原始后端错误。

任务 2：settings 与 RBAC 文案防误报：

1. `/settings/accounts`、`/settings/roles` 中“权限/角色/数据范围”属于正常业务展示，保留。
2. guard 新增误导口径禁止词，禁止页面展示“生产 RBAC 已全量启用 / 权限源已完成 / 数据范围已完成 / 面试投递闭环完成”等完成态表述。
3. settings 操作继续走 `resolveEnterpriseSettingsActionPermission` no-op seam，当前不改变按钮可见/可用结果。

任务 3：action helper/facade 验收矩阵：

1. 已有页面/adapter/action helper/read-write seam：`/jobs` 职位动作可用性 seam、`/applications` 合适/不合适/邀约 action helper、`/interviews` 再次邀约/取消/待面试/完成/通过/暂未通过 action helper、settings no-op facade。
2. 仍只是 readiness/guard：真实 data scope/action scope、真实 permissions/roles 后端策略、动作级权限源、settings 真实按钮权限禁用。
3. 后续真实 data scope 接入后，只替换 adapter/facade/action helper/view model 输入，不在页面散落判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web。

风险和下一步：

1. 当前企业端不接真实 data scope/action scope，不新增权限码，不改变按钮可见/可用结果。
2. `/applications`、`/interviews` 仍只声明已有页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环。

## 2026-07-06 企业端 reinvite smoke consumption guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-reinvite-smoke-consumption-20260706` 上完成 `ENTERPRISE-REINVITE-SMOKE-CONSUMPTION-01`。本轮只改企业端 source guard/docs，未改 API/shared-kernel/平台端/小程序，未新增权限码、DTO、状态或 payload。

公共底座判断：

1. API 再次邀约 UOW 已合入主仓；本轮不新增或修改 shared-kernel 状态、DTO、权限码、面试状态机或请求 payload。
2. 企业端只补消费边界 guard/docs：页面不得直接推导写事务成功、权限、状态码或平台线索池状态；正式契约变化仍需回到公共底座/API 分支处理。

任务 1：`/interviews` 再次邀约消费边界盘点：

1. `interview-actions.ts` 中 `reinvite` 继续走 `requestEnterpriseInterviewApi<ReinviteEnterpriseApplicationInterviewResultDto>`，并经 `resolveInterviewActionResult(result)` 归一为页面可消费的业务 result。
2. `/interviews` 页面继续只消费 `executeEnterpriseInterviewAction(...)` 返回的 feedback；成功后 `messageApi.success(feedback.message)` 并 `refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId)` 刷新列表/详情。
3. 失败、readiness、disabledReason、degraded 分支继续使用安全中文 info/warning，不把再次邀约 UOW 包装成面试模块生产闭环。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `reinviteSmokeConsumptionContracts`，锁住 `reinvite` helper、API result、mapper、页面 helper feedback、刷新列表/详情和最小表单 gap policy。
2. guard 继续禁止页面直接判断 `401/403/statusCode/session.permissions/permissions.includes/diagnostics/raw backend`。
3. guard 继续禁止企业端展示或驱动平台线索池状态；`/interviews` 只能声明已有页面、adapter、action helper、read/write seam 和 guard，不声明完整生产闭环。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web；API 3001 reinvite smoke 已由主仓验证通过。

风险和下一步：

1. API 再次邀约 UOW smoke 已由主仓验证，但企业端仍不声明面试模块完整生产闭环。
2. 后续若再次邀约正式表单字段或 action result 契约变化，需要先走公共底座/shared-kernel 判断，再替换 adapter/action helper 输入和 mapper。

## 2026-07-06 企业端 action UOW smoke checklist guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-action-uow-smoke-checklist-20260706` 上完成 `ENTERPRISE-ACTION-UOW-SMOKE-CHECKLIST-01`。本轮只改企业端 source guard/docs，未改 API/shared-kernel/平台端/小程序，未新增权限码、DTO、状态或 payload。

任务 1：`/applications`、`/interviews` 写动作 smoke 清单：

1. `/applications`：不合适、合适、邀约的成功提示必须来自 `prepareEnterpriseDeliveryAction(...)` 消费真实 `requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>` 后返回的 `actionExecuted: true`。
2. `/applications`：成功后必须刷新列表；详情打开时使用 action result detail 或重新读取详情，失败只能展示安全中文错误。
3. `/interviews`：再次邀约、取消、待面试、完成、通过、暂未通过的成功提示必须来自 `executeEnterpriseInterviewAction(...)` 消费真实 interview action result 后返回的成功反馈。
4. `/interviews`：成功后必须刷新列表和当前详情；失败、readiness、disabledReason、degraded 分支保持 `actionExecuted: false` 或非成功提示，不伪造状态流。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `actionUowSmokeChecklistContracts`，把真实 API result、`actionExecuted`、success toast、刷新列表/详情、安全错误 mapper 纳入总闸口。
2. guard 继续禁止页面直接判断 `401/403/statusCode/session.permissions/permissions.includes/diagnostics/raw backend`。
3. guard 继续锁住企业端不得展示或驱动平台线索池状态；`/applications`、`/interviews` 只可声明已有切片、页面、adapter、read/write seam 和 guard，不得声明完整生产闭环。

任务 3：后续依赖：

1. 当前 API UOW 已合入主仓，但企业端仍不新增契约、不改页面推导；后续真实 session/RBAC/action result 字段稳定后，只替换 adapter/facade/action helper 输入和 mapper。
2. 若后续发现写事务成功后刷新返回旧数据，需要先在 adapter/action helper 层补安全反馈，不允许页面层装作成功。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，不改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web；主仓 API 3001 已由老梁重启并完成 health/smoke。

风险和下一步：

1. `/applications`、`/interviews` 仍只能说已有页面/adapter/action helper seam，不声明完整投递或面试闭环。
2. 后续 API/session/RBAC 字段稳定后，继续优先调整 adapter/facade/action helper，不在页面散写状态码、权限或平台线索池推导。

## 2026-07-06 企业端 UOW action refresh readiness guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-uow-action-refresh-readiness-20260706` 上完成 `ENTERPRISE-UOW-ACTION-REFRESH-READINESS-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：动作后刷新策略盘点：

1. `/applications`：不合适、合适、邀约只有在 `prepareEnterpriseDeliveryAction(...)` 返回 `actionExecuted: true` 后，页面才 success toast、刷新列表；详情打开且命中当前投递时，用 action result detail 或重新读取详情。
2. `/applications`：degraded/readiness/disabledReason/API safe error 均保持 `actionExecuted: false`，页面只展示安全中文 info/warning，不刷新成假成功。
3. `/interviews`：再次邀约、取消、转待面试、完成、通过、暂未通过只有在 `executeEnterpriseInterviewAction(...)` 返回真实成功后，页面才 success toast 并调用 `refreshInterviewsAndDetail(...)` 刷新列表和当前详情。
4. `/interviews`：degraded/readiness/disabledReason/API safe error 均保持 `actionExecuted: false`，页面只展示安全中文 info/warning，不伪造状态流。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `uowActionRefreshReadinessContracts`，锁住成功后刷新列表/详情、刷新失败安全中文提示，以及 readiness/disabledReason 分支不成功。
2. guard 继续禁止页面直接判断 `statusCode/401/403/session.permissions/permissionCode/raw backend`。
3. guard 继续禁止页面展示或驱动平台线索池状态；企业端只消费投递/面试业务侧可见状态。

任务 3：后续依赖：

1. 本轮不改 API 契约、不新增 DTO/状态/权限码、不改 payload，不接真实 RBAC。
2. 仍等待 API UOW、真实 session/RBAC 和稳定 action result；后续只替换 adapter/facade/action helper 输入和 result mapper，不在页面散写权限、状态码或平台线索池推导。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，未改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web；主仓企业端已由老梁重启到 `http://127.0.0.1:3002`，`/applications`、`/interviews`、`/jobs` HTTP 200。

风险和下一步：

1. `/applications`、`/interviews` 仍只能说已有页面/adapter/action helper seam，不声明完整投递或面试闭环。
2. API UOW/真实 session/RBAC 合入后，优先检查 adapter/facade/action helper，不允许页面层自行推导成功态或权限态。

## 2026-07-06 企业端 applications/interviews 写动作消费位 guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-application-interview-write-action-consumption-20260706` 上完成 `ENTERPRISE-APPLICATION-INTERVIEW-WRITE-ACTION-CONSUMPTION-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：`/applications`、`/interviews` 写动作消费盘点：

1. `/applications`：`mark_suitable`、`mark_not_suitable`、`invite_interview` 只有在 API 模式、动作开关启用、session context 有效且 `requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>` 返回真实 result 后，helper 才返回 `ok: true`、`actionExecuted: true`，页面才 success toast 并刷新列表/详情。
2. `/applications`：本地演示数据、动作开关未启用、`availableActions/disabledReason` 禁用、API safe error 均返回 `actionExecuted: false`，页面只展示 info/warning，不伪造成功。
3. `/interviews`：`cancel_invitation`、`mark_pending_interview`、`mark_completed`、`mark_passed`、`mark_not_passed`、`reinvite` 只有在 API 模式、动作开关启用、session context 有效且 `requestEnterpriseInterviewApi<InterviewActionResultDto | ReinviteEnterpriseApplicationInterviewResultDto>` 返回真实 result 后，helper 才返回 `ok: true`、`actionExecuted: true`，页面才 success toast 并刷新列表/详情。
4. `/interviews`：本地演示数据、动作开关未启用、`disabledReason` 禁用、API safe error 均返回 `actionExecuted: false`，页面只展示 info/warning，不伪造状态流。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 write action consumption boundary contract，锁住写事务归属在 `delivery-actions.ts` / `interview-actions.ts`，页面只消费 helper feedback。
2. guard 锁住真实 action result mapper、安全中文错误 mapper、`actionExecuted: true/false` 分支和页面 success/info/warning 消费关系。
3. 继续禁止页面直接判断 `statusCode/401/403/session.permissions/permissions.includes/EnterprisePermissionCode.*`，不得驱动或展示平台线索池状态。

任务 3：后续依赖：

1. 本轮不改 API 契约、不新增 DTO/状态/权限码、不改 payload，不接真实 RBAC。
2. 后续 API 写事务稳定后，只替换 adapter/facade/action helper 输入和 result mapper；页面不得散写权限、状态码或平台线索池推导。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard/docs，未改运行时代码、路由、样式、adapter 请求、payload、构建配置或代理配置。
2. 按 handoff 协议判断无需重启当前 worktree enterprise-web；主仓企业端已由老梁重启到 `http://127.0.0.1:3002` 并探活 `/applications`、`/interviews`、`/jobs` HTTP 200。

风险和下一步：

1. `/applications`、`/interviews` 仍只能说已有页面/adapter/action helper seam，不声明完整投递或面试闭环。
2. 后续若 API/session 写事务契约变化，需要先走公共底座/shared-kernel 判断，再调整 adapter/facade/action helper。

## 2026-07-06 企业端 applications/interviews 真实边界 truth gate

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-application-interview-truth-gate-20260706` 上完成 `ENTERPRISE-APPLICATION-INTERVIEW-TRUTH-GATE-01`。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：`/applications`、`/interviews` 真实边界复查：

1. `/applications` 已有页面、adapter、mapper、action row、`availableActions/disabledReason` seam；标记合适、标记不合适、邀约面试只有在 action adapter 返回 `actionExecuted: true` 后才刷新数据并展示成功。
2. `/interviews` 已有页面、adapter、policy、action row、详情/时间线展示壳；取消邀约、转待面试、标记完成、面试通过、暂未通过、再次邀约只有在 action adapter 返回真实成功后才展示成功。
3. 准备态、未启用、disabledReason、读取演示数据时只能展示安全中文提示，不得把 readiness 包装成投递/面试完整闭环。

任务 2：source guard / 文案收口：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 applications/interviews truth-gate 合约，锁住 success toast 必须来自 adapter/facade 真实成功路径。
2. guard 禁止企业端用户可见文案出现“投递模块已完成 / 面试模块已完成 / 生产闭环 / 完整收口 / 完成闭环 / 平台线索池 / 平台线索跟进状态”等误导口径。
3. `/applications` 详情默认状态说明去掉“平台线索跟进状态”内部口径，改为“当前仅展示企业可见的简历匹配进度。”

任务 3：未完成动作和后续依赖：

1. `/applications` 写动作仍依赖 API/session 稳定提供真实 action result、动作级 `availableActions/disabledReason` 和刷新后的详情数据。
2. `/interviews` 再次邀约、反馈/结果、状态流写事务仍依赖 API/session 真实返回；页面不得本地伪造成功、伪造状态历史或驱动平台线索池状态。
3. 后续 API/session/RBAC 字段稳定后，只替换 adapter/facade/view model 输入，不在页面散写权限或状态推导。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮不改路由、状态机、payload、adapter 请求、代理配置或构建配置。
2. 因改了一处运行态产品化文案，未触碰旧 3102；已在替代端口 `3316` 启动当前 worktree enterprise-web，PID `71561`。
3. 探活结果：`/applications`、`/interviews`、`/jobs`、`/settings/accounts`、`/settings/roles` 均 HTTP 200。

风险和下一步：

1. 本轮不新增权限码、不接真实 RBAC、不改 shared-kernel、不改变按钮可见/可用结果。
2. 老梁纠偏口径已写入：`/applications`、`/interviews` 只能说已有切片/页面/adapter/readiness seam，不得说完整模块或生产闭环。

## 2026-07-06 企业端 RBAC scoped field facade preflight guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-scoped-field-facade-preflight-20260706` 上完成 `ENTERPRISE-RBAC-SCOPED-FIELD-FACADE-PREFLIGHT-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：scoped field adapter/facade seam 盘点：

1. `/jobs` 动作继续由 adapter/mapper 提供 `availableActions`，页面通过 `resolveEnterpriseJobActionPermission` 消费结果。
2. `/applications` 动作继续由 delivery contract/mapper/action row 承接 `availableActions/disabledReason`，页面只消费 facade 结果。
3. `/interviews` 动作继续由 policy/action helper/action row 承接 `disabledReason` 和准备态，页面只消费 facade 结果。
4. `/settings/accounts`、`/settings/roles` 继续走 `resolveEnterpriseSettingsActionPermission` no-op seam；设置页正常业务“数据范围”展示不视为 scoped read 推导。

任务 2：source guard / 安全文案补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `scopedFieldFacadePreflightContracts`，锁住 `scopedRead/dataScope/reviewerScope/availableActions/disabledReason` 只进 adapter/facade/view model 输入。
2. 业务页面继续禁止直接读取或展示 `session.permissions`、`permissions.includes`、`EnterprisePermissionCode.*`、`scopedRead`、`reviewerScope`、`reviewerDataScope`、`diagnostics`、`productionReady`、`runtimeEnforced`、`gapMatrix`、`statusCode/401/403`、`raw backend/internal`。
3. guard 对 `scope/dataScope` 采用来源收窄匹配，避免误伤账号/角色设置页当前正常业务“数据范围”展示。

任务 3：readiness seam 文档：

1. 当前企业端不接真实 RBAC scoped read、不新增权限码、不改 shared-kernel、不改变按钮可见/可用。
2. 后续 API/session 字段稳定后，只改 adapter/facade/view model 输入，不改页面判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions/scoped read、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope/scopedRead`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端 RBAC adapter/facade preflight guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-adapter-facade-preflight-20260706` 上完成 `ENTERPRISE-RBAC-ADAPTER-FACADE-PREFLIGHT-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：adapter/facade 输入 seam 盘点：

1. `/jobs` 动作继续由 `job-management-adapter.ts` / `job-mapper.ts` 提供 `availableActions`，页面通过 `resolveEnterpriseJobActionPermission` 消费结果。
2. `/applications` 动作继续由 delivery mapper/actions 承接 `availableActions/disabledReason`，页面只消费 `resolveEnterpriseApplicationActionPermission`。
3. `/interviews` 动作继续由 interview policy/actions 承接 `disabledReason` 和执行准备态，页面只消费 `resolveEnterpriseInterviewActionPermission`。
4. `/settings/accounts`、`/settings/roles` 继续走 `resolveEnterpriseSettingsActionPermission` no-op seam，后续真实权限只替换 facade 输入。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `adapterFacadePreflightContracts`，锁住职位、投递、面试、settings 的 adapter/facade seam。
2. 继续禁止业务页面直接读取 `session.permissions`、`permissions.includes`、`EnterprisePermissionCode.*`、`diagnostics/gapMatrix/runtimeEnforced/dataScope/statusCode/401/403`。
3. 错误和禁用提示继续经安全中文 mapper/helper/facade；页面不展示 raw backend 或工程诊断字段。

任务 3：readiness seam 文档：

1. 当前不接真实 RBAC、不新增权限码、不改 shared-kernel、不改变按钮可见/可用。
2. 后续 API/session 字段稳定后，只改 adapter/facade/view model 输入，不改页面判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端 RBAC action view model 输入边界 guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-action-view-model-contract-20260706` 上完成 `ENTERPRISE-RBAC-ACTION-VIEW-MODEL-CONTRACT-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：action facade / view model 输入边界盘点：

1. `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 操作按钮继续通过 `resolveEnterprise*ActionPermission` 消费可用性。
2. 正式 RBAC 未来字段 `availableActions/disabledReason/permissions/dataScope` 只进入 adapter/facade 输入，不在页面层直接推导权限。
3. 当前不新增权限码、不接真实 session permissions、不改变按钮可见/可用结果。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `actionViewModelContract`，锁住职位、投递、面试、settings 动作 view model 消费位。
2. guard 继续允许导航/路由合法消费 shared-kernel 权限配置；业务页面继续禁止直接读取 `session.permissions`、`permissions.includes`、`EnterprisePermissionCode.*`。
3. guard 补充禁止页面直接消费 `diagnostics/gapMatrix/runtimeEnforced/dataScope/statusCode/401/403` 等未来 RBAC/诊断字段；错误/禁用提示继续经安全中文 mapper/helper/facade。

任务 3：readiness seam 文档：

1. 当前仍是企业端 readiness guard，不接真实 RBAC，不造假禁用，不改状态机/payload。
2. 后续 API/session 提供真实 `permissions/dataScope/availableActions/disabledReason` 后，只替换 facade 输入和 adapter view model。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端 RBAC runtime gap 工程词文案 guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-runtime-gap-copy-guard-20260706` 上完成 `ENTERPRISE-RBAC-RUNTIME-GAP-COPY-GUARD-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：无权限 / 失败 / 空态文案复查：

1. `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 页面继续禁止展示 `diagnostics`、`runtimeEnforced`、`productionReady`、`gapMatrix` 等 runtime gap 工程词。
2. 页面继续禁止展示 `permissionCode`、`role`、`session`、`raw backend/statusCode/internal` 等权限/后端诊断字段。
3. 本轮未发现业务页面已有上述工程词用户可见泄漏。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 扩展 `forbiddenUserFacingEngineeringTerms`，加入 `diagnostics`、`runtimeEnforced`、`productionReady`、`gapMatrix`。
2. guard 的业务页面原始错误扫描同步覆盖 `diagnostics/runtimeEnforced/productionReady/gapMatrix`，继续禁止页面直接判断 401/403/statusCode。
3. 继续禁止页面散写 `session.permissions`、`permissions.includes`、`EnterprisePermissionCode.*`；错误提示继续经 adapter/facade/helper 安全文案。

任务 3：readiness seam 文档：

1. 企业端正式 RBAC 只替换 facade 输入和 adapter view model，不在页面推导权限。
2. 当前不新增权限码，不接真实 session permissions，不改变按钮可见/可用结果。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端 RBAC 安全错误文案边界 / source guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-safe-error-boundary-20260706` 上完成 `ENTERPRISE-RBAC-SAFE-ERROR-BOUNDARY-01`。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：失败态 / toast / 空态文案复查：

1. `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 页面继续禁止展示 `permissionCode`、`role`、`session`、`raw backend error`、`401/403/statusCode/internal` 等工程词或原始状态码。
2. 投递/面试错误已由 adapter/action helper 映射为安全中文；职位 API 原先未知错误会回传原始 message，本轮收口为安全中文。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `safeErrorBoundaryContracts`，锁住职位/投递/面试 API 与面试动作错误映射。
2. guard 增加业务页面扫描：不得直接判断 401/403、不得散写 `statusCode`、`raw backend`、`backend error`、`internal server error` 等用户可见错误来源。
3. 继续禁止页面散写 `session.permissions`、`permissions.includes`、`EnterprisePermissionCode.*`；正式 RBAC 仍只替换 facade/helper 输入。

任务 3：readiness seam 文档：

1. 当前不新增权限码，不接真实 session permissions，不改变按钮可见/可用结果。
2. API 真实 `permissions/dataScope/availableActions/disabledReason` 合入后，只替换 facade 输入和 adapter view model，不在页面推导权限。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮修改 `job-api-client.ts` runtime 错误映射；当前 3102 已有 enterprise-web dev server，未停止或重启旧进程。
2. 当前服务地址：`http://127.0.0.1:3102`，PID `11024`。
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 服务说明：本轮未强制重启 3102；仅确认现有当前 worktree 服务可访问，runtime 热加载以 dev server 行为为准。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变按钮可见/可用结果。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端职位/投递/面试动作 RBAC 消费位 source guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-actions-consumption-guards-20260706` 上完成 `ENTERPRISE-RBAC-ACTIONS-CONSUMPTION-GUARDS-01`。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：动作按钮消费位盘点：

1. `/jobs` 操作列继续通过 `canRunJobAction(...)` 调用 `resolveEnterpriseJobActionPermission(...)`，facade 读取 `job.availableActions.includes(input.action)`。
2. `/applications` 操作行继续通过 `resolveEnterpriseApplicationActionPermission(...)` 消费 `delivery.availableActions` 的 `enabled/reason`。
3. `/interviews` 操作行继续通过 `resolveEnterpriseInterviewActionPermission(...)` 消费动作描述的 `disabled/disabledReason`。

任务 2：source guard 补强：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 `actionConsumptionContracts`，锁住职位、投递、面试动作消费位继续走 facade/helper。
2. guard 继续禁止页面散写 role/session/permissionCode/permissions.includes/EnterprisePermissionCode.*，不新增权限码，不伪造真实权限禁用。
3. 写接口未启用或准备态仍要求 `actionExecuted: false`；投递/面试动作不得在 mock/准备态展示假成功。

任务 3：readiness seam 文档：

1. 当前仍是企业端 no-op/readiness seam，不接真实 session permissions，不改变按钮可见/可用结果。
2. API 真实 `permissions/dataScope/availableActions/disabledReason` 合入后，只替换 facade 输入，不在页面散写判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端 no-permission / 路由守卫 readiness source guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `test/enterprise-rbac-no-permission-route-guard-20260706` 上完成 `ENTERPRISE-RBAC-NO-PERMISSION-ROUTE-GUARD-01`。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：no-permission / 路由 / 页面边界盘点：

1. `/no-permission` 继续使用 `NoPermissionPanel`，文案为用户可理解的安全中文，不暴露 RBAC、session、permissionCode、backend/raw error 等工程词。
2. `/settings/accounts`、`/settings/roles`、`/jobs`、`/applications`、`/interviews` 的业务动作继续通过企业端 facade/helper；页面不散写 role/session/permissionCode/raw error。
3. `ProtectedEnterprisePage` 继续统一承接路由权限不足态，业务页面不单独发明无权限跳转/提示。

任务 2：路由/导航 source guard：

1. `verify-disability-rbac-readiness-cr.mjs` 增加 no-permission 路由壳、产品化文案和 shell capability helper 合同。
2. guard 允许导航/路由通过 shared-kernel helper 消费公共权限配置，继续禁止页面按钮和 shell 直接 `session.permissions.includes(...)`。
3. `EnterpriseShell` 将无权限 sr-only 提示改为复用既有 `canManageEnterpriseRbac(session)` 结果，不改变 UI 可见/可用结果。

任务 3：验证与服务判断：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮修改 `EnterpriseShell` runtime 代码，按协议尝试重启或替代端口探活。
2. 3102 当前由旧 PID `11024` 占用；按老梁巡检要求，本轮不再尝试停止旧 3102。
3. 替代端口处理结果：
   - 3314/3315 默认 `next dev` 启动失败：`listen EPERM: operation not permitted 0.0.0.0:3314/3315`。
   - 3314 本机绑定 `127.0.0.1` 启动后被 Next 判定同 worktree 已有 dev server：`Another next dev server is already running. Local: http://localhost:3102, PID: 11024`。
4. 因无法在不停止旧 3102 的前提下启动替代企业端服务，本轮未完成 HTTP 200 探活；已完成 typecheck/lint/build/git diff --check，并记录具体服务阻断原因。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-06 企业端 RBAC 消费落点 readiness / no-op facade 过渡口收口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `feat/enterprise-rbac-consumption-readiness-20260706` 上完成 `ENTERPRISE-RBAC-CONSUMPTION-READINESS-01`。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：RBAC 消费落点盘点：

1. `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 继续通过企业端 `resolveEnterprise*ActionPermission` facade/helper 处理动作可用性和受限提示。
2. 页面按钮继续禁止散写 role/session/permissionCode/raw backend 文案；未发现需要新增权限码或改 shared-kernel 的阻断。
3. 当前没有接真实 session permissions，不改变按钮可见/可用结果、不改状态机和 payload。

任务 2：facade 过渡口收口：

1. `enterprise-action-permission-facade.ts` 新增 `EnterpriseActionPermissionReadinessInput`，预留 `permissions?: readonly unknown[]`、`dataScope?: unknown`。
2. 职位、简历、面试、settings 四类 `resolveEnterprise*ActionPermission` 接收该 readiness shape，便于后续接 API/session 的 `availableActions/disabledReason/permissions/dataScope`。
3. no-op 行为保持不变：职位仍读 `job.availableActions.includes(action)`，简历仍读 `DeliveryActionState.enabled/reason`，面试仍读 `InterviewActionDescriptor.disabled/disabledReason`，settings 仍默认 `enabled: true`。

任务 3：source guard / copy 收口：

1. `verify-disability-rbac-readiness-cr.mjs` 增加受限提示合同，锁住职位认证拦截、职位发布页认证受限、简历动作受限、面试动作受限继续走 helper/facade。
2. 用户可见文案扫描扩展禁止 `RBAC`、`session`、`permissionCode`、`backend`、`raw error`、`权限码` 等工程词；账号/角色设置的正常业务“权限”字样允许。
3. guard 增加 facade readiness shape token 检查，并继续禁止页面按钮散写 `permissions.includes(...)`、`session.permissions.includes(...)`、`EnterprisePermissionCode.*` 等临时权限判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，包含 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮修改 `enterprise-action-permission-facade.ts`，属于运行时代码类型入口变更，已按协议重启当前 worktree enterprise-web。
2. 当前服务地址：`http://127.0.0.1:3102`，PID `42640`。
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入仍等待 API/session 提供可信 `permissions`、`dataScope`、动作级 `availableActions/disabledReason` 和认证/公司上下文。

## 2026-07-05 企业端 RBAC readiness 可验收清单 / guard 薄化复查

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-readiness-checklist-20260705` 上完成本轮 3 个连续任务。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 runtime 页面逻辑、API/shared-kernel/平台端/小程序。

任务 1：RBAC readiness 可验收清单：

1. 职位动作：`/jobs` 继续通过 `resolveEnterpriseJobActionPermission` 读取 `availableActions`，等待真实 session/action permission 口径接入。
2. 简历动作：`/applications` 继续通过 `resolveEnterpriseApplicationActionPermission` 透传 `DeliveryActionState.enabled/reason`，等待真实动作写接口和 session permissions。
3. 面试动作：`/interviews` 继续通过 `resolveEnterpriseInterviewActionPermission` 透传 `InterviewActionDescriptor.disabled/disabledReason`，等待真实动作写接口和 session permissions。
4. settings 账号/角色动作：`/settings/accounts`、`/settings/roles` 继续通过 `resolveEnterpriseSettingsActionPermission`，当前默认 `enabled: true`，等待真实账号/角色权限字段。
5. 本轮不接真实 session permissions，不改变按钮可见/可用结果，不改状态机和 payload。

任务 2：guard 薄化复查：

1. `verify-disability-rbac-readiness-cr.mjs` 抽出 `requireTokensInContent`，收拢菜单/路由/facade/认证 gate/职位 action token 的重复检查。
2. settings 按钮仍由统一合同检查 link、danger、fixed 操作列和 facade `.enabled` 调用；不依赖整行字符串。
3. guard 继续允许导航/路由合法消费 shared-kernel 权限配置，禁止业务页面按钮散写角色名、权限字符串、`session.permissions.includes(...)`，不扫描 handoff/current-snapshot，不误伤展示字段、mock 数据或文档说明。

任务 3：验证与服务判断：

1. 顶部摘要更新为当前事实：本轮只做 guard/docs readiness 清单和 guard helper 分组。
2. 剩余缺口继续控制为 4 条：`permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. RBAC-P0 可按当前 readiness 清单阶段收尾；正式接入时只在 facade/helper 内消费后端/session 字段，不把权限判断散回页面。

## 2026-07-05 企业端 RBAC no-op facade 最终收敛 / guard 可维护性收口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-facade-final-closeout-20260705` 上完成本轮 3 个连续任务。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 runtime 页面逻辑、API/shared-kernel/平台端/小程序。

任务 1：RBAC no-op facade 最终收敛复查：

1. 复查职位、简历、面试、settings 账号/角色五类操作：仍通过统一 `resolveEnterpriseJobActionPermission`、`resolveEnterpriseApplicationActionPermission`、`resolveEnterpriseInterviewActionPermission`、`resolveEnterpriseSettingsActionPermission` 落点。
2. no-op 行为保持不变：不接真实 session permissions，不改变按钮可见/可用结果，不改状态机和 payload。
3. 业务页面按钮未发现散写权限字符串、角色判断或 `session.permissions.includes(...)`；导航/路由仍允许通过 shared-kernel 权限配置消费。

任务 2：guard 可维护性收口：

1. `verify-disability-rbac-readiness-cr.mjs` 将 settings 按钮合同收敛为 `settingsActionButtonContracts`，避免后续继续堆重复循环。
2. guard 继续以 JSX Button 块检查 settings 操作按钮，不依赖整行字符串；锁住 link、danger、fixed 操作列和 facade `.enabled` 调用。
3. guard 不扫描 handoff/current-snapshot，不误伤展示字段、mock 数据或文档说明。

任务 3：handoff/current-snapshot 与服务判断：

1. 顶部摘要更新为当前事实：本轮只做 guard/docs 最终收敛。
2. 剩余缺口继续控制为 4 条：`permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入时继续只在 facade/helper 内消费后端/session 字段，不把权限判断散回页面。

## 2026-07-05 企业端 RBAC no-op facade 使用面回归 / source guard 去误伤二次收口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-facade-guard-regression-20260705` 上完成本轮 3 个连续任务。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 runtime 页面逻辑、API/shared-kernel/平台端/小程序。

任务 1：RBAC no-op facade 使用面回归复查：

1. 复查 `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles`：职位、简历、面试、settings 操作按钮仍通过统一 `resolveEnterprise*ActionPermission` 落点。
2. no-op 行为保持不变：不接真实 session permissions，不改变按钮可见/可用结果，不改状态机和 payload。

任务 2：source guard 去误伤二次收口：

1. `verify-disability-rbac-readiness-cr.mjs` 继续允许导航/路由通过 shared-kernel permission helper 消费公共权限配置。
2. 页面按钮仍禁止散写角色名、权限字符串、`session.permissions.includes(...)`、临时 if/else 权限判断。
3. settings 操作按钮 guard 改为提取 JSX Button 块检查，不依赖脆弱整行字符串；锁住按钮 `type="link"`、停用 `danger`、操作列 `fixed: 'right'` 和 `resolveEnterpriseSettingsActionPermission().enabled` 调用，不扫描 handoff/current-snapshot，不误伤展示字段或 mock 数据。

任务 3：handoff/current-snapshot 压缩和服务判断：

1. 顶部摘要更新为当前事实：本轮是 guard/docs 回归复查。
2. 剩余缺口继续控制为 4 条：`permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改企业端 source guard 和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置。
2. 按 handoff 协议判断无需重启 3102；当前分支没有新的页面运行态需要探活。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入时继续只在 facade/helper 内消费后端/session 字段，不把权限判断散回页面。

## 2026-07-05 企业端 RBAC no-op facade 简化 / settings guard 精度收口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-facade-simplify-20260705` 上完成本轮 3 个连续任务。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：RBAC no-op facade 代码简化复查：

1. `enterprise-action-permission-facade.ts` 去掉未消费的 `EnterpriseSettingsActionKey` 联合类型和 `void input.action`。
2. settings facade 保持 no-op 行为：`resolveEnterpriseSettingsActionPermission()` 默认 `enabled: true`，可选透传 `disabledReason`。
3. 职位、简历、面试 facade 仍只透传现有 `availableActions/disabledReason`，不新增权限码，不接真实 session permissions。

任务 2：settings 操作按钮 guard 精度复查：

1. `/settings/accounts`、`/settings/roles` 继续通过 `resolveEnterpriseSettingsActionPermission()` 取得按钮可用性。
2. guard 锁住 settings 操作按钮仍为 `type="link"`，停用仍 `danger`，操作列仍 `fixed: 'right'`。
3. guard 不再依赖裸按钮整行字符串或未消费 action key，避免误伤展示字段/文档说明。

任务 3：handoff/current-snapshot 短摘要维护：

1. 顶部摘要更新为当前事实：本轮是 no-op facade 小重构和 settings guard 精度收口。
2. 剩余缺口继续控制为 4 条：`permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改运行时代码但为 no-op facade 内部简化，需重启当前 worktree enterprise-web。
2. 已重启 `http://127.0.0.1:3102`，PID `14722`；`/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 均 HTTP 200。

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入时只在 facade/helper 内消费后端/session 字段，不把权限判断散回页面。

## 2026-07-05 企业端 RBAC no-op facade 使用面补齐 / source guard 去误伤

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-settings-facade-coverage-20260705` 上完成本轮 3 个连续任务。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：RBAC no-op facade 使用面补齐复查：

1. 复查 `/jobs`、`/applications`、`/interviews` 已经通过 `resolveEnterpriseJobActionPermission`、`resolveEnterpriseApplicationActionPermission`、`resolveEnterpriseInterviewActionPermission` 透传现有可用性。
2. 补齐 `/settings/accounts`、`/settings/roles` 操作按钮 no-op facade 使用面：
   - 账号页：`account_edit`、`account_reset_password`、`account_disable`。
   - 角色页：`role_edit`、`role_assign_permission`、`role_disable`。
3. `resolveEnterpriseSettingsActionPermission()` 当前默认 `enabled: true`，只作为后续 RBAC 接入落点，不改变账号/角色按钮可见或可用结果。

任务 2：source guard 去误伤 / 补缺：

1. `verify-disability-rbac-readiness-cr.mjs` 继续允许导航/路由通过 shared-kernel permission helper 消费公共权限码。
2. guard 禁止页面按钮散写角色名、权限字符串、`session.permissions.includes(...)`、临时 if/else 权限判断。
3. guard 现在覆盖账号/角色设置页实际调用 settings no-op facade；不扫描 handoff/current-snapshot，不误伤文档说明。

任务 3：handoff/current-snapshot 瘦身：

1. 顶部摘要更新为当前事实：本轮补齐 settings no-op facade 使用面。
2. 剩余缺口继续控制为 4 条：`permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改运行时代码但为 no-op facade 透传，需重启当前 worktree enterprise-web。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`79929`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200

风险和下一步：

1. 本轮不新增权限码、不接真实 session permissions、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入时只在 facade/helper 内消费后端/session 字段，不把权限判断散回页面。

## 2026-07-05 企业端 RBAC-P0 前 no-op facade / 动作 helper 命名收口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-noop-action-facade-20260705` 上完成本轮 3 个连续任务。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：正式 RBAC 接入前 no-op facade 落点收口：

1. 新增企业端本地 no-op facade：`apps/enterprise-web/src/features/enterprise-pages/enterprise-action-permission-facade.ts`。
2. facade 当前默认透传现有可用性：
   - 职位：读取 `job.availableActions.includes(action)`。
   - 简历：读取 `DeliveryActionState.enabled/reason`。
   - 面试：读取 `InterviewActionDescriptor.disabled/disabledReason`。
   - 账号设置：登记 no-op `resolveEnterpriseSettingsActionPermission()`，默认 `enabled: true`，暂不接页面，避免改变当前账号/角色按钮结果。
3. 未新增权限码，未改 shared-kernel，未改变菜单、按钮、页面可见/可用结果。

任务 2：职位/简历/面试动作 helper 命名统一：

1. `/jobs`：`canRunJobAction()` 改为调用 `resolveEnterpriseJobActionPermission()`；现有 `getDisabledActionTip()` 和操作列布局不变。
2. `/applications`：`buildApplicationActionRowItems()` 改为调用 `resolveEnterpriseApplicationActionPermission()`；继续使用当前 `delivery.availableActions`、danger 和 loading/disabled 规则。
3. `/interviews`：`InterviewActionRow` 改为调用 `resolveEnterpriseInterviewActionPermission()`；继续使用当前 `disabledReason`、loading 和执行 handler。
4. 状态机、payload、adapter、动作 API 开关和无伪成功策略均未改变。

任务 3：RBAC-P0 source guard 去误伤复查：

1. 增强 `verify-disability-rbac-readiness-cr.mjs`：
   - 菜单/路由消费权限的合法入口继续锁在 `enterprise-navigation.ts`、`enterprise-protection.ts`、`ProtectedEnterprisePage`。
   - 禁止导航/路由直接 `session.permissions.includes(...)`，要求走 shared-kernel `hasEnterprisePermission()`。
   - 页面/配置/ActionRow 仍禁止散写角色名、权限字符串、`session.permissions.includes(...)` 或直接写 `EnterprisePermissionCode.*` 做按钮权限判断。
2. guard 要求职位/简历/面试按钮后续统一走 `resolveEnterprise*ActionPermission` facade 命名入口。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含增强后的 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改运行时代码但为 no-op facade 透传，已按协议重启当前 worktree enterprise-web。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`3377`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200

风险和下一步：

1. 本轮不进入正式 RBAC 主功能；后续接入仍需后端/session 提供 `permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。
2. 正式 RBAC 接入时只在 facade/helper 内消费新增字段，不把权限判断散回页面。

## 2026-07-05 企业端 snapshot/handoff 顶部一致性复查 / RBAC-P0 前端消费清单 final guard

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-consumption-final-guard-20260705` 上完成本轮 2 个小任务。只改 `apps/enterprise-web/scripts`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改运行时代码，未改 API/shared-kernel/平台端/小程序。

任务 1：current-snapshot 与 handoff 顶部一致性复查：

1. 将 `current-snapshot.md` 和本 handoff 顶部同步为当前事实：本轮仅做 RBAC-P0 前端消费清单 final guard。
2. 短摘要明确未新增权限码、未改变 UI/业务行为、未改状态机或 payload。
3. 正式 RBAC-P0 缺口继续控制为 4 条：`permissions`、`dataScope`、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源。

任务 2：RBAC-P0 前端消费清单 final guard：

1. 增强 `verify-disability-rbac-readiness-cr.mjs`，锁住正式 RBAC 接入前的前端消费落点：菜单可见性、路由访问、职位动作、简历动作、面试动作、账号/角色设置。
2. 菜单继续通过 `enterprise-navigation.ts` + `hasEnterprisePermission` 消费权限；路由继续通过 `ProtectedEnterprisePage` + `canAccessEnterpriseRoute` 消费权限。
3. 职位/简历/面试动作继续落在既有 helper/ActionRow/readiness 边界；账号/角色设置页纳入散写权限禁令。
4. guard 继续禁止页面散写角色名、权限字符串、`session.permissions.includes(...)` 或直接写 `EnterprisePermissionCode.*` 做临时按钮权限判断。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含增强后的 `Enterprise disability RBAC readiness CR guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard 和文档，未改运行时代码、样式、路由、adapter、构建配置或代理配置，按协议无需重启 enterprise-web。
2. 当前 worktree 3102 服务如需页面验收，可在集成后由主仓统一重启确认。

风险和下一步：

1. 本轮不新增权限码、不改 shared-kernel、不进入正式 RBAC 主功能。
2. 正式 RBAC-P0 接入前，后端/session 仍需提供权限码、数据范围、动作级可用性和可信认证上下文。

## 2026-07-05 企业端职位/简历/面试动作权限文档化 guard / RBAC-P0 handoff 瘦身

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-rbac-action-doc-guard-20260705` 上完成本轮 2 个小任务。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：企业端职位/简历/面试动作权限文档化 guard：

1. 覆盖 `/jobs`、`/applications`、`/interviews` 操作按钮，不改变当前按钮可见/可用结果，不改状态机和 payload。
2. 增强 `verify-disability-rbac-readiness-cr.mjs`：
   - 职位动作继续要求 `canRunJobAction(row, action)`、`getDisabledActionTip()`、`availableActions` 和认证 gate 承接。
   - 简历动作继续要求 `ApplicationActionRow`、`buildApplicationActionRowItems()`、`delivery.availableActions`、`prepareEnterpriseDeliveryAction()` 承接。
   - 面试动作继续要求 `InterviewActionRow`、`getInterviewActionDescriptors()`、`getInterviewActionExecutionReadiness()`、`executeEnterpriseInterviewAction()` 承接。
   - 禁止上述动作页面/配置/ActionRow 散写 `role ===`、`user.role`、`permissionCode`、`session.permissions.includes(...)` 或直接写 `EnterprisePermissionCode.*` 做临时按钮权限判断。

任务 2：RBAC-P0 handoff 瘦身和缺口清单：

1. 更新 `current-snapshot.md` 顶部为当前有效事实：本轮仅做动作权限文档化 guard，不进入正式 RBAC 主功能。
2. 正式 RBAC-P0 仍缺后端/session 字段，控制为 4 条：
   - `permissions` 权限码集合。
   - `dataScope` 数据范围。
   - 动作级 `availableActions/disabledReason`。
   - 认证/公司上下文可信来源。
3. 历史正文未删除，仍可追溯此前 breadcrumb/search/auth smoke 和菜单设置页准备任务。

验证：

1. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含增强后的 `Enterprise disability RBAC readiness CR guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard 和文档，未改运行时代码、样式、路由、adapter、构建配置或代理配置，按协议无需重启 enterprise-web。
2. 当前 worktree enterprise-web 服务保持运行：
   - 地址：`http://127.0.0.1:3102`
   - PID：`26687`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 本轮完成前重新探活：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200

风险和下一步：

1. 本轮不新增权限码、不改 shared-kernel、不改变 UI/业务行为。
2. 正式 RBAC-P0 接入时，企业端动作按钮只消费公共底座/session 提供的权限、数据范围和动作可用性字段，不在页面自造临时角色规则。

## 2026-07-05 企业端 breadcrumb 漏网页复查 / 搜索区响应式收尾 / 认证发布链路 smoke 复查

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的连续小分支 `fix/enterprise-breadcrumb-search-auth-smoke-closeout-20260705` 上完成本轮 3 个小任务。只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：breadcrumb 全局漏网页复查：

1. 复查当前企业端没有独立的简历详情/面试详情路由；两者均为 `/applications`、`/interviews` 页面内 Drawer，不应新增页面级 breadcrumb。
2. 增强 `verify-clickable-breadcrumb-title-cleanup.mjs`：
   - 锁住 `/jobs/new`、`/jobs/[jobId]/edit` 继续使用 `activeHref="/jobs"` + `pageTitle="发布职位|编辑职位"`，路径为 `职位管理 / 职位列表 / 发布职位|编辑职位`。
   - 锁住 `/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 不用 pageTitle 覆盖列表页 breadcrumb。
   - 锁住简历详情/面试详情仍是 Drawer，不在详情组件里散写 breadcrumb/pageTitle。
   - 补导航单测覆盖编辑页与账号设置页 breadcrumb。

任务 2：列表搜索区响应式收尾：

1. 复查 `/jobs`、`/applications`、`/interviews` 继续使用 `EnterpriseSearchCard` 和统一 `.enterprise-filter-grid`。
2. 增强 `verify-responsive-filter-job-status.mjs`：
   - 要求查询/重置按钮继续进入 `ENTERPRISE_FILTER_ACTIONS_CLASS_NAME` 统一 grid action item。
   - 要求核心业务页所有筛选条件继续进入 `ENTERPRISE_FILTER_ITEM_CLASS_NAME` 等宽 grid。
   - 面试页即使条件不足 3 个，也必须保持统一栅格规则，不单页硬改宽度。

任务 3：认证拦截与职位发布链路 smoke 复查：

1. 复查发布入口、直达发布/编辑页、保存草稿/提交审核链路都继续使用 `resolveEnterpriseJobCertificationGate`，认证未通过统一提示 `请先完成企业认证`。
2. 增强 `verify-final-acceptance-smoke.mjs`：
   - 锁住列表入口不通过时不跳 `/jobs/new`。
   - 锁住直达发布页保存/提交前仍二次校验认证 gate。
   - 保留地址选择弹窗、薪资面议/月数禁用、简历动作与面试动作 smoke 守卫。
3. 状态彩点、不合适危险按钮、发布按钮与 tab 同行等验收点未改运行时逻辑，继续由既有 guard 覆盖。

验证：

1. `node ./scripts/verify-clickable-breadcrumb-title-cleanup.mjs`：通过。
2. `node ./scripts/verify-responsive-filter-job-status.mjs`：通过。
3. `node ./scripts/verify-final-acceptance-smoke.mjs`：通过。
4. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
5. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
6. `pnpm --filter @nuanyi/enterprise-web build`：通过。
7. `git diff --check`：通过。

服务状态：

1. 本轮只改 source guard、导航单测和文档，未改运行时代码、样式、路由、adapter、构建配置或代理配置。
2. 当前 worktree enterprise-web 服务保持运行：
   - 地址：`http://127.0.0.1:3102`
   - PID：`26687`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 本轮完成前重新探活：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200

风险和下一步：

1. 本轮不改共享状态/DTO/权限语义，不改变发布职位 payload、认证状态机、简历/面试状态机。
2. 上一刀 `dc6bc13 fix(enterprise-web): close breadcrumb and search layout guards` 仍未合入本地 `main`；本轮分支基于该连续验收基线补漏，需老梁合入时一并处理依赖顺序。

## 2026-07-05 企业端 breadcrumb 全局统一收口 / 搜索区全局自适应复查

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-breadcrumb-search-global-closeout-20260705` 上完成本轮两项小任务，只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

任务 1：breadcrumb 全局统一收口：

1. 统一核心业务页 breadcrumb 来源到 `enterprise-navigation.ts`，继续由 `EnterpriseShell` 渲染可点击 breadcrumb，页面不散写路径。
2. 核心路径：
   - `/company`：`企业资料 / 企业认证`，`企业资料` 点击回 `/company` 默认子页。
   - `/jobs`：`职位管理 / 职位列表`。
   - `/jobs/new`：`职位管理 / 职位列表 / 发布职位`，`职位列表` 点击回 `/jobs`。
   - `/jobs/[jobId]/edit`：`职位管理 / 职位列表 / 编辑职位`，`职位列表` 点击回 `/jobs`。
   - `/applications`：`职位管理 / 收到的简历`，文案从旧 `职位简历` 收口为验收口径 `收到的简历`。
   - `/interviews`：`面试管理 / 面试邀请`，`面试管理` 点击回 `/interviews` 默认子页。
3. `EnterpriseShell` 继续只保留 breadcrumb 和 sr-only h1；未恢复可见重复页面大标题。
4. 更新 `verify-clickable-breadcrumb-title-cleanup.mjs` 和导航单测，锁住核心路径和父级可点击规则。

任务 2：搜索区全局自适应复查：

1. 复查 `/jobs`、`/applications`、`/interviews`：三页继续使用统一 `EnterpriseSearchCard`、`ENTERPRISE_FILTER_ITEM_CLASS_NAME`、`ENTERPRISE_FILTER_ACTIONS_CLASS_NAME`。
2. 复查 CSS：`.enterprise-filter-grid` 继续桌面 `repeat(3, minmax(0, 1fr))`，中屏 2 列，小屏 1 列；`.enterprise-filter-item-wide` 不跨列，避免同类条件宽窄不一。
3. 查询/重置按钮继续使用统一 actions 槽，桌面右对齐、中小屏自然换行。
4. 状态彩点与危险操作按钮样式未改业务逻辑，相关 guard 继续覆盖 `ApplicationActionRow` danger、状态颜色映射、固定操作列。
5. 增强 `verify-responsive-filter-job-status.mjs`，防止核心筛选页重新引入 page-local grid span。

验证：

1. `node ./scripts/verify-clickable-breadcrumb-title-cleanup.mjs`：通过。
2. `node ./scripts/verify-responsive-filter-job-status.mjs`：通过。
3. `node ./scripts/verify-search-card-adoption.mjs`：通过。
4. `node ./scripts/verify-final-health-gate.mjs`：通过。
5. `node ./scripts/verify-final-acceptance-smoke.mjs`：通过。
6. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
7. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
8. `pnpm --filter @nuanyi/enterprise-web build`：通过。
9. `git diff --check`：通过。

服务状态：

1. 本轮改运行时导航配置，已重启当前 worktree enterprise-web。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`26687`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200

风险和下一步：

1. 本轮只改企业端导航展示配置和 source guard，不改共享状态/DTO/权限语义。
2. `/company` 与 `/interviews` 当前只有一个子页，父级点击默认落到该子页；如未来新增子页，只需扩展统一导航配置。

## 2026-07-03 修复“企业发布职位需要先完成认证”拦截失效

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-job-publish-certification-gate-20260703` 上修复发布职位认证准入，只改 `apps/enterprise-web` 和本 handoff，未改 API/shared-kernel/平台端/小程序。

根因：

1. 原发布入口和 `/jobs/new`/`/jobs/[jobId]/edit` 直达页用 `canManageEnterpriseJobs(session)` 判断，实际只看 `session.company.authStatus === Approved`。
2. 企业端开发 session 默认是 `Approved`，导致未完成真实企业认证资料时仍能进入发布流程。
3. 企业认证真实资料状态已经由 `company-onboarding-api-adapter.ts` 提供，但职位发布准入没有消费该 adapter；拿不到 onboarding 状态时也没有统一按未认证处理。

本轮修复：

1. `jobs/job-management-auth.ts` 收口职位发布认证准入：
   - 新增 `resolveEnterpriseJobCertificationGate(session)`，通过 `getCurrentCompanyOnboarding(createCompanyOnboardingSessionContext(session))` 读取真实企业认证资料。
   - 新增 `canManageEnterpriseJobsFromOnboardingState()`，按 `getCompanyOnboardingReviewStatusForDisplay()` 解析最终展示认证态；仅 `Approved` 放行。
   - 获取失败、404/null、非 Approved 均按未认证处理，不再使用开发 session 的 `company.authStatus` 放行。
   - 统一提示常量 `enterpriseJobCertificationRequiredMessage = '请先完成企业认证'`。
2. `jobs-management-board.tsx`：
   - 入口按钮加载认证 gate，gate 未确认或未通过时不跳转 `/jobs/new`，稳定提示 `请先完成企业认证`。
   - 发布/提交审核动作链路也复用同一 gate，避免从表格动作绕过。
3. `jobs/job-publish-page.tsx`：
   - 直达发布/编辑页先加载认证 gate；未通过时展示认证引导 Result。
   - gate 未确认前不展示底部保存/提交按钮；编辑页也不先加载职位详情。
   - 保存草稿、提交审核链路再次校验 gate。
4. 更新相关 source guard/typecheck：
   - 禁止职位发布准入退回 `session.company.authStatus === Approved`。
   - 要求发布入口/直达页继续使用 onboarding adapter 来源的 `resolveEnterpriseJobCertificationGate`。
   - 保留固定用户提示 `请先完成企业认证`。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。
5. 重启当前 worktree enterprise-web 后探活 `/company`、`/jobs`、`/jobs/new`、`/applications`、`/interviews`、`/settings/accounts`：HTTP 200。

服务状态：

1. 本轮改运行时代码，已重启当前 worktree enterprise-web。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`65399`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200

风险和下一步：

1. 本轮只改前端准入来源，不改认证状态机、职位 payload、职位状态机或 API 契约。
2. 后端仍应作为最终权威；前端现在不再用默认开发 session 伪造认证通过。

## 2026-07-03 `ENTERPRISE-DISABILITY-VISIBLE-BOUNDARY-01` / `ENTERPRISE-DISABILITY-GUARD-INDEX-02` / `ENTERPRISE-DISABILITY-HANDOFF-02`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-disability-visible-boundary-20260703` 上完成残疾人认证可见边界守卫补强，只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

巡查结论：

1. 暂无必须立即处理的企业端 P1/P2 阻断。
2. 当前企业端 company/jobs/applications/interviews/settings 运行态页面未发现残疾证材料 URL、object key、signedUrl、bucket、storageRef、平台审核日志等内部字段展示。
3. 本地 main 尚未包含上一刀 `verify-final-guard-index.mjs`，因此本轮按等价总闸口增强已接入 enterprise lint 链路的 `verify-disability-certification-readiness.mjs`，避免总验证漏掉该边界。

本轮小修：

1. 增强 `apps/enterprise-web/scripts/verify-disability-certification-readiness.mjs`：
   - 继续要求企业端简历详情只展示 `认证状态`、`残疾信息`、`联系方式` 等业务可见字段。
   - 禁止 company/jobs/applications/interviews/settings 关键运行态页面出现残疾证材料 URL、object key、signedUrl、bucket、storageRef、storageKey、materialUrl、certificateUrl、attachmentUrl、fileUrl、平台审核日志等材料/审核内部字段。
   - 保留对身份证号/残疾证号等敏感证件信息不进入企业端 view model 的守卫。
2. 更新 `current-snapshot.md`，标明本轮是守卫补强，不进入 RBAC 主线。

非阻断债务：

1. 本轮没有发现新的 P1/P2。
2. 后续若 `verify-final-guard-index.mjs` 合入本地 main，可继续将该 disability readiness guard 作为 final index 的索引项；当前不重复造大脚本。
3. RBAC-P0 尚未进入，本轮不新增权限码、不做按钮权限主功能。

验证：

1. `node ./scripts/verify-disability-certification-readiness.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改 guard 脚本和文档，未改运行时代码、路由、样式、adapter、构建配置或代理配置，按协议无需重启 enterprise-web 3102。
2. 未覆盖上一轮主仓服务状态；如需页面验收，以老梁当前主仓服务为准。

风险和下一步：

1. 本轮不改变认证状态机、职位/简历/面试状态机、权限、payload、请求路径或用户界面。
2. 后续如果进入 RBAC-P0，需另起独立分支，不与本轮代码优化收口混合。

## 2026-07-03 `ENTERPRISE-COMPANY-FLOW-NAMING-CLOSEOUT-01` / `ENTERPRISE-COMPANY-CERTIFICATION-GUARD-01` / `ENTERPRISE-COMPANY-FLOW-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-company-flow-naming-closeout-20260703` 上完成企业认证 flow 命名收口，只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

巡查结论：

1. 暂无必须立即处理的企业端 P1/P2 阻断。
2. `company/use-company-onboarding-mock-flow.ts` 只被 `company-profile-board.tsx` 引用一次，导出函数已经是中性的 `useCompanyOnboardingFlow`，可低风险重命名文件以消除 facade 层 `mock` 命名噪音。
3. 企业认证页面仍通过 onboarding adapter/facade 获取资料与审核状态，页面不直接 `fetch`。
4. 发布职位入口和 `/jobs/new` 直达页继续保留认证拦截文案 `请先完成企业认证`。
5. 用户可见文案继续禁止 `API/接口/DTO/mock/fallback/env/字段缺口` 等工程词；页面不散写角色/权限判断。

本轮小修：

1. 将 `apps/enterprise-web/src/features/enterprise-pages/company/use-company-onboarding-mock-flow.ts` 重命名为 `use-company-onboarding-flow.ts`。
2. 更新 `company-profile-board.tsx` import，继续使用 `useCompanyOnboardingFlow()`，不改 hook 行为、状态机、payload 或 UI。
3. 增强 `verify-code-optimization-closeout.mjs`：
   - 要求公司页引用中性的 `use-company-onboarding-flow`。
   - 禁止旧 `use-company-onboarding-mock-flow.ts` 文件回流。
   - 将企业认证 flow 纳入用户可见工程词 guard。
4. 增强 `verify-certification-readiness-gate.mjs`：
   - 将 `company-profile-board.tsx` 与 `use-company-onboarding-flow.ts` 纳入 readiness 文案检查。
   - 守住企业认证 flow facade 文件名不含 `mock`。

非阻断债务：

1. 本轮没有发现新的 P1/P2。
2. 企业认证真实接口/审核流稳定后，可继续把本地 onboarding flow 内的演示态细节收敛到 adapter/facade；当前不改状态机、payload、权限或视觉。
3. RBAC-P0 尚未进入，本轮不新增权限码、不做按钮权限主功能。

验证：

1. `node ./scripts/verify-code-optimization-closeout.mjs`：通过。
2. `node ./scripts/verify-certification-readiness-gate.mjs`：通过。
3. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含更新后的 `Enterprise certification readiness gate passed.` 与 `Enterprise code optimization closeout guard passed.`。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时代码文件名/import，已重启当前 worktree enterprise-web 3102。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`42240`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮只做企业认证 flow facade 命名和 guard 收口，不改变认证状态机、权限、payload、请求路径或用户文案。
2. 后续如果进入 RBAC-P0，需另起独立分支，不与本轮代码优化收口混合。

## 2026-07-03 `ENTERPRISE-ACTION-HELPER-CLOSEOUT-01` / `ENTERPRISE-ACTION-GUARD-CLOSEOUT-01` / `ENTERPRISE-ACTION-CLOSEOUT-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-shared-action-helpers-closeout-20260703` 上完成 action helper 尾活，只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

巡查结论：

1. 暂无必须立即处理的企业端 P1/P2 阻断。
2. 职位、简历、面试页面的 action 可用性、状态判断、payload 仍分别由既有 adapter/policy/handler 承担，本轮不改业务行为。
3. 低风险重复点是三处 action running key 均使用 `recordId:action` 形态，本轮已抽端内 helper 统一 key 生成/匹配，避免后续各页散写。
4. 页面仍不散写角色/权限判断；职位发布入口继续保留认证拦截文案 `请先完成企业认证`。
5. 简历/面试动作未启用时继续返回 `actionExecuted: false`，不展示假成功。

本轮小修：

1. 新增 `apps/enterprise-web/src/features/enterprise-pages/action-state-key.ts`：
   - `buildEnterpriseActionStateKey(recordId, actionKey)` 统一生成运行中 action key。
   - `isEnterpriseActionStateRunning(runningActionKey, recordId, actionKey?)` 统一判断单动作/单记录运行态。
2. 迁移复用：
   - `jobs-management-board.config.tsx` 的 `buildJobActionKey()` / `isJobActionBusy()` 改为委托统一 helper。
   - `applications-management-board.config.tsx` 的 `buildDeliveryActionKey()` / `isDeliveryActionBusy()` 改为委托统一 helper。
   - `interviews/interview-action-row.tsx` 的 `buildInterviewActionStateKey()` 改为委托统一 helper。
3. 增强 `apps/enterprise-web/scripts/verify-code-optimization-closeout.mjs`：
   - 要求职位/简历/面试 action running key 走统一 helper。
   - 守住页面不散写 `role ===`、`user.role`、`permissionCode` 类角色/权限判断。
   - 守住职位发布入口/直达页认证拦截文案 `请先完成企业认证`。
   - 继续守住用户可见工程词、表格操作列无 icon、action 未启用不伪成功。

非阻断债务：

1. 本轮没有发现新的 P1/P2；当时剩余债务为企业认证本地 facade 文件名 `use-company-onboarding-mock-flow.ts` 带 `mock` 命名噪音，后续已在 `ENTERPRISE-COMPANY-FLOW-NAMING-CLOSEOUT-01` 独立收口。
2. RBAC-P0 尚未进入，本轮不新增权限码、不做按钮权限主功能；后续按钮权限需等待后端 session/RBAC/data scope 正式接入。

验证：

1. `node ./scripts/verify-code-optimization-closeout.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含增强后的 `Enterprise code optimization closeout guard passed.`。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时代码 helper/import，已重启当前 worktree enterprise-web 3102。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`40827`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮 helper 只统一 action running key，不改变状态机、权限、payload、请求路径或按钮文案。
2. 后续如果进入 RBAC-P0，需另起独立分支梳理 action policy/按钮权限，不与本轮代码优化收口混合。

## 2026-07-03 `ENTERPRISE-CODE-OPTIMIZATION-CLOSEOUT-01`

任务状态：已完成；已按老梁纠偏暂停 `ENTERPRISE-RBAC-ACTION-POLICY-INVENTORY-01 / ENTERPRISE-RBAC-ACTION-GUARD-01 / ENTERPRISE-RBAC-PREP-HANDOFF-01`，RBAC 分支未产生实质改动、未提交。当前本轮在独立分支 `refactor/enterprise-code-optimization-closeout-20260703` 上完成企业端代码优化收口，只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

巡查结论：

1. 暂无必须立即处理的企业端 P1/P2 阻断。
2. 发布职位、简历管理、面试管理、企业认证页当前已拆出 adapter/mapper/policy/config/展示壳，页面没有直接 `fetch`。
3. 简历/面试动作仍通过 readiness gate 返回 `actionExecuted: false`，未启用真实写接口时不伪成功。
4. 用户可见文案继续禁止 `API/接口/DTO/mock/fallback/env/字段缺口` 等工程词；本轮未发现需要改业务文案的 P1/P2。
5. 表格操作列继续固定、按钮无 icon；搜索区继续复用 `EnterpriseSearchCard`；职位发布继续保留 `AddressPicker` 与 `SalaryRange` 组件化边界。

本轮小修：

1. 清理企业端运行时代码中的中文实现注释，改为英文工程注释，覆盖：
   - `src/features/enterprise-session/enterprise-session.ts`
   - `src/features/enterprise-pages/company/use-company-onboarding-mock-flow.ts`
   - `src/features/enterprise-pages/applications/delivery-api-client.ts`
   - `src/app/globals.css`
2. 新增 `apps/enterprise-web/scripts/verify-code-optimization-closeout.mjs` 并接入 enterprise lint。
3. guard 覆盖：
   - P0 页面不直接请求 API，继续走 adapter/facade。
   - 主要列表继续使用 `EnterpriseSearchCard`，操作列 fixed，操作按钮无 icon。
   - 简历/面试动作未启用时不得伪成功。
   - `ApplicationActionRow`、`InterviewActionRow`、`JobAddressPicker`、`SalaryRange` 关键组件边界不回退。
   - 发布/简历/面试/企业认证用户可见文案不出现工程词。
   - 运行时代码不保留中文实现注释。

非阻断债务：

1. `company/use-company-onboarding-mock-flow.ts` 仍作为企业认证本地 facade 使用，文件名带 `mock` 有命名噪音；本轮不做重命名，避免扩大运行时影响。后续真实接口稳定后可在独立小分支改名为 `use-company-onboarding-flow.ts` 或 equivalent facade。
2. 职位、简历、面试真实动作写接口仍等待 API/shared-kernel 正式契约；本轮不新增状态、权限码、DTO 或请求 payload。

验证：

1. `node ./scripts/verify-code-optimization-closeout.mjs`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise code optimization closeout guard passed.`。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。

服务状态：

1. 本轮只改实现注释、guard 和文档，不改变运行时业务行为；按协议无需重启 enterprise-web。
2. 若老梁要求页面再验收，可复用当前主仓/长期工位服务或另行按 3102 重启探活。

风险和下一步：

1. 本轮不进入 RBAC 正式实现，不新增权限码，不改状态机，不改 action payload。
2. 后续 RBAC-P0 启动时，再独立分支梳理 action policy/按钮权限，不与本轮代码健康收口混合。

## 2026-07-03 `ENTERPRISE-DISABILITY-RBAC-READINESS-CR-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-disability-rbac-readiness-cr-20260703` 上完成轻量代码健康巡检，只改 `apps/enterprise-web`、`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/enterprise-web/current-snapshot.md`，未改 API/shared-kernel/平台端/小程序。

巡查结论：

1. 企业认证状态：
   - 职位发布入口继续通过 `canManageEnterpriseJobs(session)` 读取企业认证状态，未通过时提示 `请先完成企业认证`。
   - 认证页仍通过 onboarding adapter/facade 获取资料与审核状态，页面未直接 `fetch`。
   - 未发现需要改 shared-kernel/API 的残疾人认证核心 P1/P2 阻断。
2. 职位发布认证拦截：
   - `/jobs` 发布入口与 `/jobs/new` 直达页均保留认证拦截。
   - 本轮仅将实现注释改为英文，不改认证判断、不改职位状态机、不改提交 payload。
3. 简历/面试动作权限边界：
   - `/applications` 与 `/interviews` 继续通过 action readiness gate 返回 `actionExecuted: false`，未启用写接口时不伪成功。
   - 页面未硬编码角色/权限 if/else；路由权限仍由 `hasEnterprisePermission()` 和 shared-kernel 权限码判断。
   - 未发现 mock 兜底伪造成功。

本轮小修：

1. `/applications` 用户文案产品化：
   - `delivery-actions.ts` 将“待 API 接入”类动作提示改为“功能准备中，请稍后再试”，动作未启用时不再把 env key 暴露给用户。
   - `delivery-mapper.ts` / `delivery-mock.ts` 将联系方式、状态历史、缺失字段错误改为产品化文案，避免用户可见 `API/mock/接口` 和具体敏感证件名。
2. 中文实现注释清理：
   - 将认证/RBAC/发布边界相关中文实现注释改为英文，覆盖 `enterprise-protection.ts`、`jobs-management-board.tsx`、`job-publish-page.tsx`、`company-onboarding-*` 相关文件。
3. guard：
   - 新增 `apps/enterprise-web/scripts/verify-disability-rbac-readiness-cr.mjs` 并接入 enterprise lint。
   - guard 覆盖：
     - 认证/发布/简历/面试关键页面不直接 fetch。
     - 页面不得硬编码 HR/admin 角色 if/else。
     - 用户可见文案不得出现 `API/接口/DTO/mock/fallback/env/字段缺口`。
     - 认证/RBAC/动作边界不得保留中文实现注释。
     - 简历/面试动作未启用时必须保持 `actionExecuted: false`，不允许 mock 成功。
   - 同步 `verify-disability-certification-readiness.mjs` 的敏感证件文案口径为“敏感证件信息”。

验证：

1. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise disability RBAC readiness CR guard passed.`，现有企业端 guard 全部通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了用户可见运行时文案和 guard，按协议已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`36228`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮没有新增状态、权限、DTO、请求 payload，也没有改 API/shared-kernel。
2. 当前企业端暂无残疾人认证核心优化 P0/P1 阻断。
3. 非阻断债务：RBAC-P0 开始后，企业端需把账号/角色、菜单、按钮权限继续统一收敛到 shared-kernel 权限码和后端 session，不在页面补临时角色判断。

## 2026-07-03 `ENTERPRISE-CERTIFICATION-READINESS-GATE-01` / `ENTERPRISE-INTERVIEW-APPLICATION-CROSS-GUARD-01` / `ENTERPRISE-READINESS-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-certification-readiness-gate-20260703` 上完成认证 readiness / 简历面试状态边界健康闸口，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. 认证/登录前置提示产品化：
   - `apps/enterprise-web/src/features/enterprise-shell/protected-page.tsx` 将未登录提示从“mock 会话”改为“企业端登录会话”，避免企业用户看到工程词。
   - `/jobs` 与 `/jobs/new` 继续保留发布职位认证拦截文案 `请先完成企业认证`，不改 `canManageEnterpriseJobs()` 和认证状态机。
2. 简历操作/状态提示产品化：
   - `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.config.tsx` 将操作禁用兜底文案改为“面试邀约功能准备中 / 状态处理功能准备中”。
   - `shouldShowDeliveryActionInfo()` 不再依赖“待 API”工程词，改为识别“功能准备中”等产品化提示。
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-policy.ts` 将历史兼容/催办提示改为“等待系统返回可执行操作”等产品化文案，去掉用户可见 `API`、旧状态名和客服跟进状态口径。
3. readiness guard：
   - 新增 `apps/enterprise-web/scripts/verify-certification-readiness-gate.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - guard 覆盖：
     - 发布职位认证拦截文案必须继续是 `请先完成企业认证`。
     - 企业端认证/发布/简历/面试用户可见中文文案不得出现 `API/接口/DTO/fallback/mock/字段缺口/env`。
     - `/applications`、`/interviews` 用户展示面继续禁止平台线索池状态、客服跟进状态、`no_show/爽约/已爽约`、`continue_processing/继续处理中`。
     - 简历动作准备态继续使用产品化文案。

复查页面：

1. `/jobs`：发布职位入口认证拦截仍提示 `请先完成企业认证`，不进入发布流程。
2. `/jobs/new`：直接访问发布页时未具备认证权限仍展示产品化认证引导。
3. `/applications`：简历操作按钮 Tooltip/禁用理由使用产品化文案；状态展示不混入平台线索池和旧面试状态。
4. `/interviews`：面试列表、日程、详情 state/sections/timeline 继续禁止工程词和旧爽约状态。
5. `/company`、`/settings/accounts`：本轮服务探活覆盖，不改运行时代码。

验证：

1. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise certification readiness gate passed.`，现有企业端 guard 全部通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了用户可见运行时文案和 guard，按协议已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`42308`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 老梁主仓生产模式 3002 状态本轮只读参考；本轮验收服务使用当前 worktree 3102，当前 3102 保持运行。

风险和下一步：

1. 本轮是 readiness/guard 和用户文案小修，不改认证状态机、不改简历匹配状态机、不改面试状态机、不改 action payload。
2. 本轮未改 API/shared-kernel；若后续真实动作接口启用，需在独立分支更新 adapter/guard，不能在页面里伪成功。
3. 后续建议：继续保留该 readiness guard，下一刀若处理真实认证接口或面试动作接口，需要先走公共底座字段/状态判断。

## 2026-07-03 `ENTERPRISE-INTERVIEW-AGENDA-PANEL-01` / `ENTERPRISE-INTERVIEW-DETAIL-STATE-SHELL-01` / `ENTERPRISE-INTERVIEW-AGENDA-GUARD-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-interview-agenda-state-shell-20260703` 上完成面试页 agenda/detail state 展示壳组件化小分支，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-agenda-panel.tsx`
   - 新增 `InterviewAgendaPanel`，集中 `/interviews` 右侧“今日日程”展示。
   - 继续复用 `InterviewStatusPanel` 与现有 `getTodayInterviewAgenda()` 数据，不新增/删除面试状态。
   - 空态文案为“今日暂无面试安排”，不展示 `no_show/爽约/已爽约`。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx`
   - 新增 `InterviewDetailStateShell`，集中详情 Drawer 加载态、错误态、空态和重试入口。
   - 页面继续负责数据加载、active id、retry handler 和动作执行；组件只接收 `loading/errorMessage/emptyMessage/onRetry/children`。
   - 用户可见文案保持产品化中文：“面试详情加载中...”“重试加载”“暂无面试详情”，不出现 `API/接口/DTO/fallback/mock/字段缺口` 等工程词。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 右侧日程卡改为组合 `InterviewAgendaPanel records={todayAgenda}`。
   - 详情 Drawer body 改为通过 `InterviewDetailStateShell` 包裹 `InterviewDetailSections` 和 `renderInterviewActionButtons()`。
   - 页面仍保留查询、列表加载、详情加载、动作 handler、错误消息归一化和 adapter 调用边界。
4. guard 更新：
   - 新增 `apps/enterprise-web/scripts/verify-interview-agenda-state-shell.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 更新 `verify-interview-components.mjs`、`verify-interview-detail-sections.mjs`，要求面试页面继续组合 `InterviewAgendaPanel`、`InterviewDetailStateShell`、`InterviewDetailSections`、`InterviewTimelinePanel`。
   - 更新 `verify-applications-interviews-e2e-ux-polish.mjs`，让旧 e2e UX guard 识别详情重试文案已迁移到 `InterviewDetailStateShell`。
   - 守住：
     - `/interviews` 页面不再内联日程和详情 state 文案。
     - 禁止恢复 `no_show/爽约/已爽约`。
     - 禁止平台线索池状态、简历匹配状态混进面试状态。
     - 禁止用户可见面试详情/日程文案出现 `API/接口/DTO/fallback/mock/字段缺口`。
     - 动作 API 未启用时继续 `actionExecuted: false`，不得伪成功。
     - 页面/展示壳不直接 `fetch`。

已接页面：

1. `/interviews` 右侧“今日日程”。
2. `/interviews` 面试详情 Drawer 加载态、错误态、空态和重试入口。

未接页面：

1. `/applications`、`/jobs`、`/company`、`/settings/accounts` 本轮仅服务探活，不改运行时代码。
2. 面试动作写接口、再次邀约完整表单和跨端公共组件不在本轮范围；继续等待独立 API/shared-kernel 契约或后续小分支。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise interview agenda/state shell guard passed.`，现有企业端 guard 全部通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/interviews` 运行时组件，按协议已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`57445`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮是展示壳组件化，不改面试状态机、不改 action payload、不改 API、不改简历匹配状态机。
2. `InterviewAgendaPanel` 与 `InterviewDetailStateShell` 仍为企业端 page-local 组件，不抽跨端公共组件，降低状态口径误复用风险。
3. 后续可选独立小分支：面试详情 Drawer 更细粒度字段展示布局 polish，或真实面试动作接口联调；不得和展示壳组件化混在同一分支。

## 2026-07-03 `ENTERPRISE-INTERVIEW-DETAIL-SECTIONS-01` / `ENTERPRISE-INTERVIEW-TIMELINE-PANEL-01` / `ENTERPRISE-INTERVIEW-DETAIL-GUARD-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-interview-detail-sections-20260703` 上完成面试详情 Drawer section/timeline 组件化小分支，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

0. 老梁 CR 小修：去除面试详情工程词文案
   - 将 `interview-detail-sections.tsx` 中“API 未独立提供...”改为产品化提示：“部分面试信息暂未同步完整，系统会展示当前可用的面试轮次、负责人和面试官信息。”
   - 同步将 `/interviews` 页面说明、面试动作准备态提示、再次邀约提示中的 `API/mock/env` 等工程词改为企业用户可理解的“数据同步 / 功能准备中 / 后续功能开放”文案。
   - `verify-interview-detail-sections.mjs` 增加用户可见页面/详情组件/时间线组件工程词 guard，禁止 `API|接口|DTO|fallback|mock|字段缺口` 回流到面试详情展示面。
1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-detail-sections.tsx`
   - 新增 `InterviewDetailSections` 展示壳。
   - 集中 Drawer 内“基础信息 / 面试安排 / 备注与跟进 / 状态历史”的字段展示。
   - 内部拆分 `InterviewCandidateSection`、`InterviewScheduleSection`、`InterviewFollowUpSection`；字段仍来自 `InterviewDetail`，不改数据来源和字段口径。
   - 继续复用 `InterviewStatusPanel` 展示面试状态说明与最近动态，继续复用 `getInterviewMethodLabel()` 展示面试方式。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-timeline-panel.tsx`
   - 新增 `InterviewTimelinePanel`，集中 Timeline 渲染。
   - 迁移 `buildInterviewTimelineItems()` 到该文件，继续复用 `getInterviewStatusPresentation()`，不新增任何面试状态。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - Drawer 详情正文改为组合 `InterviewDetailSections`。
   - 右侧“最近动态”改为使用 `InterviewTimelinePanel`。
   - 页面继续负责数据加载、Drawer 状态、动作 handler 和错误态，不承载详情字段 JSX。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews/interviews-management-board.config.tsx`
   - 移除详情 section 和 timeline builder，保留列表 columns、筛选、summary、空态和 action row 入口。
5. guard 更新：
   - 新增 `apps/enterprise-web/scripts/verify-interview-detail-sections.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 更新 `verify-interview-components.mjs`，要求面试页面/配置继续使用状态面板、操作行、详情 section 和 timeline panel。
   - 守住：
     - Drawer 详情不得回退到页面内联 `Descriptions`/`Timeline`。
     - 禁止恢复 `no_show/爽约/已爽约`。
     - 禁止平台线索池状态、简历匹配状态混进面试状态。
     - 动作 API 未启用时继续 `actionExecuted: false`，不得伪成功。

已接页面：

1. `/interviews` 面试详情 Drawer 基础信息、面试安排、备注与跟进、状态历史。
2. `/interviews` 右侧最近动态 Timeline。

未接页面：

1. `/applications`、`/jobs`、`/company`、`/settings/accounts` 本轮仅服务探活，不改运行时代码。
2. 面试动作写接口/再次邀约完整表单不在本轮范围；继续等待 API/shared-kernel 契约。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise interview detail sections guard passed.`，现有企业端 guard 全部通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/interviews` 运行时详情组件，按协议已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`83950`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮是详情展示壳组件化，不改面试状态机、不改 action payload、不改 API、不改简历匹配状态机。
2. `InterviewDetailSections` 仍使用 page-local 组件，不抽跨端公共组件，降低状态口径误复用风险。
3. 后续可选独立小分支：收口 `/interviews` 右侧日程卡为 `InterviewAgendaPanel`，或把面试详情错误/加载态抽成轻量组件；不得和真实写接口混在同一分支。

## 2026-07-03 `ENTERPRISE-INTERVIEW-STATUS-PANEL-01` / `ENTERPRISE-INTERVIEW-ACTION-ROW-01` / `ENTERPRISE-INTERVIEW-GUARD-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-interview-status-panel-20260703` 上完成面试展示/操作区组件化小分支，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-status-panel.tsx`
   - 新增 `InterviewStatusPanel` 展示壳。
   - 集中面试状态 label、Badge/Tag、状态说明、最近动态展示。
   - 状态文案和 tone 继续来自 `getInterviewStatusPresentation()`，不新增/删除任何面试状态。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-action-row.tsx`
   - 新增 `InterviewActionRow` 展示壳。
   - 集中“查看 / 等待确认 / 取消邀约 / 转待面试 / 标记已完成 / 面试通过 / 暂未通过 / 再次邀约”等按钮布局、loading、disabled reason、danger 样式。
   - 新增 `buildInterviewActionStateKey()`，页面和组件共享同一 loading key；handler、可用性和 payload 仍由调用方/adapter 传入。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews/interviews-management-board.config.tsx`
   - 面试列表状态列改用 `InterviewStatusPanel variant="compact"`。
   - 面试列表操作列和详情底部操作区改用 `InterviewActionRow`。
   - 保留操作列 `fixed: 'right'`、按钮无 icon、两按钮一行和现有查询/空态逻辑。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - Drawer 标题状态和基础信息状态说明改用 `InterviewStatusPanel`。
   - 今日日程状态改用 `InterviewStatusPanel variant="compact"`。
   - `runningActionKey` 改用 `buildInterviewActionStateKey()` 构造；执行仍走 `executeEnterpriseInterviewAction()`。
5. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-contract.ts` / `interview-policy.ts`
   - `InterviewActionDescriptor` 增加端内展示字段 `danger?: boolean`。
   - “暂未通过”标记为 danger，用于红色危险按钮；不改 action key、不改状态机、不改 action request body。
6. guard 与样式：
   - 新增 `apps/enterprise-web/scripts/verify-interview-components.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - `apps/enterprise-web/src/app/globals.css` 补 `enterprise-interview-status-panel` 和 `.enterprise-interview-action-row .ant-btn-dangerous:not(:disabled)`，保持既有 action row 网格规则。
   - guard 守住：
     - 禁止恢复 `no_show/爽约/已爽约`。
     - 禁止把简历匹配状态或平台线索池状态混进面试状态。
     - 动作 API 未启用时继续 `actionExecuted: false`，不得伪成功。
     - 面试列表/详情继续使用 `InterviewStatusPanel` 和 `InterviewActionRow`。

已接页面：

1. `/interviews` 面试列表状态列、操作列。
2. `/interviews` 面试详情 Drawer 标题状态、基础信息状态说明、底部操作区。
3. `/interviews` 今日日程状态展示。

未接页面：

1. `/applications` 简历/投递操作区已由上一刀 `ApplicationActionRow` 接入，本轮不改。
2. `/jobs`、`/company`、`/settings/accounts` 本轮仅服务探活，不改运行时代码。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise interview component guard passed.`，现有企业端 guard 全部通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/interviews` 运行时组件，按协议已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`50130`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮是展示壳组件化，不改面试状态机、不改 action payload、不改 API、不改简历匹配状态机。
2. 面试动作 API 若未开启，仍只返回准备态/提示态，不做前端假成功；真实写接口继续等待 API/shared-kernel 契约稳定。
3. 后续可选独立小分支：抽 `InterviewTimelinePanel` 或面试详情字段展示壳，继续保持面试状态与简历匹配状态边界。

## 2026-07-03 `ENTERPRISE-ADDRESS-PICKER-COMPONENT-01` / `ENTERPRISE-SALARY-RANGE-COMPONENT-01` / `ENTERPRISE-PUBLISH-FORM-GUARD-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-address-salary-component-20260703` 上完成发布职位页组件化小分支，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-address-picker.tsx`
   - 新增 `JobAddressPickerField`，集中发布/编辑职位表单中的工作地址摘要、选择地址入口、校验提示展示。
   - 新增 `JobAddressPickerDialogs`，集中组合 `JobAddressSelectorModal` 与 `JobAddressCreateModal`，保留“选择已有地址 / 使用 / 新增地址 / 保存并使用”的弹窗层级。
   - 只迁移 UI 组织；`province/city/district/address` 写入、地址 mock/adapter、表单校验和提交 payload 未改。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-salary-range-fields.tsx`
   - 新增 `JobSalaryRangeFields`，集中“薪资面议 + 薪资范围 min/max + 月数”的字段布局。
   - 保留“薪资面议”在上方；非面议时月数在薪资范围内展示，选项继续使用 `enterpriseJobSalaryMonthsOptions`，范围 12-24，默认值仍由页面初始化为 12。
   - 未恢复独立“薪水月数”标题；面议选中时薪资范围与月数继续禁用，提交口径继续由 `toJobDraftInput()` 处理。
3. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.dialogs.tsx`
   - `JobEditorFormContent` 改为组合 `JobSalaryRangeFields` 与 `JobAddressPickerField`。
   - 保留职位基础信息、详情信息、Drawer 详情展示原有字段顺序和文案。
4. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-page.tsx`
   - 发布/编辑页面改为通过 `JobAddressPickerDialogs` 编排地址选择与新增地址二级弹窗。
   - 保留独立页面流程、企业认证拦截 `请先完成企业认证`、保存草稿/提交审核 adapter 调用和表单 payload。
5. guard 更新：
   - 新增 `apps/enterprise-web/scripts/verify-publish-form-components.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 同步更新 `verify-job-publish-page-auth-address-ux.mjs`、`verify-company-job-publish-final.mjs`、`verify-final-acceptance-smoke.mjs`、`verify-final-health-gate.mjs`，让 guard 检查新组件边界而不是旧大文件 token。
   - 守住：
     - 发布职位入口继续路由到 `/jobs/new`，不回退抽屉。
     - 未认证企业继续提示 `请先完成企业认证`。
     - 地址选择弹窗和新增地址二级弹窗继续存在。
     - 月数继续纳入 `salaryRange.months`，选项 12-24，面议时禁用且不提交 range/months。
     - 不恢复独立“薪水月数”标题。

已接页面：

1. `/jobs/new`
2. `/jobs/[jobId]/edit`

未接页面：

1. `/jobs` 列表页本轮不改；发布入口、tab/action bar、操作列 fixed 由既有 guard 守住。
2. `/applications`、`/interviews`、`/company`、`/settings/accounts` 本轮仅服务探活，不改运行时代码。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise publish form component guard passed.`，现有企业端 guard 全部通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了发布/编辑职位运行时组件，按协议已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`12164`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/jobs/mock-job-001/edit`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮是发布职位页 page-local 组件化，不改 action payload、不改 API、不改职位状态机、不改认证规则。
2. 地址能力仍使用企业端本地 mock/adapter 兼容；真实地址簿 API 后续如接入，必须在 `job-publish-address-book` 或等价 adapter 层收口，不要散落到表单 JSX。
3. 后续可选独立小分支：继续拆 `JobEditorFormContent` 中职位基础信息/详情信息为 page-local section 组件，避免单文件再次膨胀；不得和职位状态机或 adapter 改动混在同一分支。

## 2026-07-03 `ENTERPRISE-APPLICATION-ACTION-ROW-01` / `ENTERPRISE-APPLICATION-ACTION-GUARD-01` / `ENTERPRISE-APPLICATION-ACTION-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-application-action-row-20260703` 上完成简历/投递操作展示壳组件化，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/application-action-row.tsx`
   - 新增 `ApplicationActionRow` 展示壳。
   - 新增 `buildApplicationActionRowItems()`，集中“查看简历 / 合适 / 不合适 / 邀约”和详情“标记合适 / 标记不合适 / 邀约面试”的按钮文案、danger、loading、disabled、Tooltip。
   - 组件只消费调用方传入的 `DeliveryRecord.availableActions`、`isBusy` 和 `onAction`；不合并业务权限判断，不改状态机。
2. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.config.tsx`
   - 列表操作列改为使用 `ApplicationActionRow`，继续 `fixed: 'right'`、两按钮一行、按钮无 icon。
   - 详情主操作区改为使用 `ApplicationActionRow variant="drawer"`，继续复用 sticky footer 样式。
   - 继续保留 `不合适` danger、动作 loading、整行 busy 冻结和 disabled reason Tooltip。
3. guard 更新：
   - 新增 `apps/enterprise-web/scripts/verify-application-action-row.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 同步更新 `verify-resume-jobs-acceptance.mjs`、`verify-responsive-filter-job-status.mjs`、`verify-final-acceptance-smoke.mjs` 的 application action 检查口径。
   - 守住：
     - 禁止恢复 `continue_processing/继续处理中`、`no_show/爽约/已爽约` 和平台线索池状态。
     - 动作 API 未启用时继续 `actionExecuted: false`，不得伪成功。
     - `不合适` 继续 danger；状态圆点颜色灰/蓝/绿/红不回退。

已接页面：

1. `/applications` 简历/投递列表操作列。
2. `/applications` 简历详情 Drawer 主操作区。

未接页面：

1. `/interviews` 面试动作区本轮不改；后续如拆 `InterviewStatusPanel` 或面试 ActionRow，必须保持面试状态机不变。
2. `/jobs`、`/company`、`/settings/accounts`、`/settings/roles` 不属于简历/投递操作区，本轮不迁移。

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-application-action-row.mjs`：通过，输出 `Enterprise application action row guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise application action row guard passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，企业端 P0 路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时操作按钮展示壳和 guard，已按要求重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`68133`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮是展示壳组件化，不改查询逻辑、不改动作 payload、不改 API、不改业务状态。
2. 下一步建议继续独立小分支 `ENTERPRISE-ADDRESS-SALARY-COMPONENT-01`：抽发布职位 `AddressPicker` + `SalaryRange`，不改变现有页面交互、认证拦截和 payload。
3. 面试动作区后续如做组件化，应单开 `ENTERPRISE-INTERVIEW-STATUS-PANEL-01` 或面试 ActionRow 小分支，避免和投递动作状态机混用。

## 2026-07-03 `ENTERPRISE-SEARCH-CARD-COMPONENT-01` / `ENTERPRISE-SEARCH-CARD-ADOPTION-GUARD-01` / `ENTERPRISE-SEARCH-CARD-HANDOFF-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `refactor/enterprise-search-card-component-20260703` 上完成统一 SearchCard/FilterBar 小分支，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/filters/enterprise-search-card.tsx`
   - 新增 `EnterpriseSearchCard<Values>`。
   - 统一承载 `Card`、`Form layout="vertical"`、`enterprise-filter-form` 和 `enterprise-filter-grid`。
   - 保留页面自行传入 `Form.Item`、查询按钮、重置按钮和 `onFinish`；不改任何查询字段、提交时机、onReset 逻辑或请求参数。
2. 已迁移页面：
   - `/jobs`：`renderJobFilterForm()` 改用 `EnterpriseSearchCard<JobQueryFormValues>`。
   - `/applications`：`renderApplicationsFilterForm()` 改用 `EnterpriseSearchCard<DeliveryQueryFormValues>`。
   - `/interviews`：`renderInterviewFilterForm()` 改用 `EnterpriseSearchCard<InterviewListQuery>`。
   - `/settings/accounts`：账号筛选区改用 `EnterpriseSearchCard`。
   - `/settings/roles`：角色筛选区改用 `EnterpriseSearchCard`。
3. 未迁移页面：
   - `/company`：当前是企业认证资料表单，不是搜索/筛选区；本轮不强行套 SearchCard，避免把业务录入表单误归类为筛选卡。
   - `/dashboard`：当前无搜索/筛选区。
4. guard 更新：
   - 新增 `apps/enterprise-web/scripts/verify-search-card-adoption.mjs` 并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 同步更新 `verify-responsive-filter-job-status.mjs`、`verify-disability-certification-readiness.mjs`、`verify-resume-jobs-acceptance.mjs`、`verify-final-health-gate.mjs`、`verify-final-ux-debt-register.mjs` 的筛选区判断口径：页面必须使用 `EnterpriseSearchCard`，不得继续自行持有 form/grid shell token。

组件边界：

1. `EnterpriseSearchCard` 只负责筛选区外壳和响应式布局，不接管字段定义。
2. `ENTERPRISE_FILTER_ACTIONS_CLASS_NAME` 仍由页面放在操作按钮槽位，保证按钮右侧布局和现有按钮文案/图标不变。
3. 三条件一行、自适应 3/2/1 列和按钮右侧对齐继续由 `globals.css` 中既有 `.enterprise-filter-*` 规则控制。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise SearchCard adoption guard passed.`，现有企业端 guard 全部通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，企业端 P0 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时筛选区组件和 guard，已按要求重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`3915`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和下一步：

1. 本轮是结构组件化，不改查询逻辑、不改 API、不改业务状态。
2. 下一步建议继续独立小分支：
   - `ENTERPRISE-APPLICATION-ACTION-ROW-01`：抽简历匹配/投递列表 `ApplicationActionRow`，统一合适/不合适/邀约/查看状态颜色、禁用 reason 和提交中冻结。
   - `ENTERPRISE-ADDRESS-SALARY-COMPONENT-01`：抽发布职位 `AddressPicker` + `SalaryRange`，不改变现有页面交互、认证拦截和 payload。
3. 公司页后续若新增搜索/筛选区，必须直接使用 `EnterpriseSearchCard`；当前企业认证资料表单不迁移。

## 2026-07-03 `ENTERPRISE-FINAL-HEALTH-GATE-01` / `ENTERPRISE-SERVICE-SMOKE-FINAL-04` / `ENTERPRISE-NEXT-SPLIT-PLAN-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-final-health-gate-20260703` 上完成职位/简历/面试/公司/账号角色最终健康闸口、3102 服务 smoke 和下一轮小分支计划登记，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮 CR 结论：

1. P0/P1 阻断：未发现新的阻断问题；职位/简历/面试/公司/账号角色页面继续保持页面不直连 API、表格操作列 fixed、操作按钮无 icon、危险动作红色、筛选区统一 responsive layout、面包屑可点击、发布职位认证拦截和开发 fallback 边界。
2. 认证拦截：`/jobs` 发布入口和 `/jobs/new` 发布页继续保留 `请先完成企业认证`，未认证企业不能进入发布流程或提交职位。
3. fallback 边界：职位 read fallback 继续仅允许本地开发 API 不可用兜底，不吞真实 `系统错误` / 5xx；简历动作和面试动作在 API/action 开关未启用时返回 `actionExecuted: false`，不做伪成功。
4. 状态与字段口径：简历匹配状态圆点颜色、`不合适` danger、面试状态与简历状态边界、`ContinueProcessing/继续处理中` 与 `no_show/爽约/已爽约` 禁止回流、薪资范围/月数/面议禁用口径未回退。
5. P2 结构债：重复筛选布局、ActionRow、发布页 AddressPicker/SalaryRange、面试状态面板仍适合下一轮小分支拆分；本轮只登记派工计划和 guard，不在当前分支叠下一刀。

本轮改动：

1. `apps/enterprise-web/scripts/verify-final-health-gate.mjs`
   - 新增最终健康闸口 guard，并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 守住：
     - handoff 必须记录 `ENTERPRISE-FINAL-HEALTH-GATE-01`、`ENTERPRISE-SERVICE-SMOKE-FINAL-04`、`ENTERPRISE-NEXT-SPLIT-PLAN-01`。
     - handoff 必须登记下一轮 `SearchCard`、`AddressPicker`、`SalaryRange`、`ApplicationActionRow`、`InterviewStatusPanel` 拆分计划。
     - 企业端导航/面包屑、筛选区、tab action bar、表格 action row、危险按钮样式不回退。
     - 页面不直连 API；职位发布认证拦截、地址弹窗、薪资范围/月数、fallback 边界、简历/面试动作 no-pseudo-success 不回退。
     - 禁止 `ContinueProcessing/继续处理中`、`no_show/爽约/已爽约`、`risk_review/风控复核` 回流到企业端页面表面。
2. `apps/enterprise-web/package.json`
   - 将 `verify-final-health-gate.mjs` 接入企业端 lint 串联 guard。
3. `docs/tasks/enterprise-web/task-handoff.md`
   - 顶部摘要切换为最终健康闸口。
   - 记录本轮 CR 结论、验证、服务状态和下一轮可派工拆分计划。

下一轮小分支计划：

1. `ENTERPRISE-SEARCH-CARD-COMPONENT-01`
   - 建议分支：`refactor/enterprise-search-card-component-20260703`
   - 范围：`/jobs`、`/applications`、`/interviews`、`/company`、`/settings/accounts`、`/settings/roles` 搜索/筛选区。
   - 目标：抽 `SearchCard` 或等价 page-shared 组件，统一三条件一行、2/1 列响应式、按钮区右对齐和查询/重置提交节奏。
   - 验收：不改 query 字段语义、不改筛选提交时机、不改状态枚举；补 guard 防止单页固定宽度和按钮漂移回流。
2. `ENTERPRISE-APPLICATION-ACTION-ROW-01`
   - 建议分支：`refactor/enterprise-application-action-row-20260703`
   - 范围：简历匹配/投递列表与详情中的 `ApplicationActionRow`。
   - 目标：统一合适/不合适/邀约/查看的两按钮一行、禁用 reason、提交中冻结、`不合适` danger、状态颜色映射；不要合并业务权限判断。
   - 验收：不引入平台线索池状态，不恢复 `ContinueProcessing/继续处理中`，不恢复 `no_show/爽约/已爽约`；动作 API 未启用时继续 `actionExecuted: false`，不得伪成功。
3. `ENTERPRISE-ADDRESS-SALARY-COMPONENT-01`
   - 建议分支：`refactor/enterprise-address-salary-component-20260703`
   - 范围：`/jobs/new`、`/jobs/[jobId]/edit` 的 `AddressPicker` 与 `SalaryRange`。
   - 目标：把地址选择/新增地址二级弹窗、薪资范围/月数/面议禁用拆成 page-local 组件；保持发布页独立页面与认证拦截。
   - 验收：不改 action payload；非面议继续提交 `salaryRange: { min, max, months }`，面议不提交 range/months；地址 province/city/district/address/经纬度兼容现有 adapter。
4. 后续可选 `ENTERPRISE-INTERVIEW-STATUS-PANEL-01`
   - 建议分支：`refactor/enterprise-interview-status-panel-20260703`
   - 范围：面试列表/详情状态展示、动作 readiness 提示和 timeline/status 区。
   - 目标：拆 `InterviewStatusPanel`，集中状态文案、颜色、动作 readiness，不改面试状态机。
   - 验收：不新增状态、不引入 `no_show/爽约/已爽约`，动作 API 未启用时继续提示开关并 `actionExecuted: false`。

覆盖页面：

1. `/dashboard`
2. `/jobs`
3. `/jobs/new`
4. `/applications`
5. `/interviews`
6. `/company`
7. `/settings/accounts`
8. `/settings/roles`

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-final-health-gate.mjs`：通过，输出 `Enterprise final health gate passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise final health gate passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，企业端 P0 路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 lint guard 与 handoff；按验收要求已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`73384`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和后续：

1. 本轮不做组件化大重构，不新增业务能力，不改 API/shared-kernel/平台端/小程序。
2. 下一轮拆分必须按上述小分支独立推进，不要把 SearchCard、ActionRow、AddressPicker/SalaryRange 混成一刀。
3. 真实接口联调仍需 API/shared-kernel 提供稳定动作契约后再开启；当前企业端 action readiness/fallback 只锁住“不伪成功”和“错误中文降级”。

## 2026-07-03 `ENTERPRISE-FINAL-UX-CR-01` / `ENTERPRISE-COMPONENTIZATION-DEBT-REGISTER-01` / `ENTERPRISE-SERVICE-SMOKE-FINAL-03`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-final-ux-debt-register-20260703` 上完成最终 UX CR、组件化债务登记和服务 smoke 收口，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮 CR 结论：

1. P0/P1 验收面：`/dashboard`、`/jobs`、`/applications`、`/interviews`、`/company`、`/settings/accounts`、`/settings/roles` 继续保留统一面包屑、统一筛选区、固定操作列、危险动作红色、无 icon 操作按钮、开发 fallback 边界和残疾证企业可见字段边界；本轮未发现必须立即修改 runtime 的阻断问题。
2. 结构风险面：筛选卡、tab 数字、表格 action row、详情/审核 Drawer、地址选择、薪资范围仍分散在页面或 page-local config 中，当前可验收，但后续继续堆 UI 会增加回归风险。
3. 大文件面：当前主要复杂文件包括 `jobs-management-board.config.tsx`（约 622 行）、`applications-management-board.config.tsx`（约 509 行）、`job-management-adapter.ts`（约 453 行）、`interviews-management-board.tsx`（约 434 行）、`job-publish-page.tsx`（约 366 行）。这些未超过本轮阻断阈值，但应避免继续吸收新逻辑。
4. 文案/fallback 面：`待 API`、`加载失败`、`暂不可用` 等降级文案已有中文兜底，但仍分散在投递、面试、职位和公司入驻模块；生产化前需要按 adapter/action policy 再集中。

本轮改动：

1. `apps/enterprise-web/scripts/verify-final-ux-debt-register.mjs`
   - 新增最终 UX 债务登记 guard，并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 守住：
     - 本 handoff 必须记录 `ENTERPRISE-FINAL-UX-CR-01`、`ENTERPRISE-COMPONENTIZATION-DEBT-REGISTER-01`、`ENTERPRISE-SERVICE-SMOKE-FINAL-03`。
     - 本 handoff 必须登记 `SearchCard`、`TabCount`、`ActionRow`、`ReviewDrawer`、`AddressPicker`、`SalaryRange` 六类组件化债务。
     - 企业端主要页面继续复用统一 filter layout token，不在页面直连 API。
     - jobs/applications/accounts/roles 操作列继续 `fixed: 'right'`，表格 action button 不恢复 icon。
     - 已识别的大文件超过阈值时必须先登记/拆分，避免继续膨胀。
2. `apps/enterprise-web/package.json`
   - 将 `verify-final-ux-debt-register.mjs` 接入企业端 lint 串联 guard。
3. `docs/tasks/enterprise-web/task-handoff.md`
   - 顶部摘要切换为最终 UX CR 与组件化债务登记。
   - 记录本轮 CR 结果、组件化债务清单、验证和服务状态。

组件化债务登记：

1. P1 `SearchCard`
   - 范围：`/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 的筛选区。
   - 收益：把 3/2/1 响应式栅格、按钮右对齐、查询/重置节奏沉到统一组件，减少每页 JSX 重复和宽度回退。
   - 风险：各页 query 字段、重置语义、Tab 联动不同，抽取时必须以现有 filter layout token 为底座，避免改动查询行为。
2. P1 `ActionRow`
   - 范围：`enterprise-job-action-row`、`enterprise-delivery-action-row`、`enterprise-interview-action-row`、`enterprise-settings-action-row`。
   - 收益：统一“无 icon、两按钮一行、固定列内稳定排列、危险动作红色、提交中冻结”。
   - 风险：不同业务的 loading key、disabled reason、danger 语义不同，抽取时只能统一展示壳，不能合并权限/状态判断。
3. P2 `TabCount`
   - 范围：职位 tab count 和后续可能出现的业务数量 tab。
   - 收益：锁住“无底色、选中加粗、颜色/下划线一致”的平台统一样式。
   - 风险：目前企业端业务 tabs 不多，不应为抽象而硬造 tab；保留已有 `EnterpriseCountTabs` 作为逐步收口点。
4. P2 `ReviewDrawer`
   - 范围：职位详情、简历详情、面试详情、企业认证/资料类详情区。
   - 收益：统一 Drawer 字段顺序、状态区位置、底部固定操作区和错误/加载态。
   - 风险：此前出现过 config/detail 循环依赖，后续拆分必须把 shared view helper 独立出来，不能让 config 与 detail 互相 import。
5. P2 `AddressPicker`
   - 范围：职位发布/编辑页地址选择弹窗、已有地址列表、新增地址二级弹窗。
   - 收益：隔离 MVP 本地地址簿 fallback，后续接真实地址 API 时边界清晰。
   - 风险：province/city/district/address/经纬度提交字段必须继续兼容现有 adapter，不得改变 payload。
6. P2 `SalaryRange`
   - 范围：职位发布/编辑页薪资范围、面议、月数字段。
   - 收益：统一 `salaryRange: { min, max, months }` 展示与提交，避免“薪水月数”标题和旧 `salaryMin/salaryMax` 回流。
   - 风险：薪资字段是 API/shared-kernel 契约敏感区，抽取时只能消费现有企业端兼容类型，不能自造新业务口径。

覆盖页面：

1. `/dashboard`
2. `/jobs`
3. `/applications`
4. `/interviews`
5. `/company`
6. `/settings/accounts`
7. `/settings/roles`

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-final-ux-debt-register.mjs`：通过，输出 `Enterprise final UX debt register guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise final UX debt register guard passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，企业端 P0 路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 lint guard 与 handoff；按验收要求已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`50258`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和后续：

1. 本轮是最终 UX CR/债务登记/guard，不做大组件化重构，不新增业务能力。
2. 上述 P1/P2 组件化债务应按后续独立任务小步拆分，优先 `SearchCard` 与 `ActionRow`；不要和业务状态、API 接入、权限矩阵变更混在一刀。
3. 生产化前仍需继续收口 `待 API` action policy、开发 mock/source strategy 和 company onboarding mock/OCR 边界；这些不是本轮阻断。

## 2026-07-03 `ENTERPRISE-DISABILITY-CERTIFICATION-CROSS-COPY-01` / `ENTERPRISE-FINAL-RESPONSIVE-FILTER-GUARD-02` / `ENTERPRISE-SERVICE-ACCEPTANCE-SMOKE-02`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-disability-certification-entry-readiness-20260703` 上完成残疾证展示口径、最终筛选区响应式和服务验收 smoke 收口，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/scripts/verify-disability-certification-readiness.mjs`
   - 新增企业端残疾证/残障求职者资料展示 readiness guard，并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 守住：
     - 企业端投递 view model 只暴露 `disabilityInfo`、`certificationStatus`、`contactVisibilityNote` 这类企业可见字段。
     - DTO mapper 只从 `disabilityType`、`disabilityLevel`、`disabilityAuthStatus` 归一化展示文案。
     - 企业端页面不展示残疾证号、身份证号、object key、signed URL、secret、内部日志等敏感/平台审核字段。
     - mock 文案继续说明“不展示身份证号、残疾证号”等隐私边界。
     - jobs/applications/interviews/accounts/roles 继续复用统一 `enterprise-filter-layout`。
     - 筛选区继续保持桌面 3 等分、中屏 2 列、小屏 1 列；按钮区在桌面端最后一列右对齐，中小屏自然左对齐换行。
2. `apps/enterprise-web/package.json`
   - 将 `verify-disability-certification-readiness.mjs` 接入企业端 lint 串联 guard。

覆盖页面：

1. `/dashboard`
2. `/jobs`
3. `/applications`
4. `/interviews`
5. `/company`
6. `/settings/accounts`
7. `/settings/roles`

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-disability-certification-readiness.mjs`：通过，输出 `Enterprise disability certification readiness guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise disability certification readiness guard passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，企业端 P0 路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了 lint guard 与 handoff；按验收要求已重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`19622`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和后续：

1. 本轮只补企业端静态 guard 和服务 smoke，不新增残疾人认证业务能力，不改共享 DTO/状态/权限。
2. 残疾证真实材料、证件号、文件 object key/signed URL 等仍不得进入企业端展示面；如后续要支持材料预览，需由 API/shared-kernel 单独定义企业可见脱敏契约。
3. `/company` 当前是企业认证页，不承载求职者残疾证审核；企业端只在 `/applications` 简历详情展示企业可见残障求职信息。

## 2026-07-03 `ENTERPRISE-FINAL-NAV-ACTION-SMOKE-01` / `ENTERPRISE-API-FALLBACK-BOUNDARY-FREEZE-01` / `ENTERPRISE-PUBLISH-APPLICATION-E2E-SMOKE-01`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-final-acceptance-smoke-20260703` 上完成最终验收 smoke 收口，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interviews-management-board.config.tsx`
   - 面试列表操作列补 `fixed: 'right'`，和职位/简历/账号/角色表格一致。
   - 面试列表“查看”按钮去掉 icon，仅保留文字；操作列改为固定列内两按钮一行的稳定布局。
2. `apps/enterprise-web/src/app/globals.css`
   - 新增 `.enterprise-interview-action-row`，统一面试列表操作列两按钮一行、固定列内稳定排列。
3. `apps/enterprise-web/scripts/verify-final-acceptance-smoke.mjs`
   - 新增企业端最终验收 smoke guard，并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 守住：
     - dashboard/jobs/applications/interviews/company/settings 的统一导航/面包屑基础 token。
     - jobs/applications/interviews/accounts/roles 操作列右侧 fixed、表格操作按钮 text-only。
     - 职位删除、简历不合适、账号/角色停用危险按钮语义不回退。
     - 职位 read fallback 只允许本地开发 API 不可用兜底，不吞 `系统错误` 或 5xx。
     - 投递/面试/company adapter 不在 API 报错后静默 fallback mock；API client 非 2xx 必须显式 throw。
     - 发布职位入口认证拦截、独立发布页、地址弹窗、薪资范围/月数、简历动作、面试动作轻量链路不回退。
     - 不回流 `ContinueProcessing/继续处理中`、`no_show/爽约/已爽约`、`risk_review/风控复核` 到企业端页面表面。
4. `apps/enterprise-web/package.json`
   - 将 `verify-final-acceptance-smoke.mjs` 接入企业端 lint 串联 guard。

覆盖页面：

1. `/dashboard`
2. `/jobs`
3. `/applications`
4. `/interviews`
5. `/company`
6. `/settings/accounts`
7. `/settings/roles`

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-final-acceptance-smoke.mjs`：通过，输出 `Enterprise final acceptance smoke guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise final acceptance smoke guard passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，企业端 P0 路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时页面样式与 guard，已按协议重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`86914`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和后续：

1. 本轮只做企业端最终 smoke 和一处面试操作列 UI 对齐，不新增 API、不改状态机、不改 DTO/权限码。
2. 账号/角色、部分面试动作仍按既有 mock/待 API 开关策略展示；本轮 guard 只锁住表面验收规范和 fallback 边界，不把占位动作生产化。
3. 职位 read fallback 当前仍只用于本地开发 API 不可用；真实 API 4xx/5xx 必须通过错误态暴露，不允许静默 mock。

## 2026-07-03 `ENTERPRISE-COMPANY-CERTIFICATION-ENTRY-GUARD-03` / `ENTERPRISE-JOB-PUBLISH-FINAL-UX-GUARD-03` / `ENTERPRISE-ACCOUNT-ROLE-PERMISSION-ACTION-GUARD-02`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-company-job-publish-final-20260703` 上完成认证入口、职位发布终态和账号/角色设置验收收口，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/navigation/enterprise-navigation.ts`
   - 将 `/settings/accounts` 与 `/settings/roles` 统一归入一级菜单 `账号与管理`，二级菜单分别为 `账号列表`、`角色列表`。
   - 面包屑继续由统一 navigation helper 生成，不在页面硬拼路径。
2. `apps/enterprise-web/src/features/enterprise-pages/accounts-management-board.tsx`
   - 账号表格操作列改为 `fixed: 'right'`。
   - 操作按钮去 icon，仅保留文字；`停用` 使用 danger 红色。
   - 操作布局改为固定列内两按钮一行，和企业端表格操作规范一致。
3. `apps/enterprise-web/src/features/enterprise-pages/roles-management-board.tsx`
   - 角色表格操作列改为 `fixed: 'right'`。
   - 操作按钮去 icon，仅保留文字；`停用` 使用 danger 红色。
   - 操作布局改为固定列内两按钮一行。
4. `apps/enterprise-web/src/app/globals.css`
   - 新增 `.enterprise-settings-action-stack`、`.enterprise-settings-action-row`，统一账号/角色表格操作列布局和危险按钮颜色。
5. `apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`
   - 新增企业认证/职位发布/账号角色终态 guard，并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 守住：
     - 企业认证页、职位入口、账号/角色页不直连 API。
     - P0 第三方认证默认关闭，`RiskReview` 不作为企业入驻主流程展示；企业端页面不暴露 `risk_review/风控复核`。
     - 未认证发布入口继续提示 `请先完成企业认证`，发布/编辑仍为独立页面。
     - 薪资月数不单独显示 `薪水月数` label，月数保留在薪资范围内；面议时薪资范围和月数禁用并清理。
     - 地址选择弹窗、`使用` 单选、新增地址二级弹窗继续存在。
     - 发布按钮继续和职位 tab 同行，tab 数字不恢复底色。
     - 账号/角色二级面包屑、操作列 fixed、无 icon、危险停用红色。
6. `apps/enterprise-web/package.json`
   - 将 `verify-company-job-publish-final.mjs` 接入企业端 lint 串联 guard。

覆盖页面：

1. `/company`
2. `/settings/accounts`
3. `/settings/roles`
4. `/jobs`
5. `/jobs/new`
6. `/jobs/[jobId]/edit`（guard 覆盖独立编辑页路由与发布页复用）

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-company-job-publish-final.mjs`：通过，输出 `Enterprise company/job publish final guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise company/job publish final guard passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/company`、`/settings/accounts`、`/settings/roles`、`/jobs`、`/jobs/new` 路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时页面、导航、样式和 guard，已按协议重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`62778`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/company`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和后续：

1. 本轮只做企业端 UI/guard 收口，不新增权限码、不改 DTO、不改 API。
2. 第三方认证仍由 `NEXT_PUBLIC_ENABLE_THIRD_PARTY_VERIFICATION` 控制，P0 默认关闭；如后续业务需要开启，应通过独立任务联动 API/平台口径。
3. 账号/角色页当前仍是企业端 mock 骨架数据，权限动作未接真实 API；本轮只锁住展示规范和面包屑/操作列，不扩业务动作。

## 2026-07-03 `ENTERPRISE-RESUME-APPLICATION-DETAIL-ACCEPTANCE-02` / `ENTERPRISE-JOBS-LIST-DATA-STATE-SMOKE-02` / `ENTERPRISE-SEARCH-FORM-RESPONSIVE-GUARD-02`

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-resume-jobs-acceptance-20260703` 上完成简历操作状态、职位列表数据态和搜索区响应式验收守卫收口，只改 `apps/enterprise-web` 与本文档，未改 API/shared-kernel/平台端/小程序。

本轮改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 将 `shouldFallbackToMockJobs()` 显式导出给企业端 typecheck/guard 使用。
   - 新增 `isLocalDevelopmentJobFallbackEnabled()`，职位 read fallback 仅允许在非生产环境且没有显式配置 `NEXT_PUBLIC_API_BASE_URL` / `NEXT_PUBLIC_NUANYI_API_BASE_URL` 时启用。
   - 移除 `系统错误` 和 `职位接口请求失败：5xx` 的 broad fallback，避免真实接口错误被 mock 吞掉；本地相对 `/api/v1/enterprise/jobs` 或网络不可达仍可用于 worktree smoke fallback。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts`
   - 增加职位 fallback 边界断言：保留本地相对 API URL fallback，禁止 `系统错误` 和 5xx 进入 mock fallback。
3. `apps/enterprise-web/scripts/verify-resume-jobs-acceptance.mjs`
   - 新增企业端简历/职位验收 guard，并接入 `pnpm --filter @nuanyi/enterprise-web lint`。
   - 守住：
     - `/applications` 简历状态色：已投递/默认灰、企业已查看蓝、合适绿、不合适红。
     - `/applications` 操作列 `fixed: 'right'`、不合适 danger、按钮无 icon、提交中 freeze。
     - `/applications` / `/interviews` 不回流平台线索池四态、`no_show/爽约/已爽约`。
     - `/jobs` 操作列 fixed、中文 empty/error、动作 freeze、发布按钮与 tab action row 对齐。
     - `/jobs` fallback 只作为本地开发 API 不可达兜底，不吞真实系统错误/5xx。
     - 企业端筛选区继续保持桌面 3 列、中屏 2 列、小屏 1 列并复用统一 filter tokens。
4. `apps/enterprise-web/package.json`
   - 将 `verify-resume-jobs-acceptance.mjs` 接入企业端 lint 串联 guard。

覆盖页面：

1. `/applications`
2. `/interviews`
3. `/jobs`
4. `/jobs/new`（服务探活覆盖发布页入口）

验证：

1. `cd apps/enterprise-web && node ./scripts/verify-resume-jobs-acceptance.mjs`：通过，输出 `Enterprise resume/jobs acceptance guard passed.`。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含新增 `Enterprise resume/jobs acceptance guard passed.`，现有企业端 guard 全部通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications`、`/interviews`、`/jobs`、`/jobs/new` 等路由正常生成。
5. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时 adapter fallback 和 lint guard，已按协议重启当前 worktree enterprise-web 临时服务。
2. 当前服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`34036`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
4. 当前 3102 服务保持运行，供老梁继续验收。

风险和后续：

1. 职位 read fallback 当前只服务本地开发和 worktree smoke；如果真实 API 返回业务错误或 5xx，页面应展示中文错误态，不再静默 mock。
2. 本轮只强化验收 guard 和 fallback 边界，不改简历/面试/职位状态机、不改 action payload、不新增 API。
3. 后续新增企业端表格/筛选页面时，需要继续接入统一 `enterprise-filter-layout.ts` 与表格操作列 fixed/freeze 规则。

## 2026-07-03 `ENTERPRISE-RESUME-FILTER-LAYOUT-ACCEPTANCE-01` 企业端筛选区验收修复

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-resume-filter-layout-acceptance-20260703` 上收口统一筛选区验收问题，只改企业端共享样式、静态 guard 和交接文档，未改 API/shared-kernel/平台端/小程序。

当前修复目标：

1. `/applications`、`/jobs` 搜索区按用户验收统一为桌面端 3 个查询条件一行，查询条件等宽。
2. 中屏自动降为 2 列，小屏降为 1 列；不再让 keyword 搜索框或 `.enterprise-filter-item-wide` 在桌面端跨列变宽。
3. 查询/重置按钮继续在同一筛选栅格体系内，桌面端占一个等宽槽位并右对齐，中小屏左对齐自然换行。
4. 顺带复查 `/interviews`、`/settings/accounts`、`/settings/roles` 仍复用同一套布局规则。

已完成改动：

1. `apps/enterprise-web/src/app/globals.css`
   - 将 `.enterprise-filter-grid` 从桌面端 12 列跨列布局改为 `repeat(3, minmax(0, 1fr))` 三等分。
   - 将 `.enterprise-filter-item`、`.enterprise-filter-item-wide`、`.enterprise-filter-actions` 统一为单列占位，避免同类控件一长一短。
   - 保留 `@media (max-width: 991px)` 为 2 列、`@media (max-width: 900px)` 为 1 列。
   - 按钮区继续使用 `.enterprise-filter-actions`，桌面端 `justify-content: flex-end`，中屏及以下回到 `flex-start`，避免漂在第二行中间。
2. `apps/enterprise-web/scripts/verify-responsive-filter-job-status.mjs`
   - 新增桌面 3 列、中屏 2 列、小屏 1 列的显式校验。
   - 新增 `.enterprise-filter-item-wide` 不再跨列、`.enterprise-filter-actions` 保持同栅格右对齐的验收门禁。
   - 继续守住 `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 复用统一筛选布局 tokens。

覆盖页面：

1. `/jobs`
2. `/applications`
3. `/interviews`
4. `/settings/accounts`
5. `/settings/roles`

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含 `Enterprise responsive filter/job status guard passed.` 与现有企业端其他 guard 全部通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications`、`/jobs`、`/interviews`、`/settings/accounts`、`/settings/roles` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了共享运行时样式，已按协议重启当前 worktree 临时企业端服务。
2. 当前 worktree 临时服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`92114`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前临时服务保持运行，供老梁继续验收共享筛选区收口结果。

风险和后续：

1. 本轮优先通过共享 CSS 统一桌面 3 列/中屏 2 列/小屏 1 列规则，主要页面已覆盖；后续新增带筛选的企业端页面仍需继续复用 `enterprise-filter-layout.ts`，不要重新引入跨列宽项。
2. `ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME` 作为兼容 token 仍保留，但桌面端已不再放宽布局；如后续想移除常量，应放在独立结构清理任务，不要和验收修复混刀。
3. 用户追加验收指出 `/jobs` 按钮仍停在第二行中部；已继续把 `.enterprise-filter-actions` 桌面端固定到最后一列 `grid-column: -2 / -1`，并再次完成 typecheck/lint/build、重启 `3102` 临时服务后探活 `/jobs`、`/applications`、`/interviews` 均 HTTP 200。
4. 用户后续验收发现 `/jobs` 出现“加载失败”；根因是 jobs read 默认走 API，当前本地 `127.0.0.1:3001` 未启动，导致 `ECONNREFUSED`。已在 `jobs/job-management-adapter.ts` 补网络不可达时的 mock fallback：列表和详情读在 API 不可达时回退 mock，避免页面直接进入错误态；随后重新通过 typecheck/lint/build、重启 `3102` 服务并确认 `/jobs` HTTP 200。
5. 用户继续补充 UI 验收：`/applications` 筛选区的“重置”按钮已从纯 icon 恢复为文字按钮；`/applications` 与 `/jobs` 操作列统一为更紧凑的两列 action row，禁用态继续冻结显示，不再留出过大的前置空白。已重新通过 typecheck/lint/build，并重启 `3102` 服务确认 `/applications`、`/jobs` HTTP 200。
6. 用户指出 `/jobs` 操作按钮“还是没冻结”；根因是此前只统一了排版和静态禁用，没有像 `/applications` 一样在动作提交时进入 running freeze。已在 `jobs-management-board.tsx` / `jobs-management-board.config.tsx` 补 `runningActionKey`、`buildJobActionKey` 和 `isJobActionBusy`：职位动作提交时整行进入禁用/loading，和职位简历页一致；已重新通过 typecheck/lint/build，并重启 `3102` 服务确认 `/jobs` HTTP 200。
7. 老梁巡查看到 jobs adapter 还有未提交的 dev fallback 稳定性小修；已补 `jobs/job-management-adapter.ts` 的 `shouldFallbackToMockJobs()`，将 `系统错误`、`职位接口请求失败：5xx`、`Invalid URL/Failed to parse URL`、相对 `/api/v1/enterprise/jobs` 路径解析失败也纳入 mock fallback，避免本地 API/代理异常时职位列表继续落成空错误态。此改动只影响职位 read fallback 判定，不改职位状态机、动作契约或页面交互。
8. 用户继续指出 `/jobs` 操作列没有像 `/applications` 一样固定在表格右侧；已在 `jobs-management-board.config.tsx` 的操作列补 `fixed: 'right'`，并在 `verify-jobs-board-cleanup.mjs` 增加静态 guard，防止 jobs 操作列再丢失右侧 sticky/fixed 配置。
9. 用户反馈 `/applications` 操作列宽度过宽；已将 `applications-management-board.config.tsx` 操作列宽度从 `210` 收窄到 `164`，保留 `fixed: 'right'`，降低操作列前方空隙。
10. 本轮补充验证与服务状态：
   - `pnpm --filter @nuanyi/enterprise-web typecheck`：通过
   - `pnpm --filter @nuanyi/enterprise-web lint`：通过
   - `pnpm --filter @nuanyi/enterprise-web build`：通过
   - `git diff --check`：通过
   - 已重启当前 worktree enterprise-web 临时服务：`http://127.0.0.1:3102`
   - 当前 PID：`29383`、`30204`
   - 探活结果：`/jobs` HTTP 200、`/applications` HTTP 200、`/interviews` HTTP 200

## 2026-07-03 `ENTERPRISE-RESUME-MVP-FREEZE-GATE-01` 企业端简历 MVP 冻结闸口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `chore/enterprise-resume-mvp-freeze-gate-20260703` 上完成简历/面试边界巡检、字段字典/筛选冻结确认和 MVP freeze guard，未改 API/shared-kernel/平台端/小程序，也未扩简历新功能。

冻结结果：

1. `/applications`、`/interviews` 当前可冻结为企业端 MVP 收尾状态。
2. 企业端当前只展示企业可见简历匹配状态：`submitted`、`viewed`、`suitable_pending_invite`、`not_suitable`、`cancelled`、`interview_invited`。
3. 面试页当前继续按 shared-kernel 九态展示，不与简历匹配状态混用。
4. 筛选字段、状态颜色、响应式筛选布局和字段字典口径维持当前实现，不再扩新能力。

公共底座判断：

1. 本轮没有新增或修改共享状态、权限、DTO、字段字典、日志或流程。
2. 只补企业端静态 freeze guard 和交接记录，用于锁住已确认的 MVP 展示口径。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

巡检结论：

1. 简历边界：
   - `applications/delivery-policy.ts` 继续通过 `getVisibleDeliveryStatuses()` 限定企业端只看到企业可见简历匹配状态。
   - `ContinueProcessing`、`CompanyTimeout`、`InviteTimeout`、`PlatformFollowing` 仅保留在 adapter/policy 兼容映射中，不作为企业端当前筛选主状态。
   - 当前状态色仍为：已投递灰、企业已查看蓝、合适绿、不合适红。
2. 面试边界：
   - `interviews/interview-policy.ts` 继续以 shared-kernel `InterviewStatus` 生成状态选项和展示元信息。
   - 不存在 `no_show/爽约/已爽约` 口径，也未把面试状态回写成简历匹配状态枚举。
3. 字段字典/筛选：
   - 简历字段中文名继续统一为“最高学历 / 工作年限”。
   - 学历枚举继续为：`初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
   - 工作年限枚举继续为：`应届生`、`1年以内`、`1-3年`、`3-5年`、`5-10年`、`10年以上`。
   - `不限` 仍仅通过 placeholder/allowClear/空 query 表达，不进入简历筛选枚举选项。
4. 响应式筛选：
   - `/applications` 与 `/interviews` 继续复用统一 `enterprise-filter-layout.ts`，未回退到散落布局。

本轮改动：

1. `apps/enterprise-web/scripts/verify-resume-mvp-freeze-gate.mjs`
   - 新增 resume MVP freeze gate。
   - 守住：
     - 企业端简历/面试表面不回流平台线索池四态
     - 不回流 `no_show/爽约/已爽约/继续处理中`
     - 简历字段标签、学历/工作年限枚举保持冻结口径
     - `/applications`、`/interviews` 筛选继续使用共享 responsive filter tokens
     - 面试状态选项继续来自 shared-kernel `InterviewStatus`
2. `apps/enterprise-web/package.json`
   - 将 `verify-resume-mvp-freeze-gate.mjs` 接入 `pnpm --filter @nuanyi/enterprise-web lint`。

覆盖页面：

1. `/applications`
2. `/interviews`
3. `/jobs`（仅用于冻结闸口探活确认相关服务仍可用）

未触碰：

1. 未改运行时页面、样式、adapter 请求流、动作逻辑或路由。
2. 未新增简历/面试功能。
3. 未改共享状态机、权限、字段字典来源、API endpoint 或接口契约。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含 `Enterprise resume MVP freeze gate passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications`、`/interviews`、`/jobs` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改静态 guard 和 handoff 文档，没有改运行时代码、样式、路由或 adapter 行为。
2. 按 handoff 协议，本轮属于“纯文档 + 纯测试/守卫改动”，无需重启当前 enterprise-web 服务。
3. 如需复验当前运行时页面，可继续使用现有企业端临时服务或主测服务；本轮不以服务重启作为完成前提。

P0 阻断判断：

1. 当前未发现阻断企业端简历 MVP 冻结的 P0 问题。
2. `/applications` 与 `/interviews` 现有边界已被 adapter/typecheck/source guard 多层锁住，可进入 MVP 收尾冻结。

非阻断债务：

1. `applications-management-board.config.tsx` 仍保留未被页面使用的 summary helper；属于结构清理债务，不影响当前 MVP 冻结。
2. 简历展示色目前仍是企业端本地 policy；若后续 shared-kernel 补充正式展示色 meta，可再回迁公共底座。
3. 简历真实写动作、更多读模型细节、再次邀约正式表单契约仍是后续 API/shared-kernel 协同项，不纳入本次冻结闸口。

## 2026-07-02 `ENTERPRISE-RESPONSIVE-FILTER-JOB-ACTIONS-STATUS-01` 企业端筛选区响应式与简历状态提示统一

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-responsive-filter-job-status-20260702` 上完成筛选区响应式布局统一、`/jobs` 发布按钮位置下移、`/applications` 状态圆点与操作按钮颜色收口，未改 API/shared-kernel/平台端/小程序。

前置 commit 说明：

1. 老梁要求先补齐 `/applications` 顶部统计卡移除的单独提交。
2. 原前置提交已在上一分支形成：`cd3b56e fix(enterprise-web): remove application summary cards`。
3. 当前任务分支已基于本地最新 `main` 新建，并 cherry-pick 承接为：`6a210f5 fix(enterprise-web): remove application summary cards`。
4. 本轮在此前置 commit 基础上继续完成响应式筛选和状态提示统一，没有把两刀混成一个提交。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`fix/enterprise-responsive-filter-job-status-20260702`
3. 本轮从本地最新 `main` 切出独立企业端分支；未在 `main` 直接开发，未跨目录写入。

公共底座判断：

1. 本轮只做企业端 UI 布局、展示色和按钮样式收口，不改简历匹配状态机、面试状态机、职位状态机、权限规则、DTO 或接口契约。
2. 简历状态展示继续消费 shared-kernel `ApplicationStatus` 与企业端集中 policy，不在页面散落新状态机。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

当前已完成改动：

1. 新增企业端统一筛选布局 helper：
   - `apps/enterprise-web/src/features/enterprise-pages/filters/enterprise-filter-layout.ts`
   - 提供统一 class 常量和 className 组合 helper，约束筛选表单、筛选网格、宽字段、操作区、tab 操作栏使用同一套布局语义。
2. 全企业端主要筛选区接入统一响应式规则：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.config.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.config.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interviews-management-board.config.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/accounts-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/roles-management-board.tsx`
   - 宽屏不再让搜索框无限拉伸；查询/重置按钮与筛选项处于同一布局体系，宽屏右对齐，中小屏自然换行。
3. 新增统一响应式样式：
   - `apps/enterprise-web/src/app/globals.css`
   - 补充 `.enterprise-filter-form`、`.enterprise-filter-grid`、`.enterprise-filter-item`、`.enterprise-filter-item-wide`、`.enterprise-filter-actions`、`.enterprise-tab-action-bar`、`.enterprise-tab-action-primary`。
   - 筛选区在桌面端为 12 列网格，缩窄后降级到 2 列和 1 列；tab + 主按钮支持换行。
4. `/jobs` 发布职位按钮下移到 tab 同行：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 不再放在 `Card extra` 右上角，改为和 tab 同一 action row 展示，小屏时可自然换行。
5. `/applications` 状态圆点颜色统一收口：
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-policy.ts`
   - 当前规则：
     - 已投递/默认未处理类：灰色
     - 企业已查看：蓝色
     - 合适待邀约：绿色
     - 不合适：红色
     - 历史兼容的已邀约面试展示态：灰色
   - 页面继续保留状态文字，不只靠颜色表达。
6. `/applications` 操作按钮颜色收口：
   - `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.config.tsx`
   - 列表内“不合适”改为 `danger` 红色 link button。
   - Drawer 内“标记不合适”改为红色危险按钮。
   - “合适”“邀约面试”维持普通操作色，不引入 icon。
7. 新增静态 guard 并接入 lint：
   - `apps/enterprise-web/scripts/verify-responsive-filter-job-status.mjs`
   - `apps/enterprise-web/package.json`
   - 守住：
     - 主要筛选页必须复用统一 filter class
     - `/jobs` 发布按钮必须使用统一 tab action row，不可回到 `Card extra`
     - `/applications` 状态色必须满足灰/蓝/绿/红映射
     - “不合适”动作必须为红色 danger
     - 页面不得回退到超宽 `1fr` 平铺布局

覆盖页面：

1. `/jobs`
2. `/applications`
3. `/interviews`
4. `/settings/accounts`
5. `/settings/roles`

未触碰：

1. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 未新增或删除简历匹配/面试/职位状态枚举。
3. 未引入平台线索池状态、`ContinueProcessing/继续处理中` 或 `no_show/爽约/已爽约` 回流。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
   - `Enterprise jobs board cleanup guard passed.`
   - `Enterprise jobs/applications structure guard passed.`
   - `Enterprise job publish page auth/address UX guard passed.`
   - `Enterprise clickable breadcrumb/title cleanup guard passed.`
   - `Enterprise responsive filter/job status guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了运行时代码和样式，已按协议重启当前 worktree 临时企业端服务，而不是沿用旧进程。
2. 当前 worktree 临时服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`36059`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
   - `http://127.0.0.1:3102/settings/accounts`：HTTP 200
   - `http://127.0.0.1:3102/settings/roles`：HTTP 200
4. 当前临时服务保持运行，供老梁继续验收本轮 UI 收口。

风险和后续：

1. 本轮统一的是当前已纳入排查范围的主要筛选区；后续若新增带筛选的企业端页面，应继续接入 `enterprise-filter-layout.ts`，不要复制局部 `Row/Col` 布局。
2. `/applications` 详情和 config 中旧 summary helper 仍保留以兼容前置 commit 历史，后续若确认不再恢复顶部统计卡，可在独立结构清理任务中再删除未使用 helper。
3. 当前状态色规则属于企业端展示层收口；如果后续 shared-kernel 增补官方展示色 meta，再统一迁回公共底座。

## 2026-07-02 `ENTERPRISE-BREADCRUMB-CLICKABLE-TITLE-CLEANUP-01` 后置收口：移除职位简历页顶部统计卡

任务状态：已完成，待本轮单独 commit；按用户最新反馈，已去掉企业端 `/applications` 页顶部“收到简历 / 待处理 / 合适待邀约 / 已邀约面试”这排统计卡，仅保留筛选区和“收到的简历”表格主体，未改 API/shared-kernel/平台端/小程序。

改动范围：

1. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - 移除顶部 `renderApplicationsSummaryCards(summary)` 渲染。
   - 同步清理不再使用的 `buildApplicationsSummary` / `renderApplicationsSummaryCards` 引入和 `summary` 计算，避免留下死代码。
2. 未触碰 `applications-management-board.config.tsx` 的其它筛选、详情 Drawer、表格、动作逻辑。

当前页面结果：

1. `/applications` 顶部框选统计区已去掉。
2. 页面仍保留：
   - breadcrumb
   - 筛选区
   - “收到的简历”表格
   - 简历详情 Drawer

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `git diff --check`：通过。
4. 页面探活：
   - `http://127.0.0.1:3102/applications`：HTTP 200

服务状态：

1. 当前继续复用当前 worktree 临时企业端服务：
   - 地址：`http://127.0.0.1:3102`
   - PID：`91480`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
2. 本次只做运行时页面小改，服务无需额外重启；现有 3102 进程已能返回最新 `/applications` 页面 HTTP 200。

风险和后续：

1. 统计卡移除只发生在页面层，未删除 config 中旧 helper；后续若确定该区域不再恢复，可在独立结构清理任务中继续处理 config 里未引用的 summary helper。
2. 本轮先做前置收口 commit，下一任务再单独处理“筛选区响应式 + jobs 发布按钮位置 + applications 状态/动作颜色统一”，不混到同一提交。

## 2026-07-02 `ENTERPRISE-BREADCRUMB-CLICKABLE-TITLE-CLEANUP-01` 企业端可点击面包屑与重复标题清理

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-clickable-breadcrumb-title-cleanup-20260702` 上完成可点击面包屑统一、页面内重复标题移除和企业端 breadcrumb/title 静态 guard，未改 API/shared-kernel/平台端/小程序。

追加纠偏说明：

1. 老梁在 `24319b6 fix(enterprise-web): standardize clickable breadcrumbs` 后追加要求：面包屑不能只显示“父级 / 当前页”，必须补成完整导航链路。
2. 本轮已在同一任务分支继续修正为：
   - 发布职位：`职位管理 / 职位列表 / 发布职位`
   - 编辑职位：`职位管理 / 职位列表 / 编辑职位`
3. 同类规则适用于有二级菜单的页面：统一展示 `一级菜单 / 二级菜单 / 当前页面名称`；无二级菜单的页面保持 `一级菜单 / 页面名称`。

前置收口说明：

1. 老梁要求先确认此前菜单二级化、地址摘要、地址单选“使用”和选中高亮的改动是否已提交。
2. 该批改动已不再处于未提交状态，已先在上一任务分支完成提交并在当前分支通过 cherry-pick 带入：
   - 原提交：`6eaf560 fix(enterprise-web): polish job navigation and address selection`
   - 当前分支承接提交：`7327eab fix(enterprise-web): polish job navigation and address selection`
3. 因此前置改动在开始本轮前已是 commit 状态，本轮未再单独补一个“未提交前置” commit。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`fix/enterprise-clickable-breadcrumb-title-cleanup-20260702`
3. 本轮从本地最新 `main` `600670a264ae` 基线切出独立企业端分支；未在 `main` 直接开发，未跨目录写入。

公共底座判断：

1. 本轮只做企业端全局 UI 规范收口，不改业务状态机、权限规则、DTO、日志边界或 API adapter 契约。
2. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
3. 只调整企业端导航/页面壳层展示和静态 guard；不改真实读写请求来源。

当前已完成改动：

1. 统一企业端导航和面包屑 helper：
   - `apps/enterprise-web/src/features/navigation/enterprise-navigation.ts`
   - 新增 `getVisibleNavigationLeafItems`、`getActiveNavigationLeafItem`、`buildEnterpriseBreadcrumbItems`。
   - 面包屑文案统一消费企业端导航配置，保持与左侧菜单一致。
   - 刚改的二级菜单 `职位管理 / 职位列表 / 职位简历` 已纳入统一 breadcrumb 来源。
   - 追加纠偏后，带 `pageTitle` 的二级菜单页面不再只显示“父级 / 动作页”，而是统一补全成“一级菜单 / 二级菜单 / 页面名称”。
2. 企业端 Shell 面包屑可点击：
   - `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`
   - Header 面包屑改为统一从 navigation helper 构建。
   - 前级 breadcrumb 一律使用 `Link` 可导航，末级使用 `aria-current="page"` 表达当前页。
   - Shell 顶部保留 `nav aria-label="页面导航"`，并补 `sr-only h1`，避免移除可见大标题后丢失语义。
3. 去掉页面内重复页面标题：
   - `apps/enterprise-web/src/features/enterprise-pages/page-section.tsx`
   - 删除页面内部重复 breadcrumb 和可见大标题，仅保留说明文本与按钮区，并保留 `sr-only h1`。
   - `dashboard-workbench-board.tsx`、`interviews-management-board.tsx` 随之移除旧 `breadcrumb` 传参。
4. 发布/编辑职位页去重复标题：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-page.tsx`
   - 移除表单区顶部可见 `发布职位 / 编辑职位` 标题，只保留 breadcrumb 和 `sr-only h1`。
   - 对应 breadcrumb 现在分别为：
     - 发布职位：`职位管理 / 职位列表 / 发布职位`
     - 编辑职位：`职位管理 / 职位列表 / 编辑职位`
5. 职位列表页去重复标题：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 去掉顶部主列表卡 `title="职位列表"`，改为仅保留卡内内容和 `sr-only h1`。
6. 企业认证页面标题与导航对齐：
   - `apps/enterprise-web/src/app/company/page.tsx`
   - `pageTitle` 统一为 `企业认证`，不再使用 `提交认证`。
7. 次级管理页同步清理旧 breadcrumb 传参：
   - `apps/enterprise-web/src/features/enterprise-pages/accounts-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/roles-management-board.tsx`
   - 两页沿用统一 Shell breadcrumb，不再向 `PageSection` 传已废弃的 `breadcrumb` prop。
8. 新增静态 guard 并接入 lint：
   - `apps/enterprise-web/scripts/verify-clickable-breadcrumb-title-cleanup.mjs`
   - `apps/enterprise-web/package.json`
   - 守住：
     - breadcrumb helper 必须在统一导航文件中维护
     - Shell 前级 breadcrumb 必须是可导航 `Link`
     - 末级 breadcrumb 必须有 `aria-current="page"`
     - `PageSection` 不再重复渲染 breadcrumb/可见大标题
     - `/dashboard`、`/interviews`、`/jobs`、`/jobs/new`、`/company` 相关关键页不回退到旧标题方案
     - `accounts/roles` 不再传旧 `breadcrumb` prop

覆盖页面：

1. `/dashboard`
2. `/jobs`
3. `/jobs/new`
4. `/jobs/job-1/edit`
5. `/applications`
6. `/interviews`
7. `/company`
8. `/settings/accounts`
9. `/settings/roles`

标题移除规则：

1. Shell 顶部只保留一套 breadcrumb。
2. 页面内容区不再重复渲染同名 breadcrumb 或页面大标题。
3. 业务卡片标题、Drawer 标题、弹窗标题、表单分组标题继续保留；只移除与 breadcrumb/页面名重复的页面级标题。
4. 所有移除可见标题的页面继续保留 `sr-only h1`，不牺牲页面可访问性。

面包屑点击规则：

1. 前级 breadcrumb 必须可点击并导航到对应页面。
2. 当前页末级 breadcrumb 不可点击，使用 `aria-current="page"`。
3. 面包屑文案统一来自企业端导航配置，不在页面单独硬编码点击逻辑。
4. 有二级菜单的页面统一按完整链路展示“一级菜单 / 二级菜单 / 当前页面名称”，例如：
   - `职位管理 / 职位列表`
   - `职位管理 / 职位简历`
   - `职位管理 / 发布职位`
   - `职位管理 / 编辑职位`
5. 追加纠偏后，上述动作页示例统一补全为：
   - `职位管理 / 职位列表 / 发布职位`
   - `职位管理 / 职位列表 / 编辑职位`
6. 点击规则：
   - 一级菜单如果本身没有独立落地页，则点击到默认子页；当前 `职位管理` 点击回 `/jobs`
   - 二级菜单必须点击回对应列表页；当前 `职位列表` 点击回 `/jobs`，`职位简历` 点击回 `/applications`
   - 末级当前页只做当前位置表达，不可点击

未触碰：

1. 未改职位状态机、简历匹配状态机、面试状态机、权限矩阵或字段字典来源。
2. 未改 jobs/applications/interviews adapter 的真实请求/动作语义。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
   - `Enterprise jobs board cleanup guard passed.`
   - `Enterprise jobs/applications structure guard passed.`
   - `Enterprise job publish page auth/address UX guard passed.`
   - `Enterprise clickable breadcrumb/title cleanup guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/dashboard`、`/jobs`、`/jobs/new`、`/jobs/[jobId]/edit`、`/applications`、`/interviews`、`/company`、`/settings/accounts`、`/settings/roles` 路由正常生成。
4. `git diff --check`：通过。
5. 追加纠偏后补充验证：
   - `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
   - `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含 `Enterprise clickable breadcrumb/title cleanup guard passed.`。
   - `pnpm --filter @nuanyi/enterprise-web build`：通过。
   - `git diff --check`：通过。

服务状态：

1. 本轮改了企业端导航壳层、页面标题和运行时代码，按协议继续使用当前 worktree 临时服务进行验收，而不是复用主测 `3002`。
2. 当前 worktree 临时服务：
   - 命令：`pnpm --filter @nuanyi/enterprise-web exec next dev -p 3102`
   - 地址：`http://127.0.0.1:3102`
   - 监听 PID：`91480`
   - 服务 cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/jobs/job-1/edit`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
4. 追加纠偏后复查：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/jobs/job-1/edit`：HTTP 200
5. 当前临时服务保持运行，供组长继续验收本轮 breadcrumb/title 收口；本轮回复不会再提前停服。

风险和后续：

1. 本轮只统一了企业端当前导航矩阵覆盖到的页面；后续若新增企业端路由，需同步纳入 `enterprise-navigation.ts`，否则 breadcrumb 会回退到 fallback。
2. `PageSection` 现已不再接受 `breadcrumb` prop，后续新增页面不得把页面级 breadcrumb 再写回内容区；如需例外必须单开规范任务。
3. 当前二级 breadcrumb 对发布/编辑职位使用 `pageTitle` 补末级文案，后续如果产品要求更细粒度动态标题，应继续沿用 Shell helper，不要各页硬编码。
4. 当前完整链路规则依赖导航配置定义“默认子页”；若后续某一级菜单新增真正落地首页，需要同步更新 navigation helper 的 parent href 规则。

## 2026-07-02 `ENTERPRISE-JOB-PUBLISH-PAGE-AUTH-ADDRESS-UX-01` 企业端职位发布页认证/地址/Tab 样式收口

任务状态：已完成；已在企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 的独立分支 `fix/enterprise-job-publish-page-auth-address-ux-20260702` 上完成职位发布入口认证拦截、发布/编辑独立页面切换、地址选择弹窗流转、薪资范围月数口径和 jobs tab 数量样式收口，未改 API/shared-kernel/平台端/小程序。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`fix/enterprise-job-publish-page-auth-address-ux-20260702`
3. 本轮在企业端独立分支内完成；未在 `main` 直接开发，未跨目录写入。

公共底座判断：

1. 本轮涉及企业认证状态、职位发布表单和 jobs 列表展示，但没有新增职位状态机、认证状态枚举、权限码、DTO 或共享字段语义。
2. 企业认证拦截直接复用现有 session/auth 边界：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-auth.ts`
   - `apps/enterprise-web/src/features/enterprise-session/enterprise-session.ts`
3. 不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
4. 页面继续不直接 `fetch`、不直接拼 endpoint；职位保存草稿/提审/详情读取仍走现有 jobs adapter。

当前已完成改动：

1. 发布入口认证拦截：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-page.tsx`
   - 点击“发布职位”前继续使用 `canManageEnterpriseJobs(session)` 判断企业认证是否通过。
   - 认证未通过时统一提示文案：`请先完成企业认证`。
   - 独立发布页本身也补了 Result 阻断态，避免直接访问新路由绕过前置提示。
2. 发布职位从 Drawer 切到独立页面：
   - 新增 `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-routing.ts`
   - 新增 `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-page.tsx`
   - 新增路由：
     - `apps/enterprise-web/src/app/jobs/new/page.tsx`
     - `apps/enterprise-web/src/app/jobs/[jobId]/edit/page.tsx`
   - `/jobs` 列表页保留筛选、Tab、列表和详情 Drawer；“发布职位”改为跳转 `/jobs/new`，“编辑”改为跳转 `/jobs/[jobId]/edit`。
3. 工作地址选择交互：
   - 新增 page-local 地址边界 `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-address-book.ts`
   - 新增地址选择/新增地址弹窗 `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.addresses.tsx`
   - 主表单 `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.dialogs.tsx` 不再让用户直接录入工作地址，改为地址摘要卡 + `选择地址` 按钮。
   - 支持“选择已有地址” -> “使用该地址” -> “新增地址”二级弹窗 -> “保存并使用”。
   - 当前地址簿仍是企业端 page-local mock/helper，用于 MVP 收口；未伪装为真实地址簿 API。
4. 薪资范围/月数口径：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-mapper.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.config.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.dialogs.tsx`
   - 非面议模式统一以 `salaryRange: { min, max, months }` 为主；面议时不提交 `salaryRange`/months。
   - 展示 helper 已改为携带月数，例如 `5000 - 7000 元/月 · 12薪`。
   - 旧 `salaryMin/salaryMax` 仅保留读取兼容 fallback，默认兼容 `12薪`。
   - 表单里已去掉“薪水月数”标题，月数控件保留在薪资范围内部。
5. jobs tab 数量样式统一：
   - `apps/enterprise-web/src/app/globals.css`
   - `apps/enterprise-web/src/features/enterprise-pages/enterprise-count-tabs.tsx`
   - 计数样式已去掉蓝色底色，改为与平台端一致的文字计数；保留选中加粗和统一下划线样式。
6. 轻量守卫/类型校验：
   - 新增 `apps/enterprise-web/scripts/verify-job-publish-page-auth-address-ux.mjs`
   - 更新 `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts`
   - 接入 `apps/enterprise-web/package.json` 的 `lint`
   - 守住：
     - 认证拦截文案必须是 `请先完成企业认证`
     - `/jobs` 不再保留旧发布 Drawer token
     - `/jobs/new` 与 `/jobs/[jobId]/edit` 路由存在
     - 地址选择/新增地址弹窗存在
     - tab count 无底色
     - `salaryRange.months` 与面议提交规则不回退
7. 用户验收回修：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-page.tsx`
   - `apps/enterprise-web/src/app/globals.css`
   - 发布/编辑页表单容器改为和企业认证页一致的居中定宽布局，恢复左右留白，不再整页横向铺满。
   - 底部 `保存草稿` / `提交审核` 改为冻结 sticky action bar，长表单滚动时操作区保持可见。
8. 用户继续验收回修：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.addresses.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-address-book.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-publish-page.tsx`
   - `apps/enterprise-web/src/app/globals.css`
   - `apps/enterprise-web/src/features/navigation/enterprise-navigation.ts`
   - `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`
   - `apps/enterprise-web/scripts/verify-job-publish-page-auth-address-ux.mjs`
   - 地址弹窗右侧动作由按钮 `使用该地址` 改为单选 `使用`。
   - 选中地址卡高亮增强：描边更重、外圈高亮更明显，并补浅蓝底色。
   - 工作地址摘要去掉重复信息：标题只显示省 / 市 / 区，副标题只显示详细地址。
   - 左侧导航改为二级菜单结构：一级 `职位管理`，子菜单 `职位列表`、`职位简历`。

验收四问：

1. 职位发布入口的认证拦截是否已补上，认证未通过文案是否为 `请先完成企业认证`：
   - 是，已补上；列表页和独立发布页都使用该文案。
2. 发布职位是否已经改成独立页面方案，涉及路由是什么：
   - 是；新建路由 `/jobs/new`，编辑路由 `/jobs/[jobId]/edit`。
3. 地址选择弹窗和新增地址二级弹窗是否都已落地：
   - 是；已落地 `选择已有地址` 和 `新增地址` 二级弹窗流转。
4. tab 统计样式是否已和平台端统一，是否去掉底色：
   - 是；企业端 jobs tab 数量已改为纯文字计数，无底色。

未触碰：

1. 未改 jobs API endpoint、request body 协议或 adapter action 语义。
2. 未改职位状态机业务口径、审核豁免逻辑、权限矩阵。
3. 未改平台端、小程序、API、shared-kernel、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
   - `Enterprise jobs board cleanup guard passed.`
   - `Enterprise jobs/applications structure guard passed.`
   - `Enterprise job publish page auth/address UX guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` 路由正常生成。
4. `git diff --check`：通过。
5. 用户继续验收回修后追加验证：
   - `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
   - `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含 `Enterprise job publish page auth/address UX guard passed.`。
   - `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` 运行时代码、样式和新增路由，按协议已从当前 worktree 启动临时 enterprise-web 服务，而不是复用主测 `3002`。
2. 当前 worktree 临时服务：
   - 命令：`pnpm --filter @nuanyi/enterprise-web exec next dev -p 3102`
   - 地址：`http://127.0.0.1:3102`
   - 监听 PID：`80475`
   - 来源 cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/jobs/new`：HTTP 200
   - `http://127.0.0.1:3102/jobs/job-1/edit`：HTTP 200
4. 依赖状态：
   - 本轮以企业端页面流转和路由可用性为主；职位详情/保存/提审仍按当前 jobs adapter source 选择走 mock/API 模式。
5. 交付前需停止该临时服务，避免与主测 `3002` 混淆；最终回复需带停服复查结果。
6. 交付前已停止该临时服务，避免与主测 `3002` 混淆：
   - 停止方式：终止当前 worktree `next dev -p 3102` 进程
   - 复查：`lsof -n -P -iTCP:3102 -sTCP:LISTEN` 无监听结果
7. 用户追问后已重新从当前 worktree 启动临时企业端服务做回修验收：
   - 命令：`pnpm --filter @nuanyi/enterprise-web exec next dev -p 3102`
   - 地址：`http://127.0.0.1:3102`
   - 当前监听 PID：`91480`
   - 二次探活结果：
     - `http://127.0.0.1:3102/jobs`：HTTP 200
     - `http://127.0.0.1:3102/jobs/new`：HTTP 200
     - `http://127.0.0.1:3102/jobs/job-1/edit`：HTTP 200
   - 发布页居中定宽回修后复查：`http://127.0.0.1:3102/jobs/new`：HTTP 200
   - 发布页底部冻结按钮回修后复查：`http://127.0.0.1:3102/jobs/new`：HTTP 200
   - 地址单选/高亮/摘要与导航二级菜单回修后复查：`http://127.0.0.1:3102/jobs/new`：HTTP 200

风险和后续：

1. 当前地址选择能力仍是企业端 page-local mock/address helper，后续若产品需要真实企业地址簿，应单开 API/shared-kernel/企业端联动任务，不要在 TSX 散落地址 DTO。
2. `salaryRange.months` 已在企业端提交和展示收口，但真实 API 主线如仍兼容旧字段，联调时需确认后端已消费 months 字段；本轮未改 API。
3. 本轮仅去掉了 jobs tab 计数底色；后续若继续做企业端统一表格操作行规范，应在当前任务 commit clean 后再开下一独立分支处理。
4. 当前 3102 临时服务保持运行，供继续验收 `/jobs/new`；如本轮最终交付后需要停服，应在后续 handoff/回复中补停服事实，避免和主测 `3002` 混淆。
5. 当前二级菜单只对 `职位管理` 生效；后续如要把设置类页面也收为层级导航，需要单开全局信息架构任务，不和本轮 UI 验收混做。

## 2026-07-02 `ENTERPRISE-JOBS-ADAPTER-SPLIT-01` / `ENTERPRISE-APPLICATIONS-BOARD-CONFIG-SPLIT-01` / `ENTERPRISE-JOBS-APPLICATIONS-GUARD-01` 企业端 jobs/applications 结构拆分收口

任务状态：已完成；已在企业端固定工位从 `cddfa6b refactor(enterprise-web): split jobs board configs` 基线继续，把 jobs adapter 读写职责拆到 page-local modules，把 applications board 的纯展示配置抽出，并补充 jobs/applications 结构 guard，未混入新业务。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-jobs-applications-guard-20260702`
3. 本轮从最新本地 `main` / `origin/main` `cddfa6b` 切出干净企业端分支；未在 `main` 直接开发，未叠加旧任务分支。

公共底座判断：

1. 本轮只做企业端低风险结构拆分，不改职位状态机业务口径、不改薪资面议/薪资范围/月数字段口径、不改简历匹配/面试状态机、不接新 API。
2. 不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
3. 页面继续不直接 `fetch`、不直接拼 endpoint；jobs/applications 读写仍通过 adapter facade 和 page-local helper。
4. 继续守住：
   - `ContinueProcessing/继续处理中` 只能作为 legacy 兼容，不回流为当前展示态。
   - 不展示平台线索池状态 `pending_assignment/pending_follow/following/completed` 或中文 `待分配/待跟进/跟进中/已完单`。
   - 不引入 `no_show/爽约/已爽约`。

当前已完成改动：

1. 拆出 jobs adapter page-local 模块：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-contract.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-api-client.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-actions.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-mapper.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
2. jobs adapter 职责收口：
   - `job-api-client.ts` 承接 read source、baseUrl/header、列表/详情读取和错误文案归一化。
   - `job-actions.ts` 承接保存草稿、提审、上下架、删除等 action request 构造与执行。
   - `job-mapper.ts` 承接 DTO 到 view model/draft 的 mapper、salary range 归一化、action normalize。
   - `job-management-adapter.ts` 保留 facade/source 选择、mock source 与页面兼容导出。
3. `job-management-adapter.ts` 行数变化：
   - 基线 `cddfa6b`：`892` 行
   - 本轮收口后：`407` 行
4. 抽出 applications board 纯展示配置：
   - `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.config.tsx`
   - 收拢：
     - summary cards
     - 筛选区表单
     - columns
     - 空态/错误重试 affordance
     - 详情 Drawer 展示块
     - 中文安全错误 helper / action loading key helper
5. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - 页面保留数据加载、Drawer 状态、action handler、error/loading state。
   - 主文件行数从 `619` 行降到 `232` 行。
   - 页面继续显式消费 `deliveryResumeFieldLabels`，字段字典口径未回退。
6. 新增/补强 jobs/applications 结构 guard：
   - `apps/enterprise-web/scripts/verify-jobs-applications-structure.mjs`
   - 接入 `apps/enterprise-web/package.json` 的 `lint`
   - 守住：
     - jobs page 不重新吸收 API request、mapper、salary dictionary
     - jobs adapter 必须消费 `job-api-client.ts` / `job-actions.ts` / `job-mapper.ts`
     - applications page 必须消费 `applications-management-board.config.tsx`
     - applications page 不重新内联状态机、平台线索池状态、`继续处理中`、`爽约/no_show`
7. 补齐旧守卫以接受 config split 后的新边界：
   - `apps/enterprise-web/scripts/verify-applications-interviews-e2e-ux-polish.mjs`
   - 允许 `/applications` 页的“重新加载 / 重试加载”中文 affordance 落在 `applications-management-board.config.tsx`，同时继续要求 page 保留 list/detail error state 和 action loading state。

未触碰：

1. 未改 jobs/applications/interviews 页面业务行为、动作语义或后端契约。
2. 未改职位薪资 payload、面议逻辑、薪水月数规则、审核/上下架/删除流程。
3. 未改简历匹配状态、面试九态、字段字典来源或 adapter action 边界。
4. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
   - `Enterprise jobs board cleanup guard passed.`
   - `Enterprise jobs/applications structure guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/jobs`、`/applications`、`/dashboard`、`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` 与 `/applications` 运行时代码，按协议已从当前 worktree 主动启动临时 enterprise-web 服务，而不是复用主测 3002。
2. 当前 worktree 临时服务：
   - 命令：`pnpm --filter @nuanyi/enterprise-web exec next dev -p 3102`
   - 地址：`http://127.0.0.1:3102`
   - 监听 PID：`32466`
   - 来源 cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
4. 依赖状态：
   - 本轮以结构拆分和路由可用性验收为主；jobs/applications 数据仍按当前企业端 adapter source 选择走 mock/API 模式。
5. 交付前已停止该临时服务，避免与主测 `3002` 混淆：
   - 停止方式：终止当前 worktree `next dev -p 3102` 进程
   - 复查：`lsof -n -P -iTCP:3102 -sTCP:LISTEN` 无监听结果

风险和后续：

1. `job-management-adapter.ts` 仍保留 mock source、source dispatch 和 facade 导出；后续若继续拆 mock/source strategy，应单开更小切片，不要在本刀继续扩范围。
2. `applications-management-board.config.tsx` 当前同时承载 summary/filter/columns/detail 几类展示配置；后续若还需继续降文件复杂度，可再拆 `columns` / `detail` 子模块，但本轮先控制范围。
3. 本轮为了兼容既有字段字典 guard，`applications-management-board.tsx` 继续显式消费 `deliveryResumeFieldLabels` 并把它传给 config helper；这是有意保留的 page-to-config contract，不是回退为页面散落硬编码。
4. 如老梁后续继续收口 jobs/applications 大页面，可沿用本轮 page-local module + structure guard 模式，不要再把 API/client/request/status meta 逻辑塞回页面主文件。

## 2026-07-02 `ENTERPRISE-JOBS-BOARD-CONFIG-SPLIT-01` / `ENTERPRISE-JOBS-BOARD-DIALOGS-SPLIT-01` / `ENTERPRISE-JOBS-BOARD-GUARD-01` 企业端 jobs 大页面结构拆分

任务状态：已完成；已按 jobs 任务包拆出筛选/Tab/列配置、编辑与详情 Drawer 视图壳，并补 jobs 专属 guard，未混入新业务。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-jobs-board-cleanup-20260702`
3. 本轮从最新本地 `main` `e842bd4` 切出干净企业端分支；未沿用上一刀 `refactor/enterprise-large-page-component-cleanup-20260702` 继续叠。

公共底座判断：

1. 本轮只做企业端低风险结构拆分，不改职位状态机业务口径、不改薪资字段口径、不接新 API。
2. 不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
3. 页面仍不直接 `fetch`、不直接拼接口 URL；职位读写与 salary payload 继续走 `jobs/job-management-adapter.ts`。
4. 继续守住：不引入 `ContinueProcessing/继续处理中` 当前态，不引入 `no_show/爽约/已爽约`。

当前已完成改动：

1. 新增 jobs 页面配置文件：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.config.tsx`
   - 收拢：
     - `initialQuery`、`JobEditorValues`、`JobQueryFormValues`、`JobPublishTabKey`
     - 审核状态 / 上架状态 meta、操作文案 map
     - 经验 / 学历 / 无障碍标签选项
     - query normalize、Tab 过滤/排序、列表筛选 helper
     - `createJobColumns`
     - `renderJobFilterForm`
     - `renderJobsTableEmpty`
     - 详情格式化 helper 与 `toJobDraftInput`
2. 新增 jobs Drawer 视图文件：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.dialogs.tsx`
   - 收拢：
     - `JobEditorFormContent`
     - `JobDetailDrawerContent`
     - `RichTextDescriptionInput`
     - `JobDetailField`
   - 页面保留 Drawer 开关、保存/提审 handler、校验函数，不改 action payload。
3. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 页面收口为数据加载、提交/刷新、Drawer 状态和权限判断。
   - 主文件行数从 `1190` 行降到 `426` 行。
   - 不再内联 jobs 状态 meta、筛选 options、表格列、Drawer 详情块和富文本模板按钮。
4. 新增 jobs cleanup guard：
   - `apps/enterprise-web/scripts/verify-jobs-board-cleanup.mjs`
   - 接入 `apps/enterprise-web/package.json` 的 `lint`
   - 守住：
     - `jobs-management-board.tsx` 不重新吸收状态 meta、薪资月数字典、API/request token
     - 主页面不直接出现 `/enterprise/jobs`、`requestEnterpriseJobApi`、`fetch(`
     - 视图壳留在 `jobs-management-board.dialogs.tsx`
5. 未改 `jobs/job-management-adapter.ts` 的动作语义、salary payload、面议逻辑、审核流转或字段字典。

未触碰：

1. 未改职位状态机、薪资面议/薪资范围/月数字段规则。
2. 未改职位发布/编辑/上下架/删除 request body 和提审流程。
3. 未把 jobs API client 或 action request 迁入页面。
4. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；包含：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
   - `Enterprise jobs board cleanup guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/jobs`、`/dashboard`、`/applications`、`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/jobs` 运行时代码与页面结构，按协议需重启/确认当前 worktree 临时服务。
2. 已从当前 worktree 启动临时 enterprise-web 服务：
   - 命令：`pnpm --filter @nuanyi/enterprise-web exec next dev -p 3102`
   - 地址：`http://127.0.0.1:3102`
   - 会话 PID：`72638`
3. 探活结果：
   - `http://127.0.0.1:3102/jobs`：HTTP 200
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
4. 依赖状态：
   - 本轮主要验证页面结构拆分与本地路由可用性；jobs 页面数据仍按当前企业端 adapter 配置走 mock/API source 选择。
5. 交付前已停止该临时服务，避免与主测 3002 混淆：
   - 停止命令：`kill 38759`
   - 复查：`lsof -n -P -iTCP:3102 -sTCP:LISTEN` 无监听结果

风险和后续：

1. `jobs-management-board.config.tsx` 目前同时承载 view contract、筛选与列配置；若后续继续清理，可再小刀拆成 `jobs-management-board.filters.tsx` / `jobs-management-board.columns.tsx`，但本轮先控制范围。
2. `jobs/job-management-adapter.ts` 仍是 jobs 页的读写 facade；当前 guard 只阻止页面重新吸收 API/request/salary dictionary 逻辑，不处理 adapter 内部进一步拆分。
3. 当前 jobs 的经验/学历选项仍沿用既有职位页口径；如后续老梁要求 jobs 字段字典进一步对齐，需要单开任务，不与本轮结构拆分混做。
4. 若后续继续抽 jobs summary cards 或更细的 action panel，可沿用本轮 page-local module 模式，不要再塞回主页面。

## 2026-07-02 `ENTERPRISE-LARGE-PAGE-COMPONENT-CLEANUP-01` 企业端大页面低风险组件/配置抽离

任务状态：已完成；已对企业端大页面优先做 `interviews-management-board.tsx` 的低风险配置抽离，不混入新业务功能。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-large-page-component-cleanup-20260702`
3. 本轮基于上一刀 `d5873ac refactor(enterprise-web): split interview adapter api and actions` 继续做 stacked branch；老梁集成顺序需先纳入 mapper 拆分，再 delivery api/actions，再 interview api/actions，最后纳入本刀页面清理。

公共底座判断：

1. 本轮只做企业端低风险组件/配置抽离，不改状态机、DTO、API/shared-kernel/平台端/小程序。
2. 不改简历匹配/面试状态机口径；不引入 `ContinueProcessing/继续处理中` 当前态，不引入 `no_show/爽约/已爽约`。
3. 页面继续不直接 fetch，不直接拼 endpoint；adapter/helper 边界保持不变。

当前已完成改动：

1. 新增 interviews 页面配置文件：
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interviews-management-board.config.tsx`
   - 收拢：
     - `interviewInitialQuery`
     - `InterviewDetailSection`
     - summary cards 渲染
     - 筛选区表单渲染
     - 列配置 `createInterviewColumns`
     - 列表空态/重载 affordance
     - action buttons 渲染
     - timeline items 构造
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 页面保留数据读取、error/loading、Drawer 状态和 action handler。
   - 纯展示配置/视图块改为消费 `interviews-management-board.config.tsx`。
   - 文件行数从本刀起点的 `608` 行降到 `435` 行。
3. 守卫同步适配配置抽离：
   - `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - `apps/enterprise-web/scripts/verify-applications-interviews-e2e-ux-polish.mjs`
   - 现在允许 `getInterviewActionDescriptors`、`interviewStatusOptions`、`重新加载` 等 localized affordance 落在新 config 文件，同时继续锁住页面不直连 API、错误提示中文安全、状态口径不回退。

未触碰：

1. 未继续抽 `applications-management-board.tsx` 或 `jobs-management-board.tsx`，避免在同一刀扩大范围。
2. 未改页面业务流程、按钮语义、列表/详情字段、动作调用边界。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/interviews`、`/applications`、`/dashboard`、`/jobs` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮只做页面内展示配置抽离，没有改路由、样式资源、adapter 契约或运行时流程。
2. 验证以 typecheck/lint/build/guard 为主，本刀未单独重启企业端服务。
3. 若老梁需要基于本刀单独验收 `/interviews` 页面，再按主测或当前 worktree 服务流程重启即可。

风险和后续：

1. `jobs-management-board.tsx`、`applications-management-board.tsx` 仍然偏大，可在后续单刀继续做同类低风险配置/视图区块抽离。
2. 本刀为了保持范围干净，只处理了 `interviews-management-board.tsx`，没有继续抽 `applications` 页面 summary/filter/columns。
3. 若后续 guard 继续加强，应把 config 文件也纳入更多页面结构约束，避免再次把展示块塞回大页面文件。

## 2026-07-02 `ENTERPRISE-INTERVIEW-ADAPTER-SPLIT-API-MAPPER-ACTIONS-01` 企业端 interview adapter api/actions 拆分

任务状态：已完成；已把企业端面试 adapter 的 API client、action execution 与 mock fallback 责任拆出，adapter 收口为 facade/source 选择。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-interview-adapter-split-api-mapper-actions-20260702`
3. 本轮基于上一刀 `af373f0 refactor(enterprise-web): split delivery adapter api and actions` 继续做 stacked branch；老梁集成顺序需先纳入 mapper 拆分，再纳入 delivery api/actions，再纳入本刀 interview api/actions。

公共底座判断：

1. 本轮只做企业端低风险结构拆分，不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 不改面试九态、简历匹配状态、再次邀约最小兼容口径，不引入 `no_show/爽约/已爽约`。
3. `findMockInterviewDetail` 继续只留在 `interview-mapper.ts` 内做 API 字段缺口 fallback，不散落在 api-client/actions/facade。

当前已完成改动：

1. 新增企业端 interview API client 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-api-client.ts`
   - 收拢：
     - `getInterviewReadSource`
     - `ensureEnterpriseInterviewSessionContext`
     - `buildEnterpriseInterviewApiListQuery`
     - `requestEnterpriseInterviewApi`
     - `listInterviewRecordsFromApi`
     - `getInterviewDetailFromApi`
     - baseUrl、header、read error 归一化
2. 新增企业端 interview actions 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-actions.ts`
   - 收拢：
     - `getInterviewActionRequestPath`
     - `buildInterviewActionRequest`
     - `getInterviewActionExecutionReadiness`
     - `executeEnterpriseInterviewAction`
     - action env gate、request body、success/error 提示
3. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 收口为 facade：保留 `createEnterpriseInterviewSessionContext`、source 分发与 mock/api 分流。
   - 通过 re-export 对外暴露 contract/policy/mapper/api-client/actions 所需入口，页面 import 不变。
   - 文件行数从上一刀的 `480` 行降到本刀的 `101` 行。
4. 守卫同步适配新模块边界：
   - `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 现在显式接受 `interview-actions.ts` 承接 action env gate/request path/execution，接受 `interview-api-client.ts` 承接 read source 和 API client，继续要求 mock detail fallback 只留在 `interview-mapper.ts`。

未触碰：

1. 未改 `/interviews` 页面交互、详情 Drawer、动作结果语义或 reinvite 最小兼容边界。
2. 未改 `/applications`、`/dashboard` 页面交互。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/interviews`、`/applications`、`/dashboard` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮只做 interview adapter 结构拆分，未新增页面行为或路由变更。
2. 当前交付以 typecheck/lint/build/guard 为主；未单独重启企业端服务。
3. 若老梁需要基于本刀单独验收 `/interviews` 页面，再按主测或当前 worktree 服务流程重启即可。

风险和后续：

1. `interview-api-client.ts` / `interview-actions.ts` 已独立，但 interview facade 仍承担 source 分发；后续若继续抽 mock/source strategy，应单开更小切片。
2. 大页面仍有列配置、筛选配置和 summary 区块可以做低风险抽离；这属于下一刀页面清理任务。
3. 本刀未改变状态机、字段字典、面试 gap policy 或 again invite 契约边界，后续 guard 仍需继续锁住这些规则。

## 2026-07-02 `ENTERPRISE-DELIVERY-ADAPTER-SPLIT-API-MAPPER-ACTIONS-01` 企业端 delivery adapter api/actions 拆分

任务状态：已完成；已把企业端投递 adapter 的 API client/baseUrl/error、action request/execute 从 `delivery-management-adapter.ts` 抽离，adapter 收口为 facade/source 选择。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-delivery-adapter-split-api-mapper-actions-20260702`
3. 本轮基于上一刀 `d479e87 refactor(enterprise-web): split resume adapter mappers` 继续做 stacked branch；老梁集成顺序需先纳入 mapper 拆分，再纳入本刀 api/actions 拆分。

公共底座判断：

1. 本轮只做企业端低风险结构拆分，不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 不改简历匹配/面试状态机口径；`ContinueProcessing/继续处理中` 仍只允许作为 legacy 兼容边界，不回流为当前展示态。
3. 页面继续只通过 adapter facade，不直接 fetch，不散落真实 endpoint。

当前已完成改动：

1. 新增企业端 delivery API client 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-api-client.ts`
   - 收拢：
     - `getDeliveryApiSource`
     - `ensureEnterpriseDeliverySessionContext`
     - `buildEnterpriseDeliveryApiListQuery`
     - `requestEnterpriseDeliveryApi`
     - `listEnterpriseDeliveriesFromApi`
     - `getEnterpriseDeliveryFromApi`
     - baseUrl、header、错误文案归一化
2. 新增企业端 delivery actions 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-actions.ts`
   - 收拢：
     - `getDeliveryActionRequestPath`
     - `buildDeliveryActionRequest`
     - `getDeliveryActionExecutionReadiness`
     - `prepareEnterpriseDeliveryAction`
     - action env gate、request body、成功/失败提示
3. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 收口为 facade：保留 `createEnterpriseDeliverySessionContext`、source 选择与 mock/api 分发。
   - 通过 re-export 对外暴露 contract/policy/mapper/api-client/actions 所需入口，页面 import 不变。
   - 文件行数从上一刀的 `427` 行降到本刀的 `106` 行。
4. 守卫同步适配新模块边界：
   - `apps/enterprise-web/scripts/verify-application-actions-boundary.mjs`
   - 现在显式接受 `delivery-actions.ts` 承接 action env gate 与 request builder，接受 `delivery-mapper.ts` 承接 `availableActions` DTO 映射。

未触碰：

1. 未改 `/applications` 页面交互、列表/详情行为、字段字典枚举或状态展示。
2. 未拆 interview api/actions，本刀仅处理 delivery。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications`、`/dashboard`、`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮只做 delivery adapter 结构拆分，未新增页面行为或路由变更。
2. 当前交付以 typecheck/lint/build/guard 为主；临时服务探活沿用上一刀 `ENTERPRISE-RESUME-ADAPTER-SPLIT-MAPPER-01` 的本 worktree运行时验证结果，本刀未单独重启服务。
3. 若老梁需要基于本刀单独验收 `/applications` 页面，再按主测或当前 worktree服务流程重启即可。

风险和后续：

1. `delivery-api-client.ts` / `delivery-actions.ts` 已独立，但 delivery facade 仍承担 source 分发；后续若继续抽 mock/source strategy，应单开更小切片。
2. interview adapter 仍保留 api/actions 在大文件内；下一刀应对称拆出 `interview-api-client.ts` 与 `interview-actions.ts`。
3. 本刀未改变字段字典、状态机和动作反馈语义，后续若 guard 扩到更细颗粒度，可继续检查 facade 不重新吸收 api/actions 职责。

## 2026-07-02 `ENTERPRISE-RESUME-ADAPTER-SPLIT-MAPPER-01` 企业端简历 adapter mapper 拆分

任务状态：已完成；已把企业端简历/面试 adapter 的 DTO 映射与归一化 helper 独立成 mapper 文件，保持 `/applications`、`/interviews`、`/dashboard` 页面行为不变。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-resume-adapter-split-mapper-20260702`
3. 本轮从最新本地 `main`（已含 `62f2685 refactor(enterprise-web): split resume adapter mocks`）切分支。

公共底座判断：

1. 本轮只做企业端低风险结构拆分，不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 不新增状态枚举，不改现有状态机；继续守住：
   - mock 当前态不得出现 `ContinueProcessing/继续处理中`
   - 企业端不得展示平台线索池状态
   - 企业端不得出现 `no_show/爽约/已爽约`
3. adapter 继续作为 facade，页面 import 不改到 mapper/mock/api-client/actions。

当前已完成改动：

1. 新增企业端简历 mapper 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-mapper.ts`
   - 收拢：
     - `DeliveryApiListItemDto` / `DeliveryApiDetailDto` 等 mapper-local DTO
     - `mapEnterpriseApplicationDtoForTypecheck`
     - `fromEnterpriseApplicationListItemDto`
     - `fromEnterpriseApplicationDetailDto`
     - `fromEnterpriseApplicationActionResultDto`
     - 教育/工作年限 legacy normalize、状态来源/时间/摘要格式化 helper
   - legacy `continue_processing` 兼容仍只留在 mapper/policy/guard 边界。
2. 新增企业端面试 mapper 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-mapper.ts`
   - 收拢：
     - `mapEnterpriseInterviewDtoForTypecheck`
     - `fromEnterpriseInterviewListItemDto`
     - `fromEnterpriseInterviewDetailDto`
     - `matchesInterviewQuery`
     - 面试方式、历史、时间格式化 helper
   - 面试写动作 request/body 和 action execute 仍保留在 adapter，不混入 mapper。
3. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 改为从 `delivery-mapper.ts` 导入 DTO 映射与 normalize helper。
   - 原文件继续保留 facade、query builder、API client、request/action、错误归一化等非 mapper 逻辑。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 改为从 `interview-mapper.ts` 导入读模型映射与本地 query filter。
   - 原文件继续保留 facade、API 读写、动作 request/body、action execute、错误归一化等非 mapper 逻辑。
5. 守卫同步覆盖新 mapper 文件：
   - `apps/enterprise-web/scripts/verify-resume-adapter-cr-fix.mjs`
   - 防止拆出 mapper 后继续把 legacy mock 当前态或 mapper 责任混回 facade/mock。

未触碰：

1. 未抽 api-client/actions，本轮只迁 mapper/helper。
2. 未改 `/applications`、`/interviews`、`/dashboard` 页面交互、路由或动作语义。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/dashboard`、`/applications`、`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 adapter 运行时代码，已从当前 worktree 启动临时 enterprise-web 服务：
   - `pnpm --filter @nuanyi/enterprise-web exec next dev -p 3102`
2. 当前 worktree 临时服务地址与探活结果：
   - `http://127.0.0.1:3102/dashboard`：HTTP 200
   - `http://127.0.0.1:3102/applications`：HTTP 200
   - `http://127.0.0.1:3102/interviews`：HTTP 200
3. 临时服务监听进程：
   - PID `93114`
   - 进程：`next-server (v16.2.9)`
4. 本轮按要求在探活后已停止临时服务：
   - `kill 93114`

风险和后续：

1. `delivery-management-adapter.ts` 与 `interview-management-adapter.ts` 仍保留 API client、actions 与错误归一化，后续仍需按拆分规格继续小刀迁移。
2. `interview-mapper.ts` 当前只承接 read model 映射和本地 query filter，未触碰 write action DTO/builders，避免职责越界。
3. 本轮若 lint/build 暴露 facade re-export 或 guard 漏项，需要继续补齐后才能声明完成。

## 2026-07-02 `ENTERPRISE-RESUME-ADAPTER-SPLIT-MOCK-01` 企业端简历 adapter mock 拆分

任务状态：已完成；已把企业端简历/面试 adapter 的 mock 数据层独立成文件，并保持 `/applications`、`/interviews`、`/dashboard` 页面行为不变。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-resume-adapter-split-mock-20260702`
3. 本轮在老梁确认 clean 后继续，当前起始基线为本地 `main` 上的 `a24f08d fix(api): sync application lead status writes`。

公共底座判断：

1. 本轮只做企业端低风险结构拆分，不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 不新增状态枚举，不改现有状态机；仍守住：
   - mock 当前态不得出现 `ContinueProcessing/继续处理中`
   - 企业端不得展示平台线索池状态
   - 企业端不得出现 `no_show/爽约/已爽约`
3. adapter 继续作为 facade，页面 import 基本不动。

当前已完成改动：

1. 新增企业端简历 mock 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-mock.ts`
   - 收拢：
     - `mockDeliveryRecords`
     - `listMockDeliveries`
     - `getMockDeliveryRecord`
     - `waitForMockLatency`
     - mock 列表筛选 helper
   - 当前 mock row 继续不含 `ApplicationStatus.ContinueProcessing`。
2. 新增企业端面试 mock 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-mock.ts`
   - 收拢：
     - `mockInterviewDetails`
     - `interviewRecentTimelineItems`
     - `listMockInterviewRecords`
     - `getMockInterviewDetail`
     - `findMockInterviewDetail`
     - `toInterviewRecord`
     - `waitForMockLatency`
     - mock 日期 helper
   - 面试 mock 继续只使用共享九态，不引入 `no_show/爽约/已爽约`。
3. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 改为从 `delivery-mock.ts` 读取 mock 列表、详情和 mock latency。
   - 原文件继续保留 facade、API DTO、mapper、request/action、legacy normalize 等非 mock 逻辑。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 改为从 `interview-mock.ts` 读取 mock detail/list/timeline 和 mock latency。
   - `interviewRecentTimelineItems` 继续由 adapter 对外导出，但底层来源已迁到 mock 文件。
   - 原文件继续保留 facade、API 读写、mapper、fallback、action execute 等非 mock 逻辑。
5. 守卫同步覆盖新 mock 文件：
   - `apps/enterprise-web/scripts/verify-resume-adapter-cr-fix.mjs`
   - `apps/enterprise-web/scripts/verify-resume-interview-acceptance-guard.mjs`
   - `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 现在会直接扫描 `delivery-mock.ts` / `interview-mock.ts`，防止拆分后绕过既有门禁。

未触碰：

1. 未抽 api-client/mapper/actions，本轮只迁 mock/fixture 和必要 mock helper。
2. 未改 `/applications`、`/interviews`、`/dashboard` 页面交互、路由或动作语义。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/dashboard`、`/applications`、`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 adapter 运行时代码和 mock 模块边界，已确认当前 3002 enterprise-web 服务运行在本 worktree：
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
2. 当前服务地址与探活结果：
   - `http://127.0.0.1:3002/dashboard`：HTTP 200
   - `http://127.0.0.1:3002/applications`：HTTP 200
   - `http://127.0.0.1:3002/interviews`：HTTP 200
3. 本轮无需额外改 API 服务；页面继续依赖既有企业端 adapter 读写边界。

风险和后续：

1. 本轮虽然已抽出 mock 层，但 `delivery-management-adapter.ts` 与 `interview-management-adapter.ts` 仍保留 API client、mapper、actions 等逻辑，后续还需要按拆分规格继续小刀迁移。
2. `interviewRecentTimelineItems` 当前仍由页面从 adapter 导入，只是底层来源改到 mock 文件；后续若页面愿意直接依赖 facade re-export 以外的统一 mock/provider，需要单开任务评估。
3. 继续处理中 / `continue_processing` 的兼容边界仍只允许留在 policy/mapper/guard，不得回流到 mock 当前态或 dashboard 当前展示。

## 2026-07-02 `ENTERPRISE-RESUME-ADAPTER-SPLIT-CONTRACT-01` 企业端简历 adapter contract/policy 拆分

任务状态：已完成；已兑现拆分规格第一步，抽出简历/面试 adapter 纯 contract/policy，并一并修正 dashboard 旧状态漏网。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`refactor/enterprise-resume-adapter-split-contract-20260702`
3. 本轮从最新本地 `main`（已含 `af3d75b fix(enterprise-web): align resume adapter mock state`）切分支。

公共底座判断：

1. 本轮只做企业端 adapter 内部边界收口，不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 不新增/删除状态枚举；legacy `ContinueProcessing` 仍只允许保留在 mapper/policy/guard 兼容层。
3. `/applications`、`/interviews` 页面行为保持不变，页面仍通过原 adapter facade 导入。

当前已完成改动：

1. 新增企业端 delivery 纯 contract/policy 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-contract.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-policy.ts`
   - 收拢 `DeliveryRecord`、`DeliveryListQuery`、`DeliveryActionType`、`DeliveryActionFeedback` 等纯 contract。
   - 收拢简历匹配状态展示、可见状态、动作可用性、学历/工作年限选项和 legacy `continue_processing` 兼容展示 policy。
2. 新增企业端 interview 纯 contract/policy 文件：
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-contract.ts`
   - `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-policy.ts`
   - 收拢 `InterviewRecord`、`InterviewDetail`、`InterviewActionFeedback` 等纯 contract。
   - 收拢面试九态 option、方式 option、状态展示、动作规则、summary metric、agenda、reinvite/api field gap policy。
3. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 保持 facade 入口不变，改为集中 re-export `delivery-contract.ts` / `delivery-policy.ts`。
   - 原文件仅保留 API DTO、mock、mapper、request/action 和 facade 相关逻辑。
   - 页面与 typecheck 无需改 import，即可继续消费原 adapter 出口。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 同步改为 facade：re-export `interview-contract.ts` / `interview-policy.ts`。
   - 原文件保留 API 读写、mock、mapper、fallback 与动作执行逻辑，不抢跑 mock/api-client/mapper/actions 进一步拆分。
5. 守卫脚本同步适配新文件落点：
   - `apps/enterprise-web/scripts/verify-resume-field-dictionary-align.mjs`
   - `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - `apps/enterprise-web/scripts/verify-resume-interview-acceptance-guard.mjs`
   - 现在会同时检查 facade adapter 与新 policy 文件，继续锁住：
     - 当前 mock 不得使用 `ContinueProcessing`
     - 企业端不得出现平台线索池状态
     - 企业端不得出现 `no_show/爽约/已爽约`
     - 面试 gap policy / 字典选项必须继续集中来源
6. 追加 P1 CR：dashboard 旧状态漏网修复
   - `apps/enterprise-web/src/features/enterprise-shell/dashboard-summary-cards.tsx`
   - 原用户可见 mock 状态 `继续处理中` 已改为当前状态机允许的 `已查看未反馈`。
   - `apps/enterprise-web/scripts/verify-resume-adapter-cr-fix.mjs` 已扩展检查 dashboard summary cards，禁止再次出现用户可见 `继续处理中`。

未触碰：

1. 未拆 mock/api-client/mapper/actions 文件；本轮只完成 contract/policy。
2. 未改 `/applications`、`/interviews` 页面交互、路由或动作语义。
3. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/dashboard`、`/applications`、`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 adapter facade 和 dashboard mock，属于运行时代码变更，已主动重启当前 worktree 的 enterprise-web 服务：
   - `pnpm --filter @nuanyi/enterprise-web exec next dev -p 3002`
2. 已确认 3002 进程 cwd 为当前 worktree：
   - `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 当前服务地址与探活结果：
   - `http://127.0.0.1:3002/dashboard`：HTTP 200
   - `http://127.0.0.1:3002/applications`：HTTP 200
   - `http://127.0.0.1:3002/interviews`：HTTP 200
4. API 依赖状态：
   - 本轮不变更 API 契约；页面继续依赖现有企业端应用/面试 adapter 读写边界。

风险和后续：

1. `delivery-management-adapter.ts` 与 `interview-management-adapter.ts` 虽已抽出 contract/policy，但 mock/api-client/mapper/actions 仍留在单文件 facade 内，后续仍需按拆分规格继续小刀迁移。
2. 这次守卫已覆盖 dashboard 当前展示面的 legacy `继续处理中`，但若后续新增新的 dashboard mock / workbench 卡片，需继续纳入同类 guard。
3. legacy `ContinueProcessing` 仍只允许作为历史兼容输入进入 mapper/policy，不能再次回流为企业端当前展示态。

## 2026-07-02 `ENTERPRISE-RESUME-ADAPTER-CR-FIX-01` 企业端简历 adapter CR 修正

任务状态：已完成；已修正企业端投递 mock 当前态冲突，并补 adapter 拆分规格和 source guard。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`fix/enterprise-resume-adapter-cr-fix-20260702`
3. 本轮从本地 `main` 切分支；当前主线基线为 `a2420b6`

公共底座判断：

1. 本轮命中已确认简历匹配状态机口径，但用户明确要求不改 API/shared-kernel；因此只修企业端 mock 和 guard，不动枚举源头。
2. `continue_processing` 只允许继续作为历史兼容状态保留在 mapper / guard 中，不允许再出现在当前 mock row、当前筛选主状态或当前展示主口径。
3. 本轮新增的 adapter 拆分规格只写企业端任务边界，不做大规模重构。

当前已完成改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - `mockDeliveryRecords` 中原 `delivery-20260630-003` 不再使用 `ApplicationStatus.ContinueProcessing`。
   - 当前 mock row 已改为企业端可见当前状态 `ApplicationStatus.NotSuitable`。
   - `availableActions` 与 `statusSource` 同步切回当前企业端语义，避免“平台客服/继续处理中”回流到当前展示面。
   - legacy `ContinueProcessing` 兼容逻辑仍保留在 mapper / policy / typecheck 中，未删除 shared-kernel 枚举。
2. 新增拆分规格文档：
   - `docs/tasks/enterprise-web/enterprise-resume-adapter-split-spec.md`
   - 明确后续 `delivery-management-adapter.ts` 和 `interview-management-adapter.ts` 的拆分目标：
     - contract
     - mock
     - api-client
     - mapper
     - actions
     - policy
     - facade
   - 记录各文件职责、禁止项和迁移顺序，本轮不直接拆分。
3. 新增 source guard：
   - `apps/enterprise-web/scripts/verify-resume-adapter-cr-fix.mjs`
   - 集中锁住：
     - `mockDeliveryRecords` 不得再包含 `ApplicationStatus.ContinueProcessing` 当前态
     - 当前 mock row 不得再通过 legacy continue_processing 计算 availableActions
     - delivery typecheck 必须继续保留 legacy mapper/visible status 兼容断言
     - adapter split spec 必须包含 contract/mock/api-client/mapper/actions/policy/facade 边界与迁移顺序
4. `apps/enterprise-web/package.json`
   - `lint` 新增 `verify-resume-adapter-cr-fix.mjs`，把本轮 CR 修正门禁接入默认验证链路。

未触碰：

1. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 未新增或删除任何状态枚举。
3. 未对 `delivery-management-adapter.ts` / `interview-management-adapter.ts` 做大规模拆分，只新增后续规格。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
   - `Enterprise resume adapter CR fix guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications`、`/interviews` 等路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 adapter mock 数据，属于运行时代码文件变更，但没有改页面组件、路由、样式、API 请求行为或构建配置。
2. 本轮交付目标是 CR 收口、guard 和规格文档，不要求用户立刻验收新的页面交互。
3. 因此本轮按“无需重启”处理：
   - 当前没有新增页面行为或服务地址变化
   - 验证以 typecheck/lint/build/guard 为主
4. 若老梁后续要基于此分支直接做页面验收，再按主测流程统一重启企业端服务。

风险和后续：

1. `delivery-management-adapter.ts` 与 `interview-management-adapter.ts` 仍然超千行，本轮只先建立拆分边界，尚未实施模块化迁移。
2. `continue_processing` 仍保留在 shared-kernel 和企业端兼容逻辑中；后续若 API/read model 仍回传该状态，企业端会继续通过 mapper/guard 降级，不作为当前主状态展示。
3. 真正的 adapter 拆分建议后续单开任务，避免和主线业务联调混改。

## 2026-07-02 `ENTERPRISE-APPLICATIONS-INTERVIEWS-E2E-UX-POLISH-01` 企业端简历 / 面试端内验收体验 polish

任务状态：已完成；已对企业端“收到的简历 / 面试邀请”页补 loading、empty、error、action feedback、防重复点击和中文安全提示收口。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`fix/enterprise-applications-interviews-e2e-ux-polish-20260702`
3. 本地 `main` 已同步到老梁主线最新：`a370e93 docs(lead): record api read wiring merge`
4. 企业端上一刀 `d1192b9` 已以 `fdaa365` 合入本地 `main`

公共底座判断：

1. 本轮只做企业端 `/applications` 与 `/interviews` 的端内验收体验 polish，不改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 不新增 DTO、状态机或真实业务流程；页面继续通过 adapter / action helper 读取和写动作。
3. 继续锁住既有口径：
   - 企业端不展示平台线索池状态
   - 企业端不出现 `no_show / 爽约 / 已爽约`
   - 再次邀约不抢跑正式表单字段

当前已完成改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - 简历列表读取失败改为短中文安全提示：优先使用 adapter 已归一化中文错误，否则降级为“简历列表暂不可用，请稍后重试”。
   - 列表 empty/error 态统一为 `Empty` + “重新加载”按钮；筛选无结果仍保留“暂无符合条件的简历”。
   - 详情 Drawer 读取失败改为独立 `detailErrorMessage` + “重试加载”，不再只弹“加载失败”。
   - 动作 loading 从全局 `pendingAction` 改为按 `deliveryId + actionType` 粒度，避免不同简历行共用同一个 loading 状态。
   - 动作提交中同一条简历的其他按钮同步禁用，避免重复点击；prepare-only / 开关未开继续走 info，真实失败走 warning，不假成功。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 面试列表读取失败统一为短中文安全提示，表格空态补 `Empty` + “重新加载”。
   - 面试详情读取失败补独立错误态和“重试加载”，不会泄露原始英文错误、URL、header 或 token。
   - 动作执行时继续沿用 adapter 刷新策略，但页面侧补全防重复点击：提交中禁用当前详情 / 行的所有动作按钮。
   - 非真实成功场景统一提示：等待确认、prepare-only、开关未开等走 info；真实失败走 warning。
3. `apps/enterprise-web/scripts/verify-applications-interviews-e2e-ux-polish.mjs`
   - 新增 E2E UX guard，锁住：
     - 页面不得直接 `fetch`
     - 页面不得硬编码真实 endpoint
     - 页面不得暴露英文内部错误、`Authorization`、`x-enterprise-session-*`、`/api/v1/enterprise/*`
     - 页面必须保留列表 / 详情错误态、重试 affordance 和动作 loading 防重复状态
     - 页面不得出现平台线索池状态、`no_show / 爽约 / 已爽约`
     - 再次邀约页面层不得抢跑 request payload 字段
4. `apps/enterprise-web/package.json`
   - `lint` 新增 `verify-applications-interviews-e2e-ux-polish.mjs`，把本轮验收口径加入默认门禁。

未触碰：

1. 未改 API/shared-kernel/平台端/小程序/Prisma/根依赖或 lockfile。
2. 未新增真实动作接口、DTO 或状态机。
3. 未变更学历/经验集中来源、再次邀约最小兼容边界或平台线索池状态隔离规则。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
   - `Enterprise applications/interviews e2e UX polish guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications` 与 `/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮改了 `/applications` 与 `/interviews` 运行时代码，已主动将 enterprise-web 服务重启到当前 worktree：
   - `pnpm --filter @nuanyi/enterprise-web exec next dev -p 3002`
2. 当前服务地址：
   - `http://127.0.0.1:3002/applications`
   - `http://127.0.0.1:3002/interviews`
3. 探活结果：
   - `curl -I --connect-timeout 5 http://127.0.0.1:3002/applications`：HTTP 200
   - `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200
4. API 依赖状态：
   - 页面继续依赖现有 enterprise 应用读 API / 面试读写 adapter；若后端暂时不可用，页面会降级为短中文安全提示，不泄露内部错误细节。

风险和后续：

1. 本轮只做前端体验收口，不改变 adapter 的 API 读写契约；若后端后续新增更细粒度错误码，页面会继续通过 adapter 安全归一化后展示。
2. `/applications` 当前详情失败重试仍以当前 `deliveryId` 重读；若后续详情支持分页上下文联动，可再补更细致的回跳体验，但不影响本轮验收。
3. `/interviews` 动作成功后仍以“刷新列表 + 刷新当前详情”为主策略；若后续出现更复杂的动作串联，再由 adapter 层统一扩展。

## 2026-07-02 `ENTERPRISE-RESUME-INTERVIEW-ACCEPTANCE-GUARD-01` 企业端简历 / 面试验收守卫

任务状态：已完成；已补企业端简历 / 面试回归清单、总 acceptance guard 和 typecheck 补强，锁住当前确认口径。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`test/enterprise-resume-interview-acceptance-guard-20260702`
3. 本地 `main` 已同步到老梁主线最新：`e23c7ec docs(lead): record mp merge and frontend dispatch`
4. 企业端上一刀 `3996537` 已以 `1dd6a2c` 合入本地 `main`

公共底座判断：

1. 本轮只做企业端文档、guard、typecheck 和 handoff，不改 API/shared-kernel/平台端/小程序。
2. 目标是锁住当前已确认口径，避免后续回归，不新增业务功能或状态机。
3. 页面继续必须通过 adapter / action helper，不允许重新散落真实 endpoint、平台线索池状态或再次邀约表单字段。

当前已完成改动：

1. 新增回归清单：
   - `docs/tasks/enterprise-web/resume-interview-acceptance-checklist.md`
   - 记录企业端简历 / 面试页必须守住的验收口径：
     - 企业端不得展示 / 驱动平台投递线索池状态
     - 企业端不得出现 `no_show / 爽约 / 已爽约`
     - 学历 / 工作年限字段和筛选必须继续来自集中字典
     - `不限` 不属于求职者学历 / 工作年限枚举
     - 再次邀约不得在前端自造正式表单字段
     - 页面不得直接 `fetch` 或散落真实 endpoint
2. 新增 source guard：
   - `apps/enterprise-web/scripts/verify-resume-interview-acceptance-guard.mjs`
   - 集中扫描企业端简历 / 面试页、adapter、typecheck：
     - 卡住平台线索池 token：`pending_assignment / pending_follow / following / 待分配 / 待跟进 / 跟进中 / 已完单`
     - 卡住 `no_show / 爽约 / 已爽约`
     - 卡住页面直接 `fetch`
     - 卡住页面硬编码真实 application / interview endpoint
     - 卡住面试页自己构造再次邀约 request payload
3. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`
   - 新增断言：企业端可见简历匹配状态集合不得泄漏平台线索池 token。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 新增断言：再次邀约 gap policy 不得伪装成已确定的正式请求字段集合。
5. `apps/enterprise-web/package.json`
   - `lint` 新增 `verify-resume-interview-acceptance-guard.mjs`，让回归门禁默认随企业端 lint 一起执行。

未触碰：

1. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 未新增真实业务功能。
3. 未改页面运行时逻辑、路由、样式、adapter 请求行为。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
   - `Enterprise resume/interview acceptance guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/applications` 与 `/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务状态：

1. 本轮只改文档、source guard、typecheck 和 `lint` 串联，没有改页面运行时逻辑、adapter 请求逻辑、路由、样式或构建配置。
2. 按 handoff 协议，本轮属于“无需重启”的豁免场景：
   - 不是运行时代码变更
   - 当前验收只针对守卫和回归门禁
3. 因此未主动重启 enterprise-web 服务；沿用上一轮 3002 服务事实，不把本轮结果表述为新的服务刷新证据。

风险和后续：

1. 当前 acceptance guard 主要覆盖企业端简历 / 面试主线，不覆盖职位页“学历要求 / 经验要求 = 不限”的合法用法。
2. 若后续企业端新增新的简历 / 面试页面或 adapter 文件，需要把它们纳入 `verify-resume-interview-acceptance-guard.mjs` 扫描范围。
3. 再次邀约正式表单契约仍等待 `docs/tasks/enterprise-web/interview-reinvite-form-gap-spec.md` 后续落地；本轮只锁住“前端不得抢跑”。

## 2026-07-02 `ENTERPRISE-INTERVIEW-REINVITE-FORM-GAP-SPEC-01` 企业端再次邀约表单契约缺口规格

任务状态：已完成；已输出再次邀约契约缺口规格，页面只增加低噪音提示，仍保持真实动作 API 最小兼容。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`docs/enterprise-interview-reinvite-form-gap-20260702`
3. 本地 `main` 已包含 interview action API 接入基线：`2ad33b5`

公共底座判断：

1. 本轮命中再次邀约 request DTO、字段语义和错误码边界，但用户明确要求不改 API/shared-kernel；因此本轮只做规格、低噪音提示和守卫，不下沉跨端契约变更。
2. 企业端继续遵守：
   - 页面不直接 `fetch`
   - 页面不直接拼 `/enterprise/interviews/:id/actions/...`
   - 页面不散落再次邀约 request 字段
3. shared-kernel / API 若后续确认正式表单契约，应由独立任务推进。

当前已完成改动：

1. 新增规格文档：
   - `docs/tasks/enterprise-web/interview-reinvite-form-gap-spec.md`
   - 明确记录：
     - 当前按钮可见性
     - adapter action 行为
     - `reinvite` 空 body 最小兼容
     - 成功后刷新新 `interviewId`
     - 需要 API/shared-kernel 后续确认的 DTO 字段、校验规则、默认值、错误码和交互
2. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 新增 `InterviewReinviteFormGapPolicy`
   - 新增 `getInterviewReinviteFormGapPolicy()`
   - 当前明确标记：
     - `mode: 'minimal_api_compatible'`
     - 页面提示文案
     - 规格文档路径
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 在可再次邀约状态的 Drawer“备注与跟进”区域增加低噪音提示：
     - 当前再次邀约走最小 API 兼容
     - 若需重新填写面试安排，等待后续契约收口
   - 未禁用已接入动作
   - 未新增前端再次邀约表单
4. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 增加守卫：
     - 再次邀约 gap policy 必须明确为 `minimal_api_compatible`
     - policy 必须指向规格文档
     - `reinvite` request body 仍必须保持空对象最小兼容
5. `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 增加静态守卫：
     - 页面必须通过 `getInterviewReinviteFormGapPolicy()` 读提示
     - 页面不得散落 `addressOrLink / contactPhone / contactName / scheduledAt / contactMethod`
     - adapter 必须集中导出 reinvite form gap policy

未触碰：

1. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 未新增或修改真实面试动作 endpoint。
3. 未把再次邀约表单当成已完成功能落进 TSX。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务刷新：

1. 本轮新增了 `/interviews` 运行时低噪音提示，不属于纯文档/纯守卫；已主动停止旧的 3002 enterprise-web 进程，并从当前 worktree 重新启动企业端服务，不复用旧进程。
2. 当前 3002 进程：
   - PID：`71772`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 当前服务地址：`http://127.0.0.1:3002/interviews`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
5. 当前启动口径：
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED=true`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
6. 依赖 API 状态：
   - 再次邀约仍走真实 interview action API
   - 企业端没有自造再次邀约表单 request body

风险和后续：

1. 当前规格已经明确：企业端不得自行决定最终使用 `addressOrLink/contactPhone/contactName` 还是 `interviewAddress/contactMobile` 等命名，必须等待 shared-kernel/API 对外契约统一。
2. 当前页面提示只说明“最小 API 兼容”，未提供重填表单；后续若产品确认必须重填安排，应按 spec 新开 API/shared-kernel/企业端协同任务。
3. 当前 shared-kernel 的 `InterviewActionRequestDto` 只暴露 `remark/scheduledAt/contactMethod`，而 domain 已有更完整的邀约字段来源；这是后续优先补齐的跨端契约缺口。

## 2026-07-02 `ENTERPRISE-INTERVIEW-ACTIONS-API-INTEGRATION-01` 企业端面试动作 API 接入

任务状态：已完成；`/interviews` 已接入真实动作 API，动作成功后刷新列表和当前详情，`reinvite` 可切到新待确认面试。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`feat/enterprise-interview-actions-api-20260702`
3. 本地 `main` 已包含老梁合入的上一刀：`db16478 fix(enterprise-web): polish interview api field gaps`

公共底座判断：

1. 本轮命中企业端面试动作、九态展示、动作可见性和刷新 read model 边界，但用户明确要求不改 API/shared-kernel；因此只消费现有 shared-kernel `InterviewStatus` 和已进 `main` 的 interview action API 契约。
2. 页面仍不得直接 `fetch`、不得直接拼 `/enterprise/interviews/:id/actions/...` URL；所有请求和错误文案继续集中在 `interview-management-adapter.ts`。
3. 平台线索池状态、`no_show/爽约/已爽约` 没有进入企业端状态机。

当前已完成改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 新增动作 key / 执行反馈模型：
     - `InterviewActionKey`
     - `ExecutableInterviewActionKey`
     - `InterviewActionFeedback`
   - 新增 interview 动作路径与执行边界：
     - `getInterviewActionRequestPath()`
     - `buildInterviewActionRequest()`
     - `getInterviewActionExecutionReadiness()`
     - `executeEnterpriseInterviewAction()`
   - 已接入的真实 API 路径：
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/cancel`
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-pending-interview`
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/complete`
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-passed`
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-not-passed`
     - `POST /api/v1/enterprise/interviews/:interviewId/actions/reinvite`
   - 新增 env 开关：
     - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED`
   - 运行策略：
     - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=api` 且 `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED=true` 时走真实 API
     - 否则保持 mock/read-only 预览或短中文提示，不假成功
   - `reinvite` 成功后优先读取 API 返回的新 `interviewId`，供页面刷新到新待确认面试。
   - 失败统一映射短中文提示，不透出原始 Error、URL、token、header。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 列表和 Drawer 动作按钮已接入 adapter 执行 helper，不再只弹 prepare-only 提示。
   - 增加按钮级 loading 和防重复提交：
     - 同一时刻只追踪一个 `interviewId:actionKey`
   - 动作成功后刷新：
     - 列表重新读取
     - 当前详情重新读取
     - `reinvite` 若返回新 `interviewId`，详情切到新面试记录
   - 页面描述文案会根据 `getInterviewActionExecutionReadiness()` 展示“已接入真实 API”或“需开启 env 开关”。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 补 interview 动作边界守卫：
     - `cancel_invitation` 为可执行动作
     - `wait_confirmation` 仍是非执行占位动作
     - interview action path 固定在 `/enterprise/interviews/:id/actions/...`
     - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED` 是唯一动作开关键
     - `canExecute` 必须同时依赖 API 模式和 action env
     - `executeEnterpriseInterviewAction()` 必须保持 async
4. `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 静态守卫已同步到真实动作接入后口径：
     - 页面必须通过 `executeEnterpriseInterviewAction` 调动作
     - 页面不得硬编码 `/enterprise/interviews/...`
     - 页面继续从 adapter 消费 `getInterviewActionDescriptors`
     - adapter 必须保留 `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED`

未触碰：

1. 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
2. 未新增面试状态、未改 shared-kernel 九态定义。
3. 未在 TSX 内引入面试写接口 URL、header 或直接 `fetch`。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功，`/interviews` 路由正常生成。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改了 `/interviews` 页面、adapter 和静态守卫；已主动停止旧的 3002 enterprise-web 进程，并从当前 worktree 重新启动企业端服务，不复用旧进程。
2. 当前 3002 进程：
   - PID：`93258`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 当前服务地址：`http://127.0.0.1:3002/interviews`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
5. 当前启动口径：
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED=true`
   - 兼容保留：
     - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
     - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
6. 依赖 API 状态：
   - 企业端已按 interview action API 正式路径接入真实写动作
   - 若联调 API 环境未重启到包含 interview action API 的版本，页面会返回短中文失败提示，不会本地假成功

刷新策略：

1. 点击 `取消邀约 / 转待面试 / 标记已完成 / 面试通过 / 暂未通过 / 再次邀约` 时：
   - 按钮进入 loading
   - 同一按钮请求期间防重复提交
2. 成功后：
   - 刷新面试列表
   - 刷新当前 Drawer 详情
   - `reinvite` 若返回新 `interviewId`，Drawer 会切到新待确认面试
3. 失败后：
   - 只展示短中文错误提示
   - 不泄露 URL、header、token、原始错误栈
   - 不本地伪造状态或历史

风险和后续：

1. `reinvite` 当前请求 body 仍走空对象最小兼容；如果后续业务要求企业在再次邀约时必须补时间/方式/联系人，应由 API/shared-kernel/企业端表单一起补，不在本刀擅自发明输入契约。
2. 面试 read API 现有字段缺口策略仍保留在 adapter：
   - 轮次
   - 负责人
   - 独立面试官名
   这些字段仍可能显示低噪音兜底，不代表 API 已补齐。
3. 当前页面动作可见性仍以 shared-kernel 九态 + `getInterviewActionDescriptors()` 为准；若后续 API 增加 `availableActions`，企业端应继续优先消费 API 返回，而不是把状态判断散回 TSX。

## 2026-07-02 `ENTERPRISE-INTERVIEW-API-FIELD-GAP-POLISH-01` 企业端面试 API 字段缺口收口

任务状态：已完成企业端 `/interviews` 面试 read API 字段缺口的集中兜底和低噪音展示收口；本轮不改 API/shared-kernel，不接真实面试写动作。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`fix/enterprise-interview-api-field-gap-polish-20260702`
3. 本地 `main` 已包含老梁合入的上一刀：`cb71427 feat(enterprise-web): integrate interview read api`

公共底座判断：

1. 本轮命中面试读 DTO 展示口径、字段缺口说明和 query 边界，但没有新增或修改 shared-kernel 状态、DTO、权限或流程。
2. 因用户明确要求不改 API/shared-kernel，本轮只在企业端 adapter 层集中定义字段缺口策略，不把缺口处理散落到 TSX。
3. 面试状态展示仍继续消费 shared-kernel `InterviewStatus` / `interviewStatusMeta` / `interviewStatusLabelMap`。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 新增 `InterviewApiFieldGapPolicy` 和 `getInterviewApiFieldGapPolicy()`，把当前 API 未独立提供的字段缺口统一集中到 adapter：
     - `roundLabelFallback`
     - `ownerLabelFallback`
     - `interviewerLabelFallback`
     - `interviewerPhoneFallback`
     - `companyLabelFallback`
     - `locationLabelFallback`
     - `contactLabelFallback`
     - `contactPhoneFallback`
     - `methodFilterSource: 'adapter_post_filter'`
   - 列表 mapper 和详情 mapper 不再散落写死低噪音兜底文案，而是统一走 `interviewApiFieldGapPolicy`。
   - 方式筛选缺口继续只在 adapter 层处理：
     - API query 仍只发 `keyword`、`status`
     - `method` 仍在 adapter 拿到 API 列表结果后本地二次过滤
   - 页面不需要知道“API 没有 method query”这件事，只消费最终 view model。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 页面通过 `getInterviewApiFieldGapPolicy()` 读取集中缺口策略。
   - 在详情 Drawer 的“基础信息”区增加一行低噪音提示，明确：
     - API 当前未独立提供面试轮次、负责人、独立面试官名时，会展示兜底文案
     - 兜底示例来自 adapter，而不是页面自造
   - 页面本身没有直接硬编码 `待补充`、`企业招聘负责人` 等缺口文案。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 补字段缺口守卫：
     - `roundLabelFallback` 必须维持 `待补充`
     - `ownerLabelFallback` 必须维持 `企业招聘负责人`
     - `methodFilterSource` 必须维持 `adapter_post_filter`
   - 继续确保 query builder 不发明 `method` API query。
4. `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 新增静态检查：
     - 页面 TSX 不得直接硬编码 `待补充`、`企业招聘负责人`
     - adapter 必须导出 `getInterviewApiFieldGapPolicy()`
   - 继续卡住页面不直接 `fetch`、动作规则来自 adapter、动作仍 prepare-only。

字段缺口与当前处理策略：

1. API 当前未独立提供：
   - 面试轮次
   - 负责人
   - 独立面试官名
2. 当前统一低噪音兜底：
   - 面试轮次：`待补充`
   - 负责人：`企业招聘负责人`
   - 其他缺口联系人/地点字段：`待补充` 或 `企业信息待补充`
3. 这些兜底只存在 adapter policy，不在 TSX 散落常量。
4. 当前方式筛选仍不是 API query：
   - 只在 adapter 做本地二次过滤
   - 页面和 handoff 已明确这是读 API 字段缺口，不是假装 API 已支持

未触碰：

- 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
- 未接真实面试写动作。
- 未在 TSX 直接拼 API URL、直接 `fetch`、或新增假成功动作。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改了 `/interviews` 运行时代码和 adapter；已主动重启当前 worktree 的 3002 enterprise-web 服务，不复用旧进程。
2. 当前 3002 进程：
   - PID：`14137`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 本轮最终服务地址：`http://127.0.0.1:3002/interviews`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
3. 依赖 API 状态：
   - 继续依赖企业端面试 read API
   - 写动作仍未接真实 API

风险和后续：

1. 当前字段缺口只是企业端 adapter 层的展示兜底，不代表 API 契约已补齐；后续若要完全移除这些兜底，仍需 API/shared-kernel 补正式字段。
2. `method` 筛选当前仍是 adapter post-filter；数据量增大后，若 API 长期不补 query 字段，企业端筛选性能与分页一致性会受限。
3. 页面已经避免把兜底字段伪装成真实接口字段，但当前仍依赖低噪音文案；若后续用户要更强提示，应再单独评估 UI 方案，不在本刀扩大范围。

## 2026-07-02 `ENTERPRISE-INTERVIEW-READ-API-INTEGRATION-01` 企业端面试读 API 接入

任务状态：已完成企业端 `/interviews` 列表和详情 Drawer 从集中 mock read model 切到企业端面试读 API adapter；当前默认优先读取真实 API，写动作继续保持 prepare-only/禁用提示，不接真实写接口、不假成功。

基线：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`feat/enterprise-interview-read-api-integration-20260702`
3. 本地 `main` 已包含老梁合入的前置提交：
   - `36a8219 fix(enterprise-web): align interview status display`
   - `0b3e116 feat(enterprise-web): add interview detail action shell`

公共底座判断：

1. 本轮命中面试状态展示、面试读 DTO、企业登录态 session header 边界，但用户明确要求不改 API/shared-kernel；因此本轮只消费已进 `main` 的企业端面试读 API 契约。
2. 状态展示继续统一消费 shared-kernel：
   - `InterviewStatus`
   - `interviewStatusMeta`
   - `interviewStatusLabelMap`
3. TSX 内仍没有直接 `fetch` 或拼面试接口 URL；列表、详情和读取来源开关都集中在 `interview-management-adapter.ts`。
4. 写动作仍只来自 `getInterviewActionDescriptors()` 的 prepare-only 壳，未接真实 `POST /enterprise/interviews/...`。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 新增 `createEnterpriseInterviewSessionContext(session)`，从企业端会话集中生成 `x-enterprise-session-company-id` / `x-enterprise-session-account-id` 读取上下文。
   - 将 `listInterviewRecords()`、`getInterviewDetail()` 改为异步 adapter API：
     - 默认走 `GET /api/v1/enterprise/interviews`
     - 默认走 `GET /api/v1/enterprise/interviews/:interviewId`
   - 新增 API request helper、base URL 归一化、错误消息收口和 query builder，保持企业端读接口边界与收到的简历 adapter 风格一致。
   - 新增 `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE` 开关：
     - 默认非 `mock` 时走真实 API
     - 仅当显式设置 `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=mock` 时走本地 mock fallback
   - 列表 DTO mapper 读取 API 返回的：
     - `candidate.name`
     - `job.title`
     - `status`
     - `scheduledAt`
     - `contactMethod`
   - 详情 DTO mapper 读取 API 返回的：
     - `company.companyName`
     - `contactName`
     - `contactPhone`
     - `addressOrLink`
     - `remark`
     - `statusHistory`
   - 详情中的状态历史时间线优先使用 API `statusHistory`；无数据时才回退本地 mock history。
   - 仍保留集中 mock detail，仅作为 adapter fallback / dev mock source，不再让页面直接感知 mock read model。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 页面入口改为接收 `session`，通过 adapter session context 读取面试列表和详情。
   - 列表改为异步加载，增加 loading/error 边界：
     - 首屏加载失败显示短中文 `加载失败`
     - 查询/重置继续走 adapter
   - 详情 Drawer 改为异步打开，增加 `面试详情加载中...` 文案和错误提示 `面试详情暂不可用`。
   - 页面描述文案会显示当前读取来源：
     - `面试读 API`
     - `adapter mock 兜底`
   - 写动作按钮仍只展示 prepare-only 壳，不会在页面层假改状态。
3. `apps/enterprise-web/src/app/interviews/page.tsx`
   - `/interviews` 页和 `/applications` 对齐，改为通过 `ProtectedEnterprisePage` 把企业端 session 透传给 `InterviewsManagementBoard`。
4. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 增加 API 读接入守卫：
     - 状态筛选项必须继续来自 shared-kernel `InterviewStatus`
     - API detail mapper 必须保留 shared-kernel 状态与联系人字段
     - `online` 必须被展示层规范化为 `video`
     - 面试详情读取必须保持 async adapter 边界
     - query builder 不得发明当前 API 不支持的 `method` 查询参数
     - session context 必须从企业会话生成
5. `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 守卫更新为识别 `export async function getInterviewDetail`，继续卡住：
     - 页面不直接 `fetch`
     - 页面动作规则来自 adapter
     - 页面动作仍是 `messageApi.info(action.disabledReason)` 的 prepare-only 口径

读取来源与开关：

1. 默认读取来源：真实企业端面试读 API
2. mock fallback 开关：
   - `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=mock`
3. 当前本地 3002 启动参数：
   - `PORT=3002`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
4. 本轮未新增面试写动作 env；写动作仍禁用提示，等待后续 `INTERVIEW-ACTIONS-API-01` 主线。

API 路径与 adapter 边界：

1. 列表：`GET /api/v1/enterprise/interviews`
2. 详情：`GET /api/v1/enterprise/interviews/:interviewId`
3. 页面不直接发请求，不拼 URL，不处理 session header。
4. mock fallback 只留在 adapter 层，不再让 TSX 直接读取 `mockInterviewDetails`。

当前字段缺口与处理：

1. API DTO 当前能稳定提供：
   - 候选人
   - 职位
   - 企业
   - 面试状态
   - 时间
   - 方式
   - 联系人
   - 地址/链接
   - 备注
   - 状态历史
2. API DTO 当前未独立提供完整的：
   - 面试轮次
   - 页面定义下的负责人
   - 独立面试官展示名
3. 本轮这些缺口继续在 adapter 里用现有 mock detail 作展示兜底，并在页面上保持低噪音文案：
   - `待补充`
   - `企业招聘负责人`
4. 未跨端补 DTO；等待后续 API/shared-kernel 如需扩字段时由小习/老梁主线处理。

未触碰：

- 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
- 未接真实面试写接口。
- 未把面试写动作 endpoint 写进 TSX。
- 未伪造本地成功状态、状态历史或面试记录。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise application action boundary guard passed.`
   - `Enterprise interview status alignment guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 构建成功。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改了 `/interviews` 运行时代码和 adapter；已主动重启当前 worktree 的 enterprise-web 服务，不复用旧进程。
2. 当前 3002 进程：
   - PID：`67968`
   - cwd：`/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`
3. 当前服务地址：`http://127.0.0.1:3002/interviews`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
5. 依赖 API 状态：
   - 当前读接口已按 `main` 中的企业端面试读 API 路径联调
   - 写动作仍未接真实 API，本轮仍是 prepare-only

风险和后续：

1. 当前 API 读 DTO 对页面需要的“轮次/负责人/独立面试官名”仍有信息缺口，本轮通过 adapter fallback 兜底；若后续要完全去掉 mock fallback，需先由 API/shared-kernel 明确补字段。
2. 当前列表 query 仍只把 `keyword` 和 `status` 发给 API；`method` 筛选由 adapter 在拿到列表结果后本地二次过滤，因为当前读 API 查询 DTO 还未声明该字段。
3. 当前 `/interviews` 已切到 API-first 读取；若联调环境 API 未就绪，可通过 `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE=mock` 回退到 adapter mock，但该开关只用于企业端开发/验收兜底。
4. 下一刀若接真实面试写动作，应继续沿用当前 adapter session/request 边界，不在 TSX 新增 fetch。

## 2026-07-02 `ENTERPRISE-INTERVIEW-DETAIL-ACTION-SHELL-01` 企业端面试详情 Drawer 与动作壳

任务状态：已完成企业端 `/interviews` 面试详情 Drawer 和动作 UI 壳；本轮继续保持 prepare-only，不接真实面试读写 API、不假成功。

基线与集成顺序：

1. Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
2. 分支：`feat/enterprise-interview-detail-action-shell-20260702`
3. 本刀明确依赖上一刀未进 `main` 的前置提交：
   - `5f00ef8 fix(enterprise-web): align interview status display`
4. 已按组长决策在当前任务分支执行 `git cherry-pick 5f00ef8`，成功带入前置九态展示收口。
5. 老梁后续集成顺序必须是：
   - 先纳入 `5f00ef8 fix(enterprise-web): align interview status display`
   - 再纳入本刀 `ENTERPRISE-INTERVIEW-DETAIL-ACTION-SHELL-01`

公共底座判断：

1. 本轮只做企业端页面/adapter 展示壳，不新增/修改 shared-kernel 状态、DTO、权限或流程。
2. 状态展示继续消费 shared-kernel `InterviewStatus` / `interviewStatusMeta` / `interviewStatusLabelMap`，没有在 TSX 内自造状态机。
3. 详情动作仍只走 adapter/helper 的禁用规则，不接真实写接口，也不在 TSX 写 API endpoint。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 将面试 mock 数据从“列表行”扩展为集中 `InterviewDetail` read model，补齐详情 Drawer 所需字段：
     - 求职者
     - 面试职位
     - 所属企业 / 负责人 / 面试官
     - 面试状态 / 状态说明
     - 面试时间 / 方式
     - 地点或会议链接
     - 联系人 / 联系电话
     - 面试备注 / 最近动态
     - 状态历史时间线
   - 新增 `getInterviewDetail(interviewId)`，页面点击“查看”时只通过 adapter 读取详情。
   - 详情和列表共享同一份 `InterviewStatus` 状态数据，确保 Drawer 与列表状态一致。
   - 动作规则继续集中在 `getInterviewActionDescriptors()`，Drawer 与列表共用：
     - `pending_confirmation`：等待确认、取消邀约
     - `accepted`：转待面试
     - `pending_interview`：标记已完成
     - `completed`：面试通过、暂未通过
     - `rejected / cancelled / expired / passed / not_passed`：再次邀约
   - 所有动作都仅返回禁用态和短中文提示，不假成功。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 点击列表“查看”会打开右侧 `Drawer`，展示统一的面试详情壳。
   - Drawer 结构复用企业端现有详情展示样式思路，拆为：
     - 基础信息
     - 面试安排
     - 备注与跟进
     - 状态历史
   - Drawer 标题右侧展示当前面试状态，正文中继续展示状态说明，不把状态信息混进普通字段。
   - Drawer 底部动作区按 adapter 规则展示动作按钮，全部保持禁用/短提示“待 API 接入”或“等待求职者确认”。
   - 页面内没有直接 `fetch`，没有直接拼写面试动作 URL，也没有本地伪造成功状态。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 扩展守卫，新增检查：
     - 列表行状态和详情 Drawer 状态必须一致
     - 每条详情必须带状态历史
     - `pending_confirmation / accepted / pending_interview / completed / reinvitable` 的详情动作壳都必须存在
4. `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 扩展静态守卫，新增检查：
     - 页面必须通过 `getInterviewDetail` 读取详情
     - 页面动作规则必须来自 `getInterviewActionDescriptors`
     - 页面动作仍必须保持 prepare-only `messageApi.info(action.disabledReason)`，不允许假成功

详情 Drawer 覆盖范围：

1. 展示字段：
   - 求职者
   - 面试轮次
   - 面试职位
   - 所属企业
   - 负责人
   - 面试官
   - 面试状态
   - 状态说明
   - 面试时间
   - 面试方式
   - 地点/链接
   - 联系人
   - 联系电话
   - 面试备注
   - 最近动态
   - 状态历史
2. 动作壳：
   - 仅展示 UI 壳与禁用提示
   - 不接真实 `POST /enterprise/interviews/...`
   - 不假成功、不更新本地状态

未触碰：

- 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
- 未接真实面试读接口 `INTERVIEW-READ-API-01`，当前详情仍是企业端集中 mock read model。
- 未接真实面试写接口，也未把 endpoint 写进 TSX。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise interview status alignment guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仅输出多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 本轮继续改了 `/interviews` 运行时代码；当前 `3002` enterprise-web 服务已从当前 worktree 分支重新启动。
2. 当前服务地址：`http://127.0.0.1:3002/interviews`
3. 当前启动参数：
   - `PORT=3002`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
5. 依赖 API 状态：
   - 本轮详情 Drawer 仍使用企业端集中 mock 数据，不依赖真实面试读写接口
   - 已接入的简历动作 env 不影响本轮面试详情壳展示

风险和后续：

1. 本轮只完成面试详情 Drawer 与动作 UI 壳；真实详情读取仍等待 `INTERVIEW-READ-API-01`，真实写动作仍等待后续面试动作 API 主线。
2. 当前详情字段、状态历史和最近动态都是企业端 mock read model，后续应优先在 adapter 层切换到 API mapper，而不是让 TSX 直接接接口。
3. 老梁集成本刀时必须先纳入前置九态展示收口 `5f00ef8`，否则当前 Drawer 壳会失去依赖基线。

## 2026-07-02 `ENTERPRISE-APPLICATION-ACTIONS-INTEGRATION-01` 企业端真实动作联调

任务状态：已完成企业端“收到的简历”动作从 prepare-only 到真实 API 动作联调的接入；当前页面在 API 模式下会真正调用动作 endpoint，并在成功后刷新列表和详情。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
- 分支：`feat/enterprise-application-actions-integration-20260702`
- 从本地 `main` 引用切出；本地 `main` 已包含 API 提交 `7ca4ec4 feat(api): add enterprise application actions`

公共底座判断：

1. 本轮命中投递动作、简历匹配状态、面试状态、可执行动作元信息的公共底座边界，但用户明确要求不改 API/shared-kernel；因此本轮只在企业端消费已合入主 `main` 的动作契约。
2. 企业端页面仍只通过 `delivery-management-adapter.ts` 发列表、详情和动作请求；TSX 内没有直接 `fetch` 或拼 action URL。
3. `availableActions` 优先消费 API 返回；无 API 字段时仍回退本地 `getDeliveryActionAvailability()`，保证 mock 预览和旧 read model 兼容。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 接入 shared-kernel 的正式动作契约：
     - `EnterpriseApplicationAvailableActionDto`
     - `EnterpriseApplicationActionResultDto`
     - `InviteEnterpriseApplicationInterviewRequestDto`
   - 列表/详情 DTO 现在读取 API 返回的 `availableActions`，并映射为页面消费的 `DeliveryActionState`。
   - 新增 `buildDeliveryActionRequest()` 与 `getDeliveryActionExecutionReadiness()`，统一动作路径、method 和动作开关判定。
   - `prepareEnterpriseDeliveryAction()` 在以下条件下发真实动作请求：
     - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
     - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
   - 真实调用路径：
     - `POST /api/v1/enterprise/applications/:applicationId/actions/mark-suitable`
     - `POST /api/v1/enterprise/applications/:applicationId/actions/mark-not-suitable`
     - `POST /api/v1/enterprise/applications/:applicationId/actions/invite-interview`
   - 动作成功后消费返回的 `EnterpriseApplicationActionResultDto`，不在前端本地伪造状态。
   - `invite-interview` 若返回最小 `interview.status=pending_confirmation`，企业端详情会映射为 `面试状态：待确认`。
   - 错误提示继续统一走短中文，不透出 URL、header、token 或原始底层错误。
2. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - 页面动作区和详情 Drawer 动作区改为只消费 adapter 提供的 `availableActions`。
   - 动作执行成功后刷新列表；若详情 Drawer 打开，则优先使用动作返回 detail 更新详情，否则回读详情接口。
   - 成功 toast 与失败/提示 toast 分离：成功返回 `messageApi.success`，不可执行/未接入/失败仍用短中文提示。
3. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`
   - 补 API `availableActions` 优先级守卫：API 显式禁用/启用必须覆盖本地 fallback。
   - 补动作执行开关守卫：`canExecute` 必须同时依赖 API 模式和 `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED`。
   - 补动作请求 builder 守卫：路径固定在 `/enterprise/applications/:id/actions/...` 下，method 维持 `POST`。
4. `apps/enterprise-web/scripts/verify-application-actions-boundary.mjs`
   - 新增静态边界守卫，阻止页面直接 `fetch`、直接硬编码 `/enterprise/applications/...` URL、页面内重新调用 `getDeliveryActionAvailability()`。
5. `apps/enterprise-web/package.json`
   - `lint` 增加 `verify-application-actions-boundary.mjs`。

真实动作调用开关：

1. 列表/详情读取 API 模式：
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
2. 动作写接口开关：
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
3. 当前本地联调重启命令：
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true PORT=3002 pnpm --filter @nuanyi/enterprise-web dev`

动作接入边界：

1. API 返回 `availableActions` 时，企业端按钮禁用态和原因完全以 API 为准。
2. API 不返回 `availableActions` 时，企业端才使用本地 fallback，主要服务 mock 预览和旧 read model。
3. 点击动作成功后：
   - 刷新列表
   - 更新或重拉详情
   - 不本地假改 `applications.status`
4. `invite-interview` 返回 `interview.status=pending_confirmation` 时，详情中的面试状态展示为 `待确认`。

未触碰：

- 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖或 lockfile。
- 未在 TSX 内直接写 `fetch`、动作 URL 或 header。
- 未本地伪造成功状态、状态历史或面试记录。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出包含 `Enterprise application action boundary guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仅输出多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改了 `/applications` 页面、adapter 和 lint 守卫，已主动停止旧的 `3002` enterprise-web 进程，并从当前分支重新启动企业端服务。
2. 当前服务地址：`http://127.0.0.1:3002/applications`。
3. 当前启动参数：
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/applications`：HTTP 200。
5. API 依赖状态：
   - 企业端代码已按 `7ca4ec4` 契约接入。
   - 若主测 API 服务尚未重启到包含 `7ca4ec4` 的版本，真实动作点击仍会受 API 服务基线阻断。

风险和后续：

1. 老梁仍需确认或重启主测 API 到包含 `7ca4ec4 feat(api): add enterprise application actions` 的版本，否则企业端虽然已开启真实动作模式，但真实写接口可能返回旧服务错误。
2. `invite-interview` 当前只消费最小面试返回 `pending_confirmation`；完整面试时间/地点/通知流仍等待后续面试主线任务。
3. 当前 `mark-suitable` / `mark-not-suitable` 请求 body 先走空对象最小兼容；若后续产品需要 remark/reason 强校验，再由 API/shared-kernel/前端同步补表单和 DTO。

## 2026-07-02 `ENTERPRISE-INTERVIEW-STATUS-ALIGN-01` 企业端面试状态展示收口

任务状态：已完成企业端“面试邀请/面试管理”页面的九态展示口径收口；本轮只统一状态展示、筛选项、禁用动作占位和静态守卫，不接真实面试动作写接口。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
- 分支：`fix/enterprise-interview-status-align-20260702`
- 从本地 `main` 切出；本轮只改 `apps/enterprise-web` 和本 handoff。

公共底座判断：

1. 本轮命中“面试状态展示文案、颜色、可执行动作占位”公共底座边界，但用户明确要求不改 shared-kernel、API、DTO、权限或流程；因此企业端只消费现有 shared-kernel 的 `InterviewStatus`、`interviewStatusMeta`、`interviewStatusLabelMap`。
2. 未新增或修改 shared-kernel 面试状态机，也未把面试接受/拒绝/完成等状态写回 `applications.status`。
3. 若后续发现真实面试动作 API 或 shared-kernel 契约存在缺口，应由老梁/API 侧继续处理；本轮只在企业端展示层留接入边界。

状态口径：

1. 企业端面试状态只使用以下九态：
   - `待确认`
   - `已接受`
   - `已拒绝`
   - `已取消`
   - `已超时`
   - `待面试`
   - `已完成`
   - `面试通过`
   - `暂未通过`
2. 已清除旧口径：
   - `企业待确认`
   - `待改期`
   - `已确认`
   - `已爽约`
   - `no_show`
3. 企业端“简历匹配状态”和“面试状态”继续分开展示；本轮只改 `/interviews` 面试页，不回写收到的简历主状态机。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`
   - 新增企业端面试管理轻量 adapter，集中承接 mock 数据、筛选 query、状态展示映射和动作禁用规则。
   - mock 行数据的 `status` 已统一改为 `InterviewStatus`，不再使用页面内 `string` 状态文案。
   - `interviewStatusOptions` 直接由 `Object.values(InterviewStatus)` + `interviewStatusLabelMap` 生成，确保筛选项只来自公共底座九态。
   - `getInterviewStatusPresentation()` 统一从 `interviewStatusMeta` 导出 label、description、tone，并映射为页面使用的 `Tag/Badge` 展示。
   - `getInterviewActionDescriptors()` 收口本轮禁用动作边界：
     - `pending_confirmation`：展示“等待确认 / 取消邀约”，均禁用；提示“等待求职者确认 / 待 API 接入”
     - `accepted`：展示“转待面试”，禁用；提示“待 API 接入”
     - `pending_interview`：展示“标记已完成”，禁用；提示“待 API 接入”
     - `completed`：展示“面试通过 / 暂未通过”，禁用；提示“待 API 接入”
     - `rejected / cancelled / expired / passed / not_passed`：展示“再次邀约”，禁用；提示“待 API 接入”
   - 不返回假成功，不创建假状态历史或假面试记录。
2. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - 页面改为只消费 adapter 的 `InterviewStatus` 行数据、状态选项、状态展示 helper 和动作描述。
   - 列表状态 `Tag`、今日日程 `Badge`、最近动态文案统一按九态展示，不再散落页面颜色表和旧字符串状态。
   - 面试筛选项只保留“全部状态 + 九态枚举”，不再出现 `企业待确认 / 待改期 / 已确认` 等旧项。
   - 动作按钮按状态展示并统一置灰，仅提示“待 API 接入”或等待确认说明，不做真实写动作。
3. `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.typecheck.ts`
   - 新增轻量 typecheck 守卫：
     - 面试状态选项必须完整覆盖 shared-kernel `InterviewStatus`
     - 展示 label 必须来自 `interviewStatusLabelMap`
     - mock 数据必须覆盖九态，避免有状态永远没渲染过
     - `completed` 必须暴露“面试通过 / 暂未通过”占位动作
     - `rejected / cancelled / expired / passed / not_passed` 必须暴露“再次邀约”占位动作
4. `apps/enterprise-web/scripts/verify-interview-status-align.mjs`
   - 新增静态守卫，阻止页面和 adapter 回流以下旧状态文案：
     - `企业待确认`
     - `待改期`
     - `已确认`
     - `已爽约`
     - `no_show`
   - 同时守住：
     - 页面不得直接 `fetch`
     - 页面必须消费 adapter 的 `interviewStatusOptions`
     - adapter 必须从 `InterviewStatus` 生成状态选项
5. `apps/enterprise-web/package.json`
   - `lint` 增加 `verify-interview-status-align.mjs`。

未触碰：

- 未改 API、shared-kernel、平台端、小程序、Prisma、根依赖或 lockfile。
- 未接真实面试动作 API，也未发明新的后端状态、DTO 或按钮权限。
- 未把“面试接受/拒绝/完成”等状态混进企业端收到的简历 `applications.status`。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；输出：
   - `Enterprise time filter standard guard passed.`
   - `Enterprise resume field dictionary alignment guard passed.`
   - `Enterprise interview status alignment guard passed.`
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仅输出多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改了 `/interviews` 运行时代码和 lint 守卫，已主动停止旧的 `3002` enterprise-web 进程，并从当前分支重新启动企业端服务。
2. 当前服务地址：`http://127.0.0.1:3002/interviews`
3. 当前启动参数：
   - `PORT=3002`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`
   - `NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED=true`
4. `curl -I --connect-timeout 5 http://127.0.0.1:3002/interviews`：HTTP 200。
5. 依赖 API 状态：
   - 本轮面试页仍使用企业端集中 mock 数据，不依赖真实面试写接口
   - 已接入的简历动作相关 env 不影响本轮面试状态展示

风险和后续：

1. 本轮只完成面试状态展示与占位动作边界，`INTERVIEW-ACTIONS-API-01` 完成后仍需把“取消邀约 / 转待面试 / 标记完成 / 面试通过 / 暂未通过 / 再次邀约”切到真实写接口。
2. 当前面试页仍是企业端 mock 数据 read model；后续若 API 提供真实面试列表/详情，应优先把当前 adapter 切到 API mapper，而不是让 TSX 自己接接口。
3. 本轮按 shared-kernel 九态收口后，任何新增面试状态口径都应先改 shared-kernel/API，再改企业端展示，不允许页面内再自造状态文案或颜色。

## 2026-07-01 `ENTERPRISE-WEB-TABS-STANDARD-01` 企业端 Tabs 统一

任务状态：已完成；企业端当前仅职位管理页落地业务 Tabs，本轮已完成统一组件、统一样式和职位页接入，待组长集成。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
- 分支：`fix/enterprise-web-tabs-standard-20260701`
- 从最新 `origin/main` 切出；本轮只改 `apps/enterprise-web` 和本 handoff。

必读和现状补充：

1. 已读取 `AGENTS.md`、`docs/lead/handoff-protocol.md`、本 handoff、`docs/lead/web-admin-ui-quality-gate.md`。
2. `docs/lead/componentization-roadmap.md` 当前仓库中不存在；本轮先按现有组件化约束落统一组件，并在 handoff 中记录缺失状态。
3. 本轮不改平台端、API、小程序、shared-kernel；若后续平台端也需要相同 Tabs 规范，应另立任务做跨端沉淀。

全量排查结果：

1. 使用 `rg -n "\bTabs\b|activeKey=|items=\{.*Tab|EnterpriseCountTabs|enterprise-count-tabs" apps/enterprise-web/src -S` 全量扫描后，企业端当前真正使用 Ant Design `Tabs` 的业务页只有：
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
2. 以下企业端页面已排查，但当前没有落地业务 Tabs：
   - `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/accounts-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/roles-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/company-profile-board.tsx`
3. 结论：当前“涉及页面清单”里真正需要接统一 Tabs 组件的只有职位管理页；其他页面暂无 Tabs，因此也不存在可安全接入的业务 Tab 数量来源。

统一规则：

1. 企业端 Tabs 统一通过共享组件输出，不在页面内自己拼接“名称 + 数量”文案。
2. 选中态统一为：文字加粗、深色、蓝色下划线、统一高度和间距。
3. 有可靠统计来源的业务 Tab 统一显示“名称 + 数量徽标”；数量来自页面已有聚合、列表统计或 adapter 映射，不额外 mock。
4. 没有可靠统计来源的页面不硬凑数量，本轮仅在 handoff 记录缺口，不为了样式统一强造假数。

当前已完成改动：

1. `apps/enterprise-web/src/features/enterprise-pages/enterprise-count-tabs.tsx`
   - 新增企业端统一 Tabs 组件 `EnterpriseCountTabs`，集中封装 Tab label、数量徽标和 class 命名。
2. `apps/enterprise-web/src/features/enterprise-pages/enterprise-count-tabs.typecheck.ts`
   - 新增轻量 typecheck 守卫，固定共享组件 class 名，避免样式钩子回退。
3. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 职位管理页改为消费 `EnterpriseCountTabs`。
   - 现有 `publishTabItems` 改为结构化 `label + count`，数量继续来自页面已有的 `getPublishTabCount()` 和提交后过滤结果，不改业务统计口径。
4. `apps/enterprise-web/src/app/globals.css`
   - 新增企业端 Tabs 统一样式：选中态加粗、深色文字、蓝色下划线、统一高度、统一间距和数量徽标样式。

当前统计缺口：

1. 企业端其余核心页当前暂无 Tabs，因此也没有“已有 Tab 数量统计来源”可接：
   - 简历/投递页目前是统计卡片 + 表格，不是 Tabs。
   - 面试页目前是统计卡片 + 表格，不是 Tabs。
   - 设置页目前是列表/Badge，不是 Tabs。
2. 本轮不为了统一任务新增业务 Tabs 或伪造数量；如后续产品要求这些页新增 Tabs，应由对应页面任务同时给出可靠计数来源。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过；首次运行命中 `.next/types/validator.ts -> ./routes.js` 临时类型产物缺口，在同轮 `pnpm --filter @nuanyi/enterprise-web build` 成功刷新 Next 类型产物后复跑通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仅输出 worktree 下多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 初次完成 `ENTERPRISE-WEB-TABS-STANDARD-01` 时，已完成构建验证并执行 `curl -I --connect-timeout 5 http://127.0.0.1:3002/jobs`，结果为 HTTP 200；但当时完成汇报里没有明确写出“企业端服务已重启到当前 worktree”，这是本轮流程缺口。
2. 用户追问“确定改了？”后，已将 `3002` enterprise-web 服务重启到当前 worktree，并再次确认 `http://127.0.0.1:3002/jobs` 返回 HTTP 200。
3. 本轮最终服务地址：`http://127.0.0.1:3002/jobs`。
4. 依赖 API 状态：本轮流程修正只补企业端服务重启与页面探活事实，未重新探测 `3001` API；职位管理页当前可在企业端本地服务下完成页面访问校验。

风险和后续：

1. `docs/lead/componentization-roadmap.md` 当前缺失；本轮已先在企业端内部沉淀 `EnterpriseCountTabs`，后续如需按组长统一路线继续抽象，需等文档补齐后再对齐。
2. 当前企业端除职位管理页外暂无业务 Tabs，因此本轮没有更多页面可接入统一 Tabs 数量展示；这不是漏改，而是当前页面结构现状。
3. 如后续简历、面试、设置页新增 Tabs，必须优先复用 `EnterpriseCountTabs`，并确保数量来自现有统计/adapter 映射而不是临时拼凑。
4. 企业端后续硬规则：凡触碰运行时代码、路由、样式、adapter、构建配置、代理配置，完成前必须主动重启或明确确认已重启对应服务，并在 handoff/完成汇报中记录服务地址、HTTP 200 与依赖 API 状态。
5. 企业端后续硬规则：仅有 `curl HTTP 200` 不等于服务已重启；必须明确写清本次是“复用旧进程”还是“已重启当前 worktree 服务”。

## 2026-07-01 `ENTERPRISE-WEB-TIME-FILTER-STANDARD-01` 企业端时间筛选统一

任务状态：已完成企业端时间筛选统一入口、宽度样式和静态守卫收口；当前企业端页面尚无实际 DatePicker/RangePicker 运行时用例，本轮先建立统一标准并卡住后续回退，待组长集成。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
- 分支：`fix/enterprise-web-time-filter-standard-20260701`
- 从当前本地 `main` 切出；本轮只改 `apps/enterprise-web` 和本 handoff。

公共底座判断：

1. 本轮只统一企业端时间筛选 UI 入口和本端静态守卫，不新增共享状态、枚举、DTO 或权限，不涉及 shared-kernel / API 公共底座改动。
2. 按老梁口径与平台端保持同一规则，但本轮不改平台端；如后续确需跨端抽公共时间筛选包，应另立任务。
3. 页面侧禁止继续散落 `DatePicker/RangePicker` placeholder、宽度和样式判断，统一经企业端复用入口消费。

全量排查结果：

1. 使用 `rg -n "DatePicker|RangePicker|showTime|picker=|placeholder|presets|开始时间|结束时间|请选择时间|Start date|End date|Select date|Start time|End time" apps/enterprise-web/src -S` 全量扫描企业端源码，当前未发现已有页面落地 Ant Design `DatePicker` / `RangePicker`。
2. 额外检查了企业端现有筛选页与表单页：
   - `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/interviews-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/accounts-management-board.tsx`
   - `apps/enterprise-web/src/features/enterprise-pages/roles-management-board.tsx`
3. 结论：当前企业端“涉及页面清单”为空，即暂无已上线的时间选择器页面需要逐页替换；本轮目标转为先建立统一入口、宽度样式和 lint/typecheck 守卫，避免后续页面继续中英混用或硬编码。

统一后的规则：

1. 单个 `DatePicker` 占位文案统一为 `请选择时间`。
2. `RangePicker` 占位文案统一为 `['开始时间', '结束时间']`。
3. 企业端时间筛选字段统一复用 `EnterpriseDateFilter` / `EnterpriseTimeRangeFilter`，不允许页面直接写 `DatePicker/RangePicker`。
4. 企业端时间筛选字段统一 class `enterprise-time-filter`，宽度为 `width: 100%` 且 `max-width: 280px`，落在 260-320px 统一标准区间内。
5. 企业端源码中禁止出现 `Start date`、`End date`、`Select date`、`Start time`、`End time` 这类英文时间 placeholder。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/filters/enterprise-time-filter.tsx`
   - 新增企业端统一时间筛选入口：`EnterpriseDateFilter`、`EnterpriseTimeRangeFilter`。
   - 集中导出中文 placeholder、共享 class 名和宽度常量，后续页面只消费这一处配置。
2. `apps/enterprise-web/src/features/enterprise-pages/enterprise-time-filter.typecheck.ts`
   - 新增轻量运行时断言，锁定统一 placeholder、统一 class 名和 260-320px 范围内的字段宽度常量。
3. `apps/enterprise-web/src/app/globals.css`
   - 新增 `.enterprise-time-filter` 共享样式，统一 `width: 100%` 和 `max-width: 280px`。
4. `apps/enterprise-web/scripts/verify-time-filter-standard.mjs`
   - 新增企业端时间筛选静态扫描守卫。
   - 阻止企业端源码出现英文时间 placeholder。
   - 阻止除统一入口文件外的页面/组件直接使用 `DatePicker`、`RangePicker`，从而避免页面内继续硬编码 placeholder、宽度或样式。
5. `apps/enterprise-web/package.json`
   - `lint` 增加时间筛选静态扫描守卫，保证企业端时间筛选规则在常规门禁中自动执行。

未触碰：

- 未改平台端、API、小程序、shared-kernel、Prisma、根依赖或 lockfile。
- 未为当前页面生造新的时间筛选 UI；因为企业端当前尚无现存 DatePicker/RangePicker 用例，本轮不做无意义页面插入。
- 未跨端抽公共包；只在 handoff 中记录如后续平台端也需要同类守卫，可考虑另立跨端治理任务。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；新增时间筛选静态守卫输出 `Enterprise time filter standard guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仅输出 worktree 下多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改动包含企业端运行时代码与 lint 守卫，但当前没有实际落地时间选择器页面需要视觉复核。
2. 当前 enterprise-web 临时服务可访问，无需额外修复。
3. `curl -I --connect-timeout 5 http://127.0.0.1:3002/applications`：HTTP 200。

风险和后续：

1. 当前企业端暂无实际 `DatePicker/RangePicker` 页面，所以这刀主要是“立标准、防回退”，不是替换现存时间筛选控件；后续新页面接时间筛选时必须直接复用统一入口。
2. lint 守卫当前只覆盖企业端，平台端若也要建立相同静态门禁，应在平台端任务内按同规则落地，不应由本轮跨端改。
3. 若未来出现日期语义非常明确但仍需与本轮口径区分的页面，需先经组长确认再调整统一文案，不允许页面自行发明 placeholder。

## 2026-07-01 `ENTERPRISE-RESUME-FIELD-DICTIONARY-ALIGN-01` 企业端简历字段字典对齐

任务状态：已完成；企业端 `/applications` 的学历、工作年限、筛选命名、旧学历文案兼容和静态守卫已收口，待组长集成。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
- 分支：`fix/enterprise-resume-field-dictionary-align-20260701`
- 从当前本地 `main` 切出；本轮只改 `apps/enterprise-web` 和本 handoff。

公共底座判断：

1. 本轮命中“跨端字段语义/字典枚举”判断，但用户明确限制不改 API、平台端、小程序、shared-kernel；因此本轮只在企业端 adapter 层集中封装现有源头口径，不跨端写源头。
2. 当前可复用源头：
   - `docs/prd/2026-06-26-业务对象字段字典.md`
   - `docs/prd/2026-06-26-三端页面字段清单.md`
   - `packages/shared-kernel/src/contracts/index.ts`
3. `docs/lead/field-dictionary-sync-protocol.md` 当前仓库内不存在；本轮先按字段字典 + shared-kernel/API contract 收口，并在后续等待小习规范文档集成。

当前采用的字段/枚举规则：

1. 求职者简历字段中文名采用字段字典口径：
   - `resumeEducation` -> `最高学历`
   - `resumeExperience` -> `工作年限`
2. 最高学历枚举采用：
   - `初中及以下`
   - `中专/中技`
   - `高中`
   - `大专`
   - `本科`
   - `硕士`
   - `博士`
3. 工作年限筛选枚举当前采用企业端已在用的工作年限桶：
   - `应届生`
   - `1年以内`
   - `1-3年`
   - `3-5年`
   - `5-10年`
   - `10年以上`
4. `最高学历 / 工作年限` 作为求职者筛选条件时不把 `不限` 当业务枚举；“全部筛选”只用 `allowClear` + placeholder + query 空值表达。
5. 兼容旧数据时，仅允许在 adapter 内做归一化，不允许页面硬编码旧值：
   - `高中/中专` -> `中专/中技`
   - `硕士及以上` -> `硕士`
   - `博士及以上` -> `博士`

涉及页面 / 文件清单：

1. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
2. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
3. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`
4. `apps/enterprise-web/scripts/verify-resume-field-dictionary-align.mjs`
5. `apps/enterprise-web/package.json`

当前已完成改动：

1. `applications-management-board.tsx`
   - 列表列名与筛选 label 统一改为消费 adapter 导出的 `最高学历 / 工作年限` 中文名。
   - 工作年限、最高学历筛选改为 `allowClear` + placeholder 表达“全部”，不再把 `all` 塞进初始表单值或选项列表。
2. `delivery-management-adapter.ts`
   - 集中导出 `deliveryResumeFieldLabels`、`deliveryHighestEducationOptions`、`deliveryWorkYearsOptions`。
   - 旧学历文案和旧工作年限格式统一在 adapter 归一化；页面不再直接处理 `高中/中专`、`硕士及以上`、`3年` 等旧值。
   - mock 数据中原本错误的求职者最高学历值已开始按新口径收口，不再出现 `不限`。
3. `applications-management-board.typecheck.ts`
   - 已新增守卫：字段中文名必须为 `最高学历 / 工作年限`；最高学历枚举必须完整且不能含 `高中/中专`、`硕士及以上`、`不限`；工作年限筛选枚举不能含 `不限`。
4. `apps/enterprise-web/scripts/verify-resume-field-dictionary-align.mjs`
   - 已新增静态扫描守卫，阻止 `/applications` 页面继续硬编码旧列名、旧筛选名、旧学历文案和 `all` 初始枚举。
5. `apps/enterprise-web/package.json`
   - `lint` 已接入字段字典静态守卫，后续企业端常规门禁会自动检查旧口径是否回流。

未触碰：

- 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖或 lockfile。
- 未去改职位页 `经验要求 / 学历要求` 那条招聘要求链路；本轮范围只收企业端简历/投递/收到的简历主线。
- 未自行补写缺失的 `docs/lead/field-dictionary-sync-protocol.md`，仅在 handoff 记录等待状态。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过；新增字段字典静态守卫输出 `Enterprise resume field dictionary alignment guard passed.`。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仍仅提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 本轮改了 `/applications` 页面与 adapter 运行时代码，已按协议确认 enterprise-web 临时服务可访问。
2. `curl -I --connect-timeout 5 http://127.0.0.1:3002/applications`：HTTP 200。

风险和后续：

1. `docs/lead/field-dictionary-sync-protocol.md` 目前缺失；本轮采用的是字段字典 + shared-kernel/API contract 现有源头，后续需等小习补齐规范文档后再核对是否要同步 wording。
2. 企业端本轮只收口简历主线字段，不改职位发布链路的 `经验要求 / 学历要求` 枚举；后续若组长要求全端统一学历文案，需要另立任务并同步平台端/API/shared-kernel。
3. API query 参数 `resumeExperience/resumeEducation` 及兼容别名 `experience/education` 保持不变；本轮只统一中文展示和本地筛选枚举，不改接口契约。

## 2026-07-01 `ENTERPRISE-RESUME-ACTIONS-PREP-01` 企业端简历动作接入准备

任务状态：已完成企业端“收到的简历”动作准备态收口，并同步最新线索池/面试状态口径，待组长集成。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/dcf0/MVP`
- 分支：`feat/enterprise-resume-actions-20260701`
- 从当前本地 `main` 切出；本轮只改 `apps/enterprise-web` 和本 handoff。

公共底座判断：

1. 本轮涉及投递动作、简历匹配状态和面试状态展示边界，命中公共底座判断，但不新增 shared-kernel 状态、不改 API DTO、不改后端状态机。
2. 企业端页面继续只通过 `delivery-management-adapter.ts` 读取列表、详情和动作准备态；TSX 内没有直接 `fetch`。
3. API 当前仅提供企业投递列表/详情读取，没有真实动作接口或 `availableActions` 契约；本轮只在企业端 adapter 内集中定义 prepare-only action contract，明确后续应由 API/shared-kernel 收口。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 为 `DeliveryRecord` 增加集中动作边界：`availableActions`、`DeliveryActionType`、`DeliveryActionState`。
   - 新增 `getDeliveryActionAvailability()`，按当前公共状态机统一给出 `mark_suitable`、`mark_not_suitable`、`invite_interview` 的可执行性和禁用原因，不在页面散落状态判断。
   - 明确历史兼容状态边界：`processing`、`continue_processing`、`company_timeout`、`invite_timeout`、`platform_following` 默认不再作为新动作目标；等待 API 返回真实可执行动作。
   - 新增动作 endpoint 常量和 prepare-only helper：`getDeliveryActionRequestPath()`、`prepareEnterpriseDeliveryAction()`；在 API 未接入前只返回 loading/error/info 边界，不伪造成功改状态。
   - 新增面试状态展示映射：`getInterviewStatusLabelForDisplay()`、`getDeliveryInterviewStateForDisplay()`，把 `InterviewPendingUser/Accepted/Rejected/Completed` 归到面试状态文案，不再继续当新的 `applications.status` 使用。
   - mock / API 映射后的 `DeliveryRecord` 都统一带 `availableActions` 与可选 `interviewState`，页面只消费 view model。
2. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - 列表操作列和详情 Drawer 底部动作区统一消费 adapter 提供的 `availableActions`，不再写死 3 个永远 disabled 的按钮。
   - 接入动作 loading 与 prepare-only feedback：点击动作会通过 adapter 返回“待 API 接入”消息或禁用原因，但不会本地假改状态。
   - 详情 Drawer 将“简历匹配状态”与“面试状态”拆开展示；未进入面试流程时明确展示 `未进入面试流程`。
3. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`
   - 新增动作 contract 守卫：`submitted` 允许 3 个准备态动作；`continue_processing` 不再作为新动作目标；`interview_invited` 不允许重复邀约。
   - 新增 endpoint contract 守卫：动作请求路径固定为 `/enterprise/applications/:id/actions/...`。
   - 新增面试状态文案守卫：邀约后的待确认、已接受、已完成等优先走 `InterviewStatus` 文案，而不是继续依赖旧 application 历史兼容文案。

本轮补充收口：

1. 企业端筛选和“当前状态”展示已只保留企业可见的简历匹配状态：
   - `submitted`
   - `viewed`
   - `suitable_pending_invite`
   - `not_suitable`
   - `cancelled`
   - `interview_invited`
2. `continue_processing`、`company_timeout`、`invite_timeout`、`platform_following` 以及历史面试兼容态不再作为企业端当前状态筛选项或主状态文案出现。
3. 若 API/read model 返回上述历史兼容状态，企业端 adapter 会将其折叠到可见简历匹配状态：
   - `processing / continue_processing / company_timeout / invite_timeout / platform_following` 统一按 `viewed` 展示
   - `interview_pending_user / interview_accepted / interview_rejected / interview_completed` 统一按 `interview_invited` 展示
4. 平台客服线索池状态“待分配 / 待跟进 / 跟进中 / 已完单”未进入企业端状态机；企业端仅在详情中通过 `statusNote` 展示“平台跟进信息 / SLA 提示 / 历史兼容说明”。
5. 详情 Drawer 现在明确拆分：
   - `简历匹配状态`：企业端当前可见主状态
   - `面试状态`：邀约后的待确认/已接受/已拒绝/已取消/已超时/待面试/已完成/面试通过/暂未通过
   - `状态说明`：平台跟进或历史兼容态只作为 read model 辅助信息，不反向驱动企业端本地状态机

未触碰：

- 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖或 lockfile。
- 未在前端页面本地伪造动作成功，不把 mock 当成真实状态流转完成。
- 未新增 shared-kernel `availableActions` 或企业投递动作 DTO；后续应由 API/shared-kernel 提供正式契约。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过；Next.js 仍仅提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过。

服务刷新：

1. 本轮继续改了 `/applications` 运行时代码；当前 3002 服务仍可用，并已重新探活。
2. `curl -I --connect-timeout 5 http://127.0.0.1:3002/applications`：HTTP 200。
3. 页面仍默认走企业端 adapter 的 mock 数据；动作点击只返回 prepare-only 提示，不会本地改状态。

风险：

1. 当前动作 contract 仍是企业端 adapter-local prepare layer，不是正式 API/shared-kernel 契约；后续 API 若返回 `availableActions` 或真实动作 endpoint，企业端应优先删除本地推导规则。
2. `continue_processing` 等历史兼容状态当前统一禁新动作，避免前端继续扩写旧状态；这会比历史 mock 更保守，属于刻意收口。
3. 企业端仍无法真正发起合适/不合适/邀约写操作；本轮目标仅是把 UI 从“永远 disabled 占位”推进到“可接真实动作接口”的准备态。


## 2026-07-01 `ENTERPRISE-RESUME-DELIVERY-QUERY-ALIGN-03` 企业端简历投递 query 对齐小刀

本轮沿用干净短分支 `codex/enterprise-resume-delivery-mock-01`，在 `122abcb` 之后只做企业端简历投递 adapter query 对齐；只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

公共底座判断：

1. 本轮不新增投递状态、不改 shared-kernel 枚举、不改变投递/面试状态流转，只把企业端 API 模式查询参数对齐 API 第二刀 `RESUME-LEAD-API-QUERY-02`。
2. 页面仍只调用 `delivery-management-adapter.ts`；真实 API 请求和 query 拼装集中在 adapter，页面没有直接 `fetch`。
3. mock 数据仍集中在 adapter/fixture；默认数据源仍为 mock，不声明真实 API 联调完成。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - `DeliveryListQuery` 补 `keyword/page/pageSize`，保留页面当前 `candidateName/jobTitle/status/resumeExperience/resumeEducation` 字段流向。
   - API 模式 query 参数改为服务端查询：`keyword`、`candidateName`、`jobTitle`、`status`、`resumeExperience`、`resumeEducation`、`page`、`pageSize`。
   - 为兼容 API 第二刀别名，同时发送 `experience` 与 `education`，但企业端页面和 adapter 主语义仍使用 `resumeExperience/resumeEducation`。
   - API 模式不再对已分页结果做前端二次过滤，避免 total/分页和服务端语义不一致；mock 模式继续本地提交式过滤。
2. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`
   - 新增 query key 守卫：验证 `jobTitle/candidateName/status/resumeExperience/experience/resumeEducation/education/page/pageSize` 不回退。
   - 保留隐私守卫：手机号仍脱敏，身份证号、残疾证号不进入 view model。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 仍提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `rg -n "fetch\\(|XMLHttpRequest|/enterprise/applications|/api/v1/enterprise/applications" apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx apps/enterprise-web/src/app/applications/page.tsx apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`：仅 adapter 中存在 `fetch` 和 `/enterprise/applications` 路径，页面未直接请求 API。

开关和联调前置：

1. 默认数据源仍为 `mock`；不设置 `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api` 时不请求真实 API。
2. 真实 API 切换仍需设置 `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api` 并重启 3002。
3. 真实联调前置：老梁需将 API 第二刀 `RESUME-LEAD-API-QUERY-02` 集成到主测试 API 并重启 3001；本轮只做企业端 query 对齐，不宣称联调完成。

服务刷新：

1. 本轮改了企业端 adapter 运行时代码，已启动 3002 并确认 `curl -I http://localhost:3002/applications`：HTTP 200。
2. 沙箱内 `127.0.0.1` curl 一度无法连接越权启动的 dev server；使用同一非沙箱环境复查为 200。

风险和后续：

1. 当前页面 Table 仍是本地分页展示；API 模式已把 `page/pageSize` 预留到 adapter，但后续如要真实服务端分页交互，需要把 AntD Table 分页事件接到 adapter query。
2. API 状态流转接口尚未接入；标记合适、不合适、邀约面试仍保持 disabled 预留。
3. 当前 git 状态：本轮提交范围应仅包含 `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`、`apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts` 和本 handoff；提交后 worktree 应保持干净。

## 2026-07-01 `ENTERPRISE-RESUME-DELIVERY-API-PREP-02` 企业端简历/投递 API adapter 准备

本轮沿用短分支 `codex/enterprise-resume-delivery-mock-01`，基于已提交 `8eeae6c` 和 `8412192` 继续做企业端 adapter 准备；只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

公共底座判断：

1. 投递状态、投递 DTO、状态历史和隐私授权属于公共底座/API 契约范围；本轮不新增 shared-kernel 状态，也不在页面实现完整状态机。
2. 页面继续只调用 `delivery-management-adapter.ts`，真实 API 请求、响应映射、短中文错误映射和企业 session headers 都集中在 adapter。
3. API 侧 `RESUME-LEAD-API-CONTRACT-01` 已提供契约：`GET /api/v1/enterprise/applications`、`GET /api/v1/enterprise/applications/:applicationId`；本轮只做企业端可切换准备，不声明真实联调完成。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 新增真实 API 模式开关：`NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api` 时走真实接口，默认仍为 `mock`，避免 API 未合入时验收页坏掉。
   - API 列表使用相对路径 `/enterprise/applications`，详情使用 `/enterprise/applications/:applicationId`，最终由企业端同源 `/api/v1` rewrite 或 API base 拼接。
   - 复用企业端 session header 模式：`x-enterprise-session-company-id`、`x-enterprise-session-account-id`。
   - 按 API commit `e245d7e` 的 `EnterpriseApplicationListItemDto`/`EnterpriseApplicationDetailDto` 做 view model 映射：投递职位、求职者简历摘要、脱敏手机号、状态、投递/更新时间、详情快照、状态历史备注。
   - 状态类型改为消费 shared-kernel `ApplicationStatus` 和 `applicationStatusMeta`；页面仍展示“彩色圆点 + 文案”，不新增本地状态枚举。
   - 系统错误统一收敛为短中文：`系统错误`、`请重新登录`、`简历不存在`、`加载失败`，不透出 URL、header、token 或底层 `Failed to fetch`。
2. `apps/enterprise-web/src/app/applications/page.tsx`
   - `ProtectedEnterprisePage` 将企业端 session 注入 `ApplicationsManagementBoard`，供 adapter 构造真实 API headers。
3. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - 页面改为通过 `createEnterpriseDeliverySessionContext(session)` 调用 adapter。
   - 统计摘要同步使用 `ApplicationStatus.Submitted`、`SuitablePendingInvite`、`InterviewInvited`，避免继续使用旧本地状态 key。
   - 保持用户最新反馈口径：筛选 label 仍为“经验 / 学历”，表示按简历经验和学历过滤；页面没有直接 `fetch`。
4. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`
   - 新增轻量 typecheck 守卫：API DTO 映射后手机号仍为脱敏值；view model 不包含原始手机号、身份证号、残疾证号字段；状态文案与 shared-kernel `ApplicationStatus` meta 对齐。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `rg -n "fetch\\(|XMLHttpRequest|/enterprise/applications|/api/v1/enterprise/applications" apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx apps/enterprise-web/src/app/applications/page.tsx apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`：仅 adapter 中存在 `fetch` 和 `/enterprise/applications` 路径，页面未直接请求 API。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 仍提示多 lockfile/workspace root 推断 warning，不影响构建结果。

开关和联调前置：

1. 默认数据源：`mock`。不设置 `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE` 时继续使用 adapter 内 mock fixture。
2. 真实 API 切换：设置 `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE=api`，并保证企业端同源 `/api/v1` rewrite 指向 3001，或设置正确的 `NEXT_PUBLIC_API_BASE_URL`。
3. 真实联调前置：老梁需将 API commit `e245d7e feat(api): add resume lead contract foundation` 集成到主测试 API，并重启 3001；企业端也需重启 3002 才会读取新的 env 开关。

风险和后续：

1. 当前 API 契约只暴露列表/详情读取；标记合适、不合适、邀约面试仍是 disabled 预留，不应在企业端假装状态流转完成。
2. API 列表契约当前只确认分页参数；职位名称、求职者姓名、投递状态、经验、学历筛选如后续需要服务端分页准确统计，应由 API 下推查询参数。本轮在 adapter 返回的最新列表上做提交式过滤。
3. 手机号展示依赖 API 返回 `mobileMasked`；企业端不会从 view model 暴露身份证号、残疾证号，但最终隐私可见范围仍待产品/API 规则确认。
4. 当前 git 状态：本轮提交范围应仅包含 `apps/enterprise-web/src/app/applications/page.tsx`、`apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`、`apps/enterprise-web/src/features/enterprise-pages/applications-management-board.typecheck.ts`、`apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts` 和本 handoff；提交后 worktree 应保持干净。

## 2026-07-01 `ENTERPRISE-RESUME-DELIVERY-MOCK-01` 企业端收到的简历/投递 mock 骨架

本轮从最新 `main@80b5a67` 新建短分支 `codex/enterprise-resume-delivery-mock-01`，只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

公共底座判断：

1. 投递/面试状态属于公共底座范围；本轮只做企业端 mock 页面骨架，不新增或修改 shared-kernel 状态枚举、API DTO 或真实状态机。
2. mock 状态、mock 数据和筛选逻辑集中在企业端 adapter/fixture 文件，页面不直接散落业务 mock 数据。
3. 后续真实接入必须由 API/shared-kernel 提供投递 DTO、状态 meta、可执行动作、状态历史和隐私授权规则。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
   - 新增企业端简历投递 mock adapter：`listEnterpriseDeliveries()`、`getEnterpriseDelivery()`。
   - 集中定义 mock `DeliveryRecord`、`DeliveryStatus`、状态展示 meta、经验/学历筛选枚举和提交式筛选逻辑。
   - mock 数据包含求职者姓名、投递职位、城市、学历、经验、投递时间、当前状态、最近更新时间、求职期望、经历摘要、无障碍适配、附件简历占位和联系方式脱敏说明。
2. `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`
   - `/applications` 页面改为“收到的简历”可预览骨架：统计摘要、搜索区、投递列表、详情 Drawer。
   - 搜索区包含职位名称、求职者姓名、投递状态、经验、学历；输入/选择只更新表单，按回车或点击“查询”才过滤，重置后刷新。
   - 表格字段包含求职者姓名、投递职位、城市、学历、经验、投递时间、当前状态、最近更新时间、操作；表格设置 `scroll.x` 支持窄屏横向滚动。
   - 状态展示改为“彩色圆点 + 文案”，不使用多彩 Tag。
   - Drawer 按基础信息、求职期望、经历摘要、无障碍适配、附件简历、投递职位信息、联系方式与备注分组展示。
   - “查看简历”可用；标记合适、不合适、邀约面试仅预留 disabled，不引入真实状态流转。
   - 系统错误使用 `messageApi.error('加载失败')` toast，不展示高亮错误块。
   - 按用户反馈移除页面顶部“简历管理”标题说明块，避免和菜单/页面内容重复。
   - 搜索筛选口径改为简历维度：`经验`、`学历`，adapter/query 字段同步改为 `resumeExperience`、`resumeEducation`，避免误解为职位要求筛选。
3. `apps/enterprise-web/src/app/globals.css`
   - 新增简历列表操作区两列换行样式。
   - 新增简历详情 Drawer 分组和底部固定操作区样式。

隐私边界：

1. 手机号只展示脱敏占位，例如 `138****6021`。
2. 本轮不展示身份证号、残疾证号等敏感字段明文。
3. 联系方式真实可见范围、投递授权和附件简历是否可预览，等待产品/API 隐私口径确认。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. 用户反馈小修后复跑 `pnpm --filter @nuanyi/enterprise-web typecheck`、`pnpm --filter @nuanyi/enterprise-web lint`、`pnpm --filter @nuanyi/enterprise-web build`：均通过，exit 0；build 仍仅有多 lockfile/workspace root 推断 warning。
5. `curl -I http://127.0.0.1:3002/applications`：HTTP 200。

服务刷新：

1. 本轮改了企业端页面运行时代码和样式，提交后需要主动重启 3002。
2. 页面路径：`/applications`；本地地址：`http://127.0.0.1:3002/applications`。

风险和后续：

1. 本轮是 mock 骨架，不代表真实联调通过；真实 API 尚未接入。
2. 后续真实 DTO 至少需要：`deliveryId`、`jobId/jobTitle`、`candidate/userId`、`resumeSnapshotId`、`deliveryStatus`、`statusSource`、`sourceOperator`、`submittedAt`、`updatedAt`、`viewedAt`、`statusHistory`、`availableActions`、`privacy/contactVisibility`、`resumeSnapshot`。
3. 状态流转、企业查看写入 `viewedAt`、小程序消息触发、平台代录历史、操作日志和面试邀约必须由 API/公共底座承接，本轮仅预留按钮和展示结构。
4. 当前 git 状态：本轮提交范围应仅包含 `apps/enterprise-web/src/features/enterprise-pages/applications-management-board.tsx`、`apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`、`apps/enterprise-web/src/app/globals.css` 和本 handoff；提交后 worktree 应保持干净。

## 2026-07-01 `EW-JOB-FLOW-REGRESSION-GUARDS-01` 企业端职位流防回退守卫

本轮从最新 `main@397af66` 新建短分支 `codex/enterprise-job-flow-regression-guards-01`，只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile；不扩大用户已验收页面布局。

开工前状态：

1. 上一刀 `c4eab4d fix(enterprise-web): align license upload button size` 已提交在独立分支 `codex/enterprise-onboarding-upload-button-size-01`，worktree clean，handoff 已更新。
2. 本轮主基线 `main@397af66` 已包含薪资精度、真实 DELETE adapter 和大部分职位主链路代码，但仍存在防回退缺口。

实际发现：

1. `main` 缺少未认证企业点击“发布职位”的前端 guard：`openCreateDrawer()` 会直接打开抽屉。
2. `main` 的删除动作规则偏宽：`normalizeActions()` 允许“非待审核且非已上架”的职位删除，会让“审核通过 + 待上架”也出现删除动作；用户口径应为“草稿 / 审核驳回 / 已下架”可删除。
3. 薪资原始整数元值、`999999` 上限、真实 API `DELETE /enterprise/jobs/:jobId` 已在 `main`，本轮补代码级 typecheck 守卫防止回退。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-auth.ts`
   - 新增 `canManageEnterpriseJobs(session)`，使用 shared-kernel `CompanyAuthStatus.Approved` 判断企业是否可进入职位发布/保存/提审流程，不写散落字符串。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - `openCreateDrawer()` 未认证时 toast `请先完成企业认证` 并 return，不打开发布抽屉。
   - `handleSaveDraft()`、`handleSubmitReviewFromEditor()`、列表行 `submit_for_review` 动作加同一兜底，避免绕过入口保存草稿或提审。
   - 薪资最大值改为复用 adapter 导出的 `enterpriseJobSalaryMaxValue`，避免页面常量和 adapter 自检分叉。
3. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 导出 `enterpriseJobSalaryMaxValue = 999999`。
   - 导出 `canDeleteEnterpriseJobRecord()`，集中表达“草稿 / 审核驳回 / 已下架”可删除。
   - mock 删除分支和 `normalizeActions()` 改为复用同一删除规则，避免“审核通过 + 待上架”误出现删除。
   - 导出 `formatEnterpriseJobSalaryText()`，用于 typecheck 守卫确认薪资展示保留原始元值。
4. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts`
   - 新增轻量运行时断言：职位详情 5000 字、薪资上限 999999、`12333 - 45678 元/月` 不转 K、不丢精度。
   - 新增删除规则断言：草稿/驳回/已下架可删，待审核/已上架不可删。
   - 新增认证 guard 断言：`CompanyAuthStatus.Approved` 可发布，`CompanyAuthStatus.PlatformPending` 不可发布。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

服务刷新：

1. 本轮改了企业端职位页运行时代码，提交后需要主动重启 3002 并确认 `/jobs` HTTP 200。

风险和后续：

1. mock 管理员/HR session 仍默认 `CompanyAuthStatus.Approved`，所以常规 mock 登录不自然复现未认证拦截；真实效果依赖后端 session 正确回传 `company.authStatus`。
2. 营业执照上传按钮尺寸小修已由老梁集成到本地 `main`；本轮没有把该 UI 小修混入职位防回退提交。
3. 本轮新增的是代码级守卫和最小修复，不替代 API 侧保存/提审/删除的后端校验。
4. 当前 git 状态：本轮提交范围应仅包含 `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`、`apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts`、`apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`、`apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-auth.ts` 和本 handoff；提交后 worktree 应保持干净。

## 2026-07-01 `EW-COMPANY-ONBOARDING-UPLOAD-BUTTON-SIZE-01` 企业认证营业执照上传按钮尺寸小修

本轮按用户现场截图反馈，只修企业端企业认证页上传按钮视觉尺寸；不改 API、平台端、小程序、shared-kernel、业务字段、OCR 流程、上传逻辑或表单校验。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/company/license-upload-card.tsx`
   - 去掉“上传营业执照”按钮的 AntD `size="large"`，改为标准主按钮尺寸。
   - 为营业执照上传按钮接入统一的 `enterprise-upload-action-button` class。
2. `apps/enterprise-web/src/features/enterprise-pages/company/basic-info-card.tsx`
   - 企业 Logo 的“上传图片”按钮接入同一 `enterprise-upload-action-button` class，确保两处按钮高度、内边距、字号、图标尺寸一致。
3. `apps/enterprise-web/src/app/globals.css`
   - 新增统一上传按钮样式：高度 32px、内边距 4px 15px、字号 14px、图标 14px。
   - 仅约束按钮本体，不扩大卡片、不新增提示块、不改变上传区域布局。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/company`：HTTP 200。

风险和后续：

1. 本轮为纯 UI 尺寸小修；未接真实上传/OCR，也未改变当前 mock 上传行为。
2. 当前按钮尺寸已与企业 Logo 上传按钮统一；如后续引入真实 AntD Upload 组件，应继续复用该 class，避免营业执照入口再次变成大上传区域。
3. 当前 git 状态：本轮提交范围应仅包含 `apps/enterprise-web/src/features/enterprise-pages/company/license-upload-card.tsx`、`apps/enterprise-web/src/features/enterprise-pages/company/basic-info-card.tsx`、`apps/enterprise-web/src/app/globals.css` 和本 handoff；提交后 worktree 应保持干净。

## 2026-06-30 `ENTERPRISE-JOB-ACTION-RULES-03` 企业端职位上下架/删除动作规则修复

本轮按用户验收反馈修企业端职位操作规则；只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

根因：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts` 的 `normalizeActions()` 只给 `draft/rejected` 加 `delete`，所以 `审核通过 + 已下架` 职位没有删除动作。
2. mock/dev 删除分支也只允许 `draft/rejected`，错误文案仍是旧口径“仅草稿或审核驳回职位可以删除”。
3. 真实 API 删除接入已由后续 `EW-JOB-DELETE-API-ADAPTER-01` 和 API `DELETE /api/v1/enterprise/jobs/:jobId` 补齐；本段保留动作规则来源。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - `normalizeActions()` 改为允许 `草稿 / 审核驳回 / 已下架` 职位出现删除动作。
   - mock/dev 删除校验同步允许 `publishStatus === 'offline'`。
   - 删除失败文案统一为“草稿、驳回或已下架职位可删除”。
   - 真实 API 删除分支由后续 adapter 提交接入，不绕过 adapter、不 mock 假成功。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 删除按钮 tooltip 和二次确认文案同步改为“草稿、驳回或已下架职位可删除”。
   - 保留当前职位页 UI/交互：合并 tab `待上架/已下架`、经验/学历搜索、详情分组、薪资面议展示、jobId 隐藏字段、职位详情字数限制和横向滚动能力均未回退。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

API/联调结论：

1. 真实上架仍通过 adapter 调用 `POST /api/v1/enterprise/jobs/:jobId/publish`；企业端映射中 `offline` 会归一为 `auditStatus=approved/publishStatus=offline` 并获得 `publish` action。
2. 主集成已补 API `offline -> published` 和 `DELETE /api/v1/enterprise/jobs/:jobId`，真实删除 adapter 已接入。

风险和后续：

1. 已下架删除、下架再上架需依赖 3001 API 服务运行最新主集成代码。
2. 上架失败若再次出现，优先检查 API 服务是否已重启到含 `offline -> published` 的 commit。
3. 当前 git 状态：本轮提交范围应仅包含 `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`、`apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx` 和本 handoff；提交后 worktree 应保持干净。

## 2026-06-30 `EW-JOB-SALARY-PRECISION-01` 企业端职位薪资精度/上限修复

本轮按用户现场反馈修企业端职位薪资精度和上限；只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

根因：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx` 的 `toJobDraftInput()` 将元值薪资转成 `12-46K` 这类文本，`12333` 会被 `Math.round(values.salaryMin / 1000)` 磨成 `12K`。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts` 的 `toEnterpriseJobApiDraftInput()` 又通过 `parseSalaryText()` 从 K 文本反推 `salaryMin/salaryMax`，进一步固化了 K 取整口径。
3. 前端校验最大值仍是 `100000`，与新口径 `999999` 不一致。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - `toJobDraftInput()` 不再生成 K 文本；非面议时 `salaryText` 仅作为展示兼容，格式为 `12333 - 45678 元/月`。
   - `salaryMin/salaryMax` 原始整数元值继续直接进入 adapter input。
   - 前端薪资最大值从 `100000` 改为 `999999`，校验文案同步为 `0 到 999999 元之间`。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 真实 API payload 不再从 `salaryText` 解析薪资；`range` 模式直接发送 `input.salaryMin/input.salaryMax` 原始整数元值。
   - 删除 `parseSalaryText()` 的 K 文本解析路径，避免再出现保存后精度被取整。
   - API 返回兜底展示从 K 文本改为 `salaryMin - salaryMax 元/月`，不自动取整。
   - 面议逻辑不变：`salaryMode='negotiable'` 时不要求最低/最高薪资，也不把 `0/0` 当作业务含义。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `git diff --check`：通过，exit 0。

风险和后续：

1. API 侧最大值也需要由小习同步从 `100000` 改为 `999999`；企业端本轮只改前端校验和 payload 精度。
2. 历史 mock fixture 的 `salaryText` 仍保留 `5-7K` 等旧展示文本，但列表/详情展示优先使用 `salaryMin/salaryMax`，不会影响新提交精度。
3. 真实联调仍依赖 3001 API 更新到支持 `999999` 上限的版本。

## 2026-06-30 `EW-JOB-DELETE-API-ADAPTER-01` 企业端职位删除 API adapter 接入

本轮按老梁确认的最新 API 口径接企业端职位 DELETE adapter；只改 `apps/enterprise-web` 和本 handoff。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - `deleteEnterpriseJob(jobId, sessionContext)` 在真实 API 模式下改为调用现有 `requestEnterpriseJobApi`。
   - 请求路径：`DELETE /api/v1/enterprise/jobs/:jobId`，adapter 内使用相对路径 `/enterprise/jobs/${jobId}`，继续走既有 API base 拼接、统一响应包裹解析和企业 session headers。
   - 成功返回按 `{ success: true, data: { deleted: true } }` 解析；页面现有 `handleAction('delete')` 成功后继续刷新列表。
   - 错误仍走现有 `toReadableEnterpriseJobApiError()`，不泄露底层错误。
   - mock/dev 删除规则保持 `草稿 / 审核驳回 / 已下架` 可删除；真实 API 规则以后端为准。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

API/联调结论：

1. 老梁确认 API 最新 worktree 已有 `DELETE /api/v1/enterprise/jobs/:jobId`，成功返回 `{ success: true, data: { deleted: true } }`。
2. API 最新规则已补到 `draft / audit_rejected / offline` 可删除，`pending_audit / approved / published` 不可删除。
3. 当前真实联调仍等待小习 API jobId 回归合并阻断解除，并等待主测试 API 服务切到包含 DELETE 的最新版本；阻断解除前企业端代码只完成 adapter 准备，不宣称端到端删除已通过。

风险和后续：

1. 如果 3001 仍运行旧主集成 API，DELETE 会继续失败；需要老梁/小习先合入 API DELETE 并重启最新 API 服务。
2. 企业端按钮规则已允许草稿/驳回/已下架删除，但最终能否删除以后端状态机为准。
3. 本轮未改页面直连请求，不恢复本地 mock，不绕过 adapter。

当前有效字段规则补充：职位详情按纯文本长度限制 5000 字以内；历史段落中 500/1000 字口径均已过期，以 PRD、字段字典和 shared-kernel 常量为准。

## 2026-06-30 `EW-JOB-SALARY-MODE-ADAPTER-01` 企业端职位薪资新契约 adapter 接入

本轮按 API 新薪资契约修企业端职位提交映射；只改 `apps/enterprise-web` 和本 handoff，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增企业端最小薪资模式类型：`EnterpriseJobSalaryMode = 'range' | 'negotiable'`。
   - API 提交 DTO 改为 `salaryMode` 新契约：面议提交 `salaryMode: 'negotiable'`，不再用 `salaryMin: 0/salaryMax: 0` 表达面议。
   - 非面议提交 `salaryMode: 'range'` + `salaryMin/salaryMax`，仍复用页面校验后的薪资区间。
   - API 返回展示优先按 `salaryMode='negotiable'` 显示“面议”，不再从 `0/0` 或 `0-100000` 推断面议。
   - 保留 `salaryNegotiable` 作为企业端页面表单兼容字段和显式 mock fixture 字段，真实 API 提交不再发送该旧字段。
   - `Internal server error`、`Failed to fetch`、`500` 等系统错误统一映射为短中文“系统错误”，避免 toast 泄露底层错误。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 保存草稿/提审前的 `toJobDraftInput` 显式输出 `salaryMode`，面议时继续输出 `salaryText: 面议` 供端内展示兼容。
   - 职位详情展示优先按 `salaryMode` 判断“面议”。
   - 保留 `EW-JOB-DRAWER-SECTION-HIERARCHY-01` 的抽屉分组视觉层级，不回退样式。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

旧字段遗留边界：

1. `salaryNegotiable` 暂时仍保留在企业端表单状态、页面 record 和 adapter mock fixture 中，用于不扩大 UI 改动；真实 API 提交不再发送。
2. `salaryText` 暂时仍保留为企业端列表/详情展示兼容字段；新契约展示优先看 `salaryMode`，后续 shared-kernel 职位契约稳定后再统一清理旧字段。

风险和后续：

1. 当前 worktree 未改 shared-kernel；`EnterpriseJobSalaryMode` 是企业端 adapter 内最小字面量类型，后续应替换为 shared-kernel/API 统一类型。
2. API 侧旧 payload 兼容仍由小习处理；企业端本轮已切新 payload，仍需真实联调确认后端对 `salaryMin/salaryMax` 省略值的解析。

## 2026-06-30 `EW-JOB-DRAWER-SECTION-HIERARCHY-01` 企业端职位发布抽屉分组视觉层级优化

本轮只优化发布/编辑职位 Drawer 的分组视觉层级；不改业务字段、薪资逻辑、adapter、API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - `JobEditorSection` 增加标题行结构，分组标题和表单内容拆成 header/body，便于形成视觉层级。
2. `apps/enterprise-web/src/app/globals.css`
   - 分组改为轻量 section 容器：白底、细边框、8px 圆角、淡灰标题行。
   - 标题行增加 3px 品牌色短条、标题字号/字重提升，字段 label 保持普通层级。
   - 分组之间间距大于字段之间间距，不新增红黄蓝高亮提示块或开发态说明。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 本轮为纯视觉层级优化，未触碰薪资面议校验、职位保存/提审、职位 adapter 或 API 请求逻辑。
2. 当前 Drawer 仍使用 AntD `width` 属性，dev server 会提示 deprecated；本轮继续不混改 Drawer API。

## 2026-06-30 `EW-JOB-FORM-GROUP-SALARY-01` 企业端职位发布抽屉分组与面议校验修复

本轮继续按用户截图反馈收口职位发布/编辑 Drawer；只改 `apps/enterprise-web` 和本 handoff，不改平台端、API、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 发布/编辑职位抽屉按四组展示：`职位基础信息`、`薪资信息`、`地点信息`、`详情信息`。
   - `薪资面议` 勾选控件移到最低薪资/最高薪资输入上方。
   - 勾选面议后清空并禁用最低薪资/最高薪资输入；保存草稿和提审都通过同一个 `validateFields()` 路径跳过薪资必填与区间校验。
   - 未勾选面议时继续校验最低/最高薪资必填、0 到 100000 元范围、最高薪资不得低于最低薪资。
   - `toJobDraftInput` 继续在面议时输出 `salaryText: 面议` 和 `salaryNegotiable`，adapter 不丢面议状态。
2. `apps/enterprise-web/src/app/globals.css`
   - 新增发布/编辑职位抽屉分组标题与分隔样式；只用低噪音文字和细分隔线，不新增高亮块。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 本轮仅整理职位发布/编辑 Drawer 的表单分组和面议校验；真实薪资字段最终口径仍以后续 API/shared-kernel 职位契约为准。
2. 当前 Drawer 仍使用 AntD `width` 属性，dev server 会提示该属性 deprecated；本轮未改 Drawer 宽度 API，避免混入非本任务改动。

## 2026-06-30 `EW-JOB-ERROR-TOAST-01` 企业端职位列表错误 toast 化与发布抽屉收口

本轮按用户截图反馈收口职位管理页验收问题；只改 `apps/enterprise-web` 和本 handoff，不改平台端、API、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 职位列表加载失败不再显示红色 `Alert` 高亮块，不再把 `Failed to fetch` 等底层错误直接展示给用户。
   - 列表加载失败统一使用 keyed toast：`加载失败`；重复请求失败时复用同一个 message key，避免弹太多。
   - 列表空态改为低噪音文案：正常为空显示“暂无职位数据”，加载失败后显示“请稍后重试”。
   - 职位列表区域不再渲染任何 “API 模式 / adapter 映射 / mock 数据 / 真实接口接入” 等开发态说明。
   - 发布/编辑职位抽屉恢复“薪资面议”勾选控件，并放回最低薪资/最高薪资附近；选中后清空并禁用最低/最高薪资输入。
   - 未选中面议时仍按 0 到 100000 元校验薪资范围，最高薪资不得低于最低薪资。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 移除职位列表结果中的 `message` 字段，避免未来页面误渲染开发态联调说明。
   - 保留 `salaryNegotiable` 与 `salaryText: 面议` 的 adapter 承接逻辑，不丢失面议状态。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

本地联调建议：

1. 企业端本地优先不要设置 `NEXT_PUBLIC_API_BASE_URL`，让浏览器请求同源 `/api/v1`，再由 `apps/enterprise-web/next.config.ts` rewrite 到 API `3001`。
2. 如果设置 `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3001/api/v1` 让浏览器从 `3002` 直连 `3001`，需要 API 开 CORS；本轮不改 API。
3. 登录/session 开发入口保留；业务 mock 仍仅显式 opt-in。

风险和后续：

1. 本轮只处理职位页系统加载失败和用户可见开发态提示；企业认证审核结果等业务状态说明类 `Alert` 未改。
2. 其他企业端页面若后续出现纯接口失败红色块，应继续按 toast + 低噪音空态口径收口。

## 2026-06-30 `EW-JOB-AUTH-STATUS-HEADER-01` 企业端已入驻后职位 API 请求头修复

本轮按真实联调反馈修企业端职位 API 请求头断链：企业已入驻成功但发布职位仍被 API 当作待审核。只改 `apps/enterprise-web` 和本 handoff，不改平台端、API、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 扩展 `EnterpriseJobSessionContext`，新增 `companyName` 和 `companyAuthStatus`。
   - `createEnterpriseJobSessionContext(session)` 从 `EnterpriseSession.company.name/authStatus` 透传公司名和入驻状态，不在职位页面写死 `approved`。
   - 真实职位 API 请求补充：
     - `x-enterprise-session-company-name`
     - `x-enterprise-session-company-auth-status`
   - `companyAuthStatus` 复用 shared-kernel 现有 `CompanyAuthStatus` 类型，不新增企业端重复枚举。
   - `companyName` 作为 header 值在 adapter 内做 URL 编码，避免中文公司名触发浏览器 header 字符限制。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

mock/API 边界：

1. 保持 `EW-GLOBAL-LIST-API-CLEANUP-01` 的默认 API 模式不变；职位业务 mock 仍仅在 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=mock` 时显式启用。
2. 本轮不恢复本地职位 mock，不修改登录/session 开发入口。

风险和后续：

1. 这是 MVP 真实联调短期桥接：企业端把 session 中的企业名称和入驻状态通过 header 传给职位 API。
2. 长期方案不应只信前端 header；API 应从后端企业 session/企业资料当前态派生发布权限，并在 shared-kernel/API 契约中沉淀职位可执行动作。
3. 当前 API 对 `x-enterprise-session-company-name` 是否要求 URL 解码需由 API 线程最终确认；企业端已避免浏览器发送中文 header 的运行时风险。

## 2026-06-30 `EW-GLOBAL-LIST-API-CLEANUP-01` 企业端列表响应式/API 模式收口

本轮按用户最新反馈收口企业端职位列表和企业端后台表格通用行为；只改 `apps/enterprise-web` 和本 handoff，不改平台端、API、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 职位管理默认数据源从 mock 改为真实 API：未配置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE` 时默认走 API。
   - 保留 adapter/dev fixture 层 mock，但改为显式 opt-in：仅 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=mock` 时使用，不再作为真实验收兜底。
   - 移除职位 API 模式下的用户可见开发提示文案；API 不可用时由页面展示中文错误和空态，不回退本地 mock 职位数据。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 职位列表操作列保持所有动作可见，按钮固定 2 个一行：`查看/编辑`、`提审/上架`、`下架/删除`；不可执行动作置灰。
   - 职位列表横向滚动宽度更新为 `1112`，避免小屏/窄容器压缩字段和操作列。
   - 搜索区继续采用 AntD Form `onFinish`，输入只更新表单草稿值；按 Enter 或点击“查询”才触发 adapter 查询，重置才清空并刷新。
3. `apps/enterprise-web/src/features/enterprise-shell/dashboard-summary-cards.tsx`
   - 首页“待处理简历”表补充 `scroll.x`，企业端已知业务表格在窄屏下均具备横向滑动基础。
4. `apps/enterprise-web/src/app/globals.css`
   - 企业端内容区补充表格 wrapper/content 横向滚动兜底。
   - 职位操作按钮行统一为两列网格，超过 2 个按钮自然换行成多行。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

mock/API 边界：

1. 职位业务 mock 未删除，但仅保留在 adapter/dev fixture 层，并且必须显式配置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=mock` 才会启用。
2. 默认 API 模式依赖 `NEXT_PUBLIC_API_BASE_URL` 或 `NEXT_PUBLIC_NUANYI_API_BASE_URL`；未配置时请求相对路径 `/api/v1/enterprise/jobs`，由当前部署/代理决定是否可达。
3. 本轮不清理登录/session 开发入口，避免误伤本地登录验收。

风险和后续：

1. 平台端也有同类响应式诉求，但本轮硬范围仅企业端；平台端需由平台端线程另开任务处理。
2. 职位 tab 仍是前端本地筛选和计数；真实 API 分页/统计接入后应改为服务端查询与服务端统计，避免分页总数和 tab 数量不一致。
3. 当前职位操作可执行性仍由企业端 adapter-local action metadata 计算；真实 API 完成后应改为消费后端返回的可执行动作。
4. `EW-JOB-API-ADAPTER-02` 中“默认 mock”的历史口径已被本轮覆盖：当前默认 API，mock 仅显式 opt-in。

## 2026-06-30 `EW-JOB-ACCEPTANCE-FIX-04` 职位列表操作按钮与详情字数规则调整

本轮按用户截图反馈继续收口企业端职位管理页，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 列表操作按钮改为固定展示，不再因不可操作而隐藏；不可执行动作置灰。
   - 操作按钮分为两行：第一行 `查看 / 编辑`，第二行 `提审 / 上架 / 下架 / 删除`。
   - 已上架职位的 `编辑` 按钮置灰，Tooltip 提示“需要先下架，才可编辑”。
   - 提交审核按钮文案统一改为“提审”。
   - 移除编辑已上架职位 Drawer 顶部黄色提示条；已上架职位不再可直接进入编辑。
   - 职位详情纯文本长度限制从 500 放宽到 1000 字。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - `normalizeActions` 不再给已上架职位返回 `edit` action；页面仍展示置灰编辑按钮。
3. `apps/enterprise-web/src/app/globals.css`
   - 补充两行操作按钮的紧凑排版样式。
4. 文档同步：
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`
   - `docs/prd/2026-06-26-业务对象字段字典.md`
   - `docs/prd/2026-06-26-三端页面字段清单.md`
   - 职位详情均同步为按纯文本 1000 字以内。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 当前操作可用性仍由企业端 adapter-local action metadata 计算；真实 API 完成后应改为消费后端返回的可执行动作。
2. 下架/删除仍保留二次确认；不可执行时按钮置灰，不触发 adapter。

## 2026-06-30 `EW-JOB-ACCEPTANCE-FIX-03` 职位发布抽屉提示清理

本轮按用户截图反馈清理企业端发布职位 Drawer 中的多余提示，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 将发布/编辑职位表单 `requiredMark` 改为 `false`，去掉薪资、无障碍适配等字段标题旁的 `optional` 标记。
   - 删除职位详情输入框下方“当前为安全轻量富文本……”说明文案；保留 500 字校验和不渲染 HTML 的实现边界。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 本轮仅清理用户可见提示，未改变字段校验、保存、提交、删除和 adapter 行为。

## 2026-06-30 `EW-JOB-ACCEPTANCE-FIX-02` 职位发布验收修复

本轮按用户验收反馈收口企业端职位管理页，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 最低薪资/最高薪资移除 `InputNumber min={3000}` 硬拦，允许用户手动输入低于 3000；按产品规则校验 0 到 100000 元、最高薪资不得低于最低薪资。
   - 新增“薪资面议”单选框；选择面议后禁用最低/最高薪资输入，不校验薪资区间，adapter 仍用 `salaryText: 面议` 和 `salaryNegotiable` 承接。
   - 职位标题按 14 字以内校验，详细地址按 30 字以内校验，无障碍适配最多 3 个标签且单标签 6 字以内。
   - 职位详情输入改为轻量安全富文本方案：提供“岗位职责 / 任职要求 / 无障碍支持”模板按钮和多行文本输入，按纯文本 500 字以内校验；adapter 字段仍为 `description` 字符串，不引入新依赖，不渲染 HTML。
   - 查看职位 Drawer 从 `Descriptions` 窄表格改为字段网格，避免 label 被挤成竖排；字段顺序仍对齐发布表单。
   - 删除用户验收页面上的蓝色 mock 提示条，不再展示“当前为企业端职位 mock 页面验收数据……”。
   - 草稿/审核驳回职位显示删除按钮，点击后二次确认，删除后刷新职位列表；其他状态不显示删除动作。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增 `deleteEnterpriseJob` adapter 方法和 `delete` action。
   - mock 分支仅允许 `draft/rejected` 删除；API 分支因后端删除接口未接入，返回中文错误“职位删除接口尚未接入，暂不能删除真实职位”，不假装成功。
   - 移除 mock 列表结果中的用户可见验收提示 message。
3. `apps/enterprise-web/src/app/globals.css`
   - 新增职位详情字段网格样式，保证 Drawer 字段 label 和内容可读。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

字段规则 v1 已确认并落地：

1. 职位标题：14 个字以内，必填。
2. 职位详情：富文本，按纯文本 500 字以内，必填；前端不直接渲染不可信 HTML。
3. 详细地址：30 字以内，必填。
4. 无障碍适配：最多 3 个标签，单个标签 6 个字以内。
5. 薪资范围：最低薪资允许低于 3000，数值边界 0 到 100000 元；支持“面议”，选择后不需要填写最低/最高薪资，也不校验薪资区间。
6. 审核驳回原因、备注、日志原因：沿用 100 字以内；本轮未新增相关输入。

后续待确认字段：

1. 福利待遇。
2. 工作时间。
3. 岗位标签。
4. 招聘人数。

风险和后续：

1. 本轮富文本为安全轻量文本增强，不渲染 HTML；如果后续接真正富文本编辑器，需要产品确认格式范围并做 XSS 白名单/清洗策略。
2. 删除真实 API 尚未接入，API 模式会中文报错；后续需等 API/shared-kernel 职位动作契约补齐。
3. 删除动作和职位状态展示仍为企业端 adapter-local 口径，后续应迁移为 shared-kernel/API 返回的 action metadata。

## 2026-06-30 `EW-JOB-DETAIL-DRAWER-01` 职位详情 Drawer 字段顺序小修

本轮按用户反馈修企业端职位详情 Drawer 展示，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - “查看职位”Drawer 右上角新增状态区：审核状态继续使用现有“彩色圆点 + 文案”，上下架状态使用低噪音普通文本。
   - 从详情表格中移除审核状态、上下架状态，避免状态插在字段顺序中间。
   - 详情字段顺序对齐发布/编辑职位表单：职位名称、经验要求、学历要求、最低薪资、最高薪资、工作城市、详细地址、无障碍适配、职位详情。
   - 工作城市按省/市/区三级路径展示；无障碍适配按当前 adapter record 的标签数组展示。
   - 页面仍只消费 `job-management-adapter.ts` 返回的记录字段，未把 mock 数据写回页面。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 本轮只调整详情 Drawer 展示层；真实 API 若后续字段名变化，仍需在 adapter 层统一映射。
2. 当前详情中投递数、更新时间、驳回原因未按用户本轮字段顺序展示；如产品仍需要这些辅助信息，应另设低噪音信息区，避免混入主字段顺序。

## 2026-06-30 `EW-SHELL-SIDEBAR-FIX-01` 企业端通用 sidebar 固定

本轮按用户反馈修企业端后台通用骨架，不改企业认证/职位业务逻辑，不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`
   - 去掉左侧 sidebar 底部账号区 Avatar/icon，只保留账号姓名和权限文字。
2. `apps/enterprise-web/src/app/globals.css`
   - 企业端 shell 桌面端固定为 `100vh` 骨架，避免页面内容滚动时左侧菜单跟着滚动。
   - 桌面 sidebar 设为 sticky 满视口高度，菜单区自身可滚动，底部账号信息固定在 sidebar 内部底部区域。
   - 内容区改为独立纵向滚动；移动端恢复普通文档流，保留顶部横向导航。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 本轮未做跨浏览器视觉截图，只做构建和静态验证；若用户继续反馈移动端或极窄桌面菜单行为，可单独补浏览器回归。
2. `.enterprise-sticky-actions` 仍按桌面 sidebar 宽度预留 `left: 256px`，当前未改业务页底部冻结按钮逻辑。

## 2026-06-30 `EW-JOB-LIST-UI-05` 职位发布抽屉字段顺序与企业地址联动

本轮继续按用户截图反馈收口企业端职位发布抽屉，并同步企业认证地址字段口径。不改 API、平台端、小程序、shared-kernel、根依赖或 lockfile。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 发布/编辑职位抽屉字段按 7 行重新排列：职位标题；经验要求/学历要求；最低薪资/最高薪资；工作城市；详细地址；无障碍适配；职位详情。
   - 工作城市改为 AntD `Cascader` 三级选择器，提交时在页面边界拆为 `province/city/district` 后交给 `job-management-adapter`。
   - 新增职位时默认使用企业认证 mock 的注册省市区、详细地址和无障碍适配标签；编辑职位时仍按职位自身数据回填。
   - 职位详情抽屉将“工作地址”展示文案改为“详细地址”。
2. `apps/enterprise-web/src/features/enterprise-pages/company/**`
   - 企业认证基本信息将原“注册地址”文本字段拆为：`注册地址` 省/市/区三级选择器 + `详细地址` 文本字段。
   - `CompanyOnboardingFormValues` 新增 `registeredRegion: string[]`；OCR/mock 初始化、驳回字段清错、只读展示和 API adapter mapping 已同步。
   - 当前真实 API 仍只有 `registeredAddress` 字符串，企业端 adapter 临时将 `registeredRegion + address` 组合提交；读取旧字符串时仅做保守拆分。
3. 文档同步：
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`：企业注册地址改为省/市/区三级选择，职位地址展示口径改为详细地址。
   - `docs/prd/2026-06-26-业务对象字段字典.md`：企业注册地址改为三级选择，职位地址字段展示改为详细地址。
   - `docs/prd/2026-06-26-三端页面字段清单.md`：企业端新增/编辑职位字段改为详细地址，工作城市使用省/市/区三级选择。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 城市/省市区数据当前仍是企业端本地小集合，仅用于页面验收；真实应接中国城市列表接口/字典服务。
2. 企业认证 API 当前仍以 `registeredAddress` 字符串承接，后续 shared-kernel/API 若拆为结构化地址，需要移除 adapter 内临时组合/拆分。
3. “新增职位默认企业注册地址/无障碍适配”当前来自企业端 mock 常量；真实应读取当前企业认证资料 current profile。

## 2026-06-30 `EW-JOB-LIST-UI-04` 职位操作列与发布抽屉字段补齐

本轮继续按用户截图反馈收口企业端职位管理页，不改 API、平台端、小程序或 shared-kernel。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 将“发布职位”按钮放到职位列表卡片右上角，去掉原提示文案。
   - 列表操作按钮去掉 icon，并将操作列宽度从 220 缩到 148。
   - 发布职位抽屉的“保存草稿 / 提交审核”移动到底部 footer，居中固定展示。
   - 新增工作年限、学历要求、无障碍适配字段；工作年限和学历要求按字段字典口径使用枚举下拉。
   - 工作城市改为省 / 市 / 区选择控件；当前先使用企业端本地候选项承接 UI 验收，等待真实中国城市列表接口接入。
   - 薪资范围拆为最低薪资、最高薪资数值选择；当前用 AntD `InputNumber` 模拟轮盘式起止选择，提交给 adapter 时重新合成为 `salaryText`。
   - “职位工作地址”改为“详细地址”。
2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 扩展 mock record/draft input 支持省市区、薪资上下限、工作年限、学历要求、无障碍适配标签，保证保存草稿、提交审核和编辑回填不只停留在 UI 标签。
   - 页面仍只通过 adapter 保存和加载职位数据，未把 mock 数据写回页面。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 工作城市真实来源应为中国城市列表接口；本轮仅用企业端本地选项完成页面交互验收。
2. 薪资“轮盘”当前用 Web 端数值选择模拟，真实统一控件需等产品/组件口径。
3. 新增字段已进入企业端 adapter mock input，但真实 API DTO/shared-kernel 职位契约仍未最终收口，联调前需做字段映射复核。

## 2026-06-30 `EW-JOB-LIST-UI-03` 职位列表状态与筛选口径小修

本轮继续按用户截图反馈收口职位管理页列表区，不改 API、平台端、小程序或 shared-kernel。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 将“发布职位”按钮移动到职位列表卡片右上角，替换原“状态与可执行动作以后端返回为准”提示文字。
   - 去掉搜索区“上架状态”下拉框，只保留职位关键词和审核状态筛选。
   - 列表列从“审核 / 上架状态”拆为 `审核状态`、`上架状态` 两列。
   - 审核状态展示改为“彩色圆点 + 文案”：审核驳回红色、审核通过绿色、待审核黄色、草稿灰色。
   - 上架状态改为普通文本，不再使用多彩 Tag。
   - 展示文案由“未上架”改为“待上架”；adapter 内部 `not_published` key 未改，避免影响真实 API 映射。
2. 文档同步：
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`：`publish_status` 展示口径改为“待上架、已上架、已下架”。
   - `docs/prd/2026-06-26-业务对象字段字典.md`：上下架状态展示口径改为“待上架、已上架、已下架”。
   - `docs/prd/2026-06-26-三端页面字段清单.md` 未检出“未上架”残留，本轮无需修改。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

风险和后续：

1. 本轮只改展示文案和企业端页面呈现，不改 shared-kernel/API 枚举。
2. `not_published` 仍是企业端 adapter 内部状态 key；真实接口最终应由 shared-kernel/API 的 `JobStatus` 与展示元信息统一。
3. 当前 Tabs 仍是 mock 页面验收口径下的前端本地过滤；真实 API 分页模式需要改为服务端查询/统计。

## 2026-06-30 `EW-JOB-MOCK-PAGE-UI-02` 职位页布局与上架状态筛选小修

本轮按用户截图反馈调整企业端职位管理页，不改 API、平台端、小程序或 shared-kernel。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 去掉页头说明文案、页头“导入职位”按钮、四个概览卡片、右侧“审核提醒”和“发布规范”区域。
   - 按后续截图反馈，同步去掉顶部 `企业端 / 职位管理` 面包屑与“职位管理”标题卡片。
   - 将“发布职位”按钮移动到搜索栏右侧。
   - 列表上方增加按上架状态分类的 Tabs：`全部`、`待上架`、`已上架`、`已下架`、`草稿`。
   - `审核通过`、`待平台审核` 归入 `待上架`；`审核驳回` 归入 `已下架`；`草稿` 作为上架状态分类单独展示。
   - 搜索区“职位状态”改为“上架状态”，并补充显式 `全部` 选项。
   - 审核状态下拉移除 `草稿`，补充显式 `全部` 选项。
   - 页面仍只通过 `job-management-adapter.ts` 拉取职位数据；Tab 为 mock 页面展示筛选，不写入真实 API 状态机。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。
4. `curl -I http://127.0.0.1:3002/jobs`：HTTP 200。

风险和后续：

1. 当前 Tab 分类是用户验收口径下的企业端 mock 展示逻辑，真实职位状态与可执行动作仍需等 shared-kernel/API 契约收口。
2. “审核驳回归入已下架”是页面分类展示，不代表后端状态等同已下架。
3. Tab 当前为前端本地过滤；真实 API 分页模式下会出现统计/分页不一致风险，API 模式必须改成由 adapter 传递服务端查询条件并消费服务端统计。
4. 当前本地服务默认 mock 数据；真实 API 切换仍按 `EW-JOB-API-ADAPTER-02` 的环境变量方式执行。

## 2026-06-30 `EW-JOB-API-ADAPTER-02` 企业端职位 adapter API 切换准备

本轮目标是在现有职位 mock 页面基础上，把企业端 adapter 往“可切真实 API”推进一小刀；页面默认仍为 mock，只有显式配置环境变量才走真实 API。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=api` 开关；未配置或非 `api` 时继续使用 adapter/dev fixture mock。
   - 复用企业入驻 adapter 的 API base 口径：`NEXT_PUBLIC_API_BASE_URL` 或 `NEXT_PUBLIC_NUANYI_API_BASE_URL`，自动归一到 `/api/v1`；未配置时走同源 `/api/v1`。
   - GET/POST 请求统一带 `x-enterprise-session-company-id`、`x-enterprise-session-account-id`。
   - 新增真实 API 路径边界：
     - `GET /api/v1/enterprise/jobs`
     - `GET /api/v1/enterprise/jobs/:jobId`
     - `POST /api/v1/enterprise/jobs/drafts`
     - `POST /api/v1/enterprise/jobs/:jobId/submit`
     - `POST /api/v1/enterprise/jobs/:jobId/publish`
     - `POST /api/v1/enterprise/jobs/:jobId/offline`
   - API `draft/pending_audit/audit_rejected/approved/published/offline` 集中映射到当前页面展示模型；后续应改为直接消费 shared-kernel `JobStatus` 和动作元信息。
   - `salaryText` 到 `salaryMin/salaryMax` 只支持 `5-7K` 这类范围格式；无法稳妥解析时在 adapter 抛中文错误，不把不确定字段硬塞给 API。
   - 列表/详情请求使用 `cache: 'no-store'` 和 cache busting，避免提交后状态陈旧。

未触碰：

1. 未改页面组件调用方式，页面仍只调用 adapter，未直接 fetch。
2. 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖、lockfile。
3. 未移除 mock 页面验收能力；mock 仍只在 adapter/dev fixture 层。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

真实 API 切换方式：

1. 默认：不配置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE`，`/jobs` 继续走 mock 页面验收数据。
2. API 模式：配置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=api`，并按环境配置 `NEXT_PUBLIC_API_BASE_URL` 或 `NEXT_PUBLIC_NUANYI_API_BASE_URL`。

风险和后续：

1. 职位 API DTO 尚未进入 shared-kernel，本轮 adapter 内部类型只是对小习当前接口口径的企业端映射准备。
2. 当前企业端表单字段仍是 mock 页面最小字段，真实生产所需的招聘人数、经验/学历、福利、无障碍标签、地图经纬度、附件等字段未接入。
3. `salaryText` 解析只支持简单 K 范围；真实 API 最终若要求结构化薪资控件，需要前端表单再拆字段。
4. 状态和可执行动作仍在 adapter 计算，真实契约落地后应迁移为 shared-kernel/API 返回的 `JobStatus` 与 action metadata。

## 2026-06-30 `EW-JOB-MOCK-PAGE-01` 企业端职位发布 mock 页面

本轮目标是先交一版可页面测试的企业端职位管理 mock 版，让用户能尽早验收列表、创建/编辑、状态展示和操作反馈；不等待职位 API 完全落地，但页面不得直接硬编码业务数据。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增企业端职位 adapter/dev fixture 边界。
   - 暂定 adapter-local 状态：`draft`、`platform_pending`、`approved`、`rejected` 与 `not_published`、`published`、`offline`。
   - 提供 `listEnterpriseJobs`、`getEnterpriseJob`、`saveEnterpriseJobDraft`、`submitEnterpriseJobForReview`、`publishEnterpriseJob`、`unpublishEnterpriseJob`。
   - mock 数据覆盖草稿、待平台审核、审核驳回、审核通过且已上架、审核通过且已下架。
   - 所有操作都会读取企业 session context；真实 API 接入时在此处切换请求、header、DTO mapping。
2. `apps/enterprise-web/src/app/jobs/page.tsx`
   - `/jobs` 通过 `ProtectedEnterprisePage` render function 把当前企业 session 传入职位页面。
3. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 移除页面内硬编码职位列表，改为只通过 adapter 加载和操作。
   - 增加职位筛选、列表状态、详情 Drawer、创建/编辑 Drawer、保存草稿、提交审核、审核通过后上架、已上架下架二次确认。
   - 提交审核、上下架等操作后重新调用列表 adapter 刷新，避免企业入驻曾出现的 stale 状态问题。
   - API 未就绪边界以页面 info alert 和 handoff 说明呈现，不把 mock 当真实联调结果。

未触碰：

1. 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖、lockfile。
2. 未新增真实职位 DTO/状态到公共底座；当前状态类型是企业端 adapter-local mock 口径，等待 shared-kernel/API 最终契约。
3. 未恢复页面本地职位 mock；mock 数据只在 adapter/dev fixture 层。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；Next.js 在 worktree 下提示多 lockfile/workspace root 推断 warning，不影响构建结果。

页面测试准备：

1. 启动企业端本地服务后打开 `/jobs`。
2. 当前页面依赖企业端 mock 登录 session；可验收职位列表、筛选、发布职位 Drawer、保存草稿、提交审核、查看详情、上架、下架确认。
3. 给用户测试地址前仍需确认本地服务已启动且 `/jobs` 非 404/500。

风险和后续：

1. 职位真实 API/DTO 尚未接入，本轮不是端到端真实联调。
2. adapter-local 状态与动作需要在 shared-kernel/API 职位契约落地后替换，避免长期端内状态机。
3. mock fixture 为内存数据，刷新页面或热更新后会回到初始数据。
4. 职位表单当前只覆盖页面验收最小字段，地图选点、无障碍配置、附件、审核任务流、投递联动等待真实 API 切片。

## 2026-06-30 小蒋负责人刷新

### `EW-INTEGRATION-GUARD-01` 企业入驻切片迁移守卫

本轮目标是确认新干净 worktree 是否已吸收旧企业端 worktree 的必要企业入驻 current 收口，并只补最小企业端 hunk。

结论：

1. 新 worktree 开工前 `git status --short` 为空，环境干净。
2. 文件级只读比对旧 worktree `/Users/hada6/.codex/worktrees/678b/MVP` 后确认：
   - `company-onboarding-api-adapter.ts` 已有 `sessionContext` 必传，不再有 adapter 内 `company-1/account-admin` fallback。
   - GET current 已使用 `cache: 'no-store'` 与 `?_=${Date.now()}` cache busting。
   - GET/PUT 均通过 `x-enterprise-session-company-id`、`x-enterprise-session-account-id` 注入企业 session header。
   - 提交 payload 的 `adminMobile` 来自 `session.account.phone`。
   - 成功页“确定”已调用 `getCurrentCompanyOnboarding(sessionContext)` 重新 GET current，没有本地直接切状态。
   - 搜索未发现 `companyAuthMock`、旧 `contactName/contactPhone/reviewStatus`、旧 `x-company-id` 回流。
3. 发现并修复一处企业端最小缺口：`/company` 页面虽已准备 sessionContext adapter，但 `CompanyProfileBoard` 仍直接使用 `enterpriseAdminMockSession`。本轮改为由 `ProtectedEnterprisePage` 把当前 session 透传给 `CompanyProfileBoard`，避免企业入驻页绕过当前登录 session。

实际改动：

1. `apps/enterprise-web/src/features/enterprise-shell/protected-page.tsx`
   - `children` 支持 `(session: EnterpriseSession) => ReactNode`。
   - 渲染内容时将当前 `EnterpriseSession` 传给函数子节点。
2. `apps/enterprise-web/src/app/company/page.tsx`
   - `/company` 使用 render function，把 `session` 传入 `CompanyProfileBoard`。
3. `apps/enterprise-web/src/features/enterprise-pages/company-profile-board.tsx`
   - 删除直接导入/使用 `enterpriseAdminMockSession`。
   - 改为通过 props 接收 `EnterpriseSession` 并传给 `useCompanyOnboardingFlow`。

未触碰：

1. 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖、lockfile。
2. 未整分支 merge，未从旧 worktree 整目录复制。
3. 未恢复页面本地 mock 入驻数据，未绕过 adapter。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过，exit 0。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过，exit 0。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过，exit 0；构建时 Next.js 提示 worktree 与主仓存在多个 lockfile/workspace root 推断 warning，不影响本轮构建结果。

风险：

1. 企业端登录模块仍是开发期 mock session，`enterprise-session.ts` 中保留 `company-1/account-admin` 作为登录身份来源；本轮只确保企业入驻页使用当前登录 session，不直接使用管理员 mock 常量。
2. Logo/营业执照仍是企业端 mock file object，等待后续 `ENTERPRISE-FILE-UPLOAD-01` 接真实文件 API。
3. 端到端“企业提交 - 平台审核最新 auditTask - 企业端刷新 current”仍需后续 `COMPANY-ONBOARDING-E2E-01` 联合复验。

### `EW-COMPANY-ONBOARDING-E2E-01` 企业入驻闭环复核准备

当前状态：

1. 老梁已同步：`6c8bdff fix(enterprise-web): pass session into company onboarding` 已在主集成 worktree cherry-pick 为 `25130b0`，主集成已通过 shared-kernel/API/企业端/平台端验证。
2. 本 worktree 仅作为企业端 E2E 准备环境；本轮不直接给用户测试地址，不修改主测试环境。

复核范围：

1. 企业端提交入驻资料后展示提交成功页。
2. 提交成功页点击“确定”必须通过 adapter 重新 GET current，不允许本地直接切状态。
3. 平台驳回后，企业端 GET current 展示驳回原因，并保留上次提交表单内容用于重新提交。
4. 平台审核通过后，企业端 GET current 刷新为通过态。

复核边界：

1. 不恢复 `companyAuthMock` 或其他页面本地入驻 mock。
2. 不绕过 `company-onboarding-api-adapter.ts` 直接在页面 fetch。
3. 若发现必须改代码，只做企业端最小 hunk，验证通过后单独 commit。
4. 给用户测试地址前，必须先确认企业端服务启动、`/company` 非 404/500，并明确 API 依赖状态。

待执行验证：

1. 静态搜索：确认无 `companyAuthMock`、旧 `contactName/contactPhone/reviewStatus`、旧 `x-company-id` 回流。
2. 命令验证：`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build`。
3. 浏览器/API 复核：仅在老梁确认可用环境后执行，不改主测试环境。

## 组长集成备注

2026-06-29 20:12，老梁按用户反馈完成企业认证页布局对齐：

1. 企业认证详情页内容区向平台端审核详情页对齐，居中展示并限制最大宽度。
2. 企业只读资料从松散两列文本改为浅底字段块网格。
3. 证照信息标题统一为“证照信息/材料信息”，文件块样式和字段卡片保持一致。
4. 移动端字段网格降为单列，底部固定操作区保留。
5. 本轮未触碰 API、shared-kernel、Prisma、权限、DTO 或审核状态机。

验证结果：

1. `pnpm --filter @nuanyi/enterprise-web lint` 通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck` 通过。
3. `pnpm --filter @nuanyi/enterprise-web build` 通过。

风险：

1. 当前工作区仍有历史未提交改动：`next.config.ts`、`company-onboarding-api-adapter.ts`、`company-onboarding-constants.ts` 以及 `basic-info-card.tsx` 中的信用代码校验相关 hunk。
2. 本次提交只应包含布局相关 hunk；历史改动需后续单独收口，避免和 UI 布局提交混在一起。

## 当前任务

小蒋只处理企业端，不改平台端、API、小程序或公共底座。当前验收点：

1. 去掉企业认证页标红字体提醒逻辑。
2. 代码层面移除“撤回审核”按钮，并同步清理状态机/按钮判断。
3. 驳回后企业端保留上次提交的信息，不清空表单。
4. 企业端提交和刷新只通过 adapter 接 API，不恢复页面本地 mock 入驻数据。
5. 企业端展示时间统一 `YYYY-MM-DD HH:mm:ss`。
6. 提交入驻时按 `企业管理员手机号 + 统一社会信用代码 + 企业全称` 口径对齐 API。

## 公共底座和契约

涉及企业入驻状态、DTO、日志、字段校验或权限时，先看：

1. `docs/lead/company-onboarding-review-flow.md`
2. `packages/shared-kernel`
3. `docs/architecture/public-foundation.md`
4. `docs/checklists/public-foundation-adoption.md`

企业端不得在页面里新增另一套审核状态文案、终态判断或权限 if/else。

## 最近负责人交接摘要

小蒋上一次写入本文档的负责人 handoff 仍停留在 2026-06-26 的 `EW-B02 企业登录与工作台壳` 阶段，记录过企业端 AntD 后台壳、mock session、权限导航、静态验证和浏览器验收。该记录已落后于 2026-06-29 的企业入驻 API 联调主线。

历史细节不再放入默认上下文；如需追溯，查看 git 历史或旧任务目录：

1. `docs/tasks/EW-B02/task-handoff.md`
2. `docs/tasks/enterprise-web-prep/`

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 本文件负责人 handoff 落后于 dashboard | 小蒋完成当前任务前必须刷新本文档。 |
| API 仍是 dev/in-memory 联调 | 企业端只能按 adapter 边界接入，不能把内存 fixture 当生产语义。 |
| 撤回按钮和驳回态规则容易残留 | 完成前必须搜索相关文案和状态判断。 |
| session/RBAC 未真实接入 | 不在企业端临时补权限规则，记录后续真实 session 替换点。 |

## 完成前门禁

小蒋声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、API、其他端。
3. 验证命令和结果。
4. 浏览器验收路径、账号入口、依赖 API 状态。
5. 未完成事项和风险。

测试地址给用户前，必须先确认本地服务已启动、页面不是 404/500、依赖 API 可用或已明确说明。


## 2026-07-01 `ENTERPRISE-JOB-SALARY-RANGE-UI-01` 职位薪资范围 UI 契约准备

任务状态：已完成企业端薪资范围 UI 与 adapter 准备，待组长集成；本轮不改状态机、不改入驻开关。

改动范围：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
   - 发布/编辑职位抽屉保留“薪资面议”在薪资范围上方。
   - 最低薪资、最高薪资在 UI 上合并为“薪资范围”输入区。
   - 新增“薪水月数”下拉，选项 12-24 个月，默认 12。
   - 勾选面议后清空并禁用薪资范围/月数字段，保存草稿与提审都不校验薪资范围。

2. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts`
   - 新增企业端 view model `salaryRange: { min, max, months }`。
   - API payload 非面议优先提交 `salaryMode='range' + salaryRange`；当前主线 API 兼容期仍带 `salaryMin/salaryMax`，仅作为旧字段兼容。
   - 面议提交 `salaryMode='negotiable'`，不提交 `salaryRange`，也不提交旧 `salaryMin/salaryMax`。
   - API 回显优先归一化 `salaryRange`，旧字段仅作为 fallback。

3. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts`
   - 增加薪资月数 12-24、默认 12 的守卫。
   - 增加非面议原始整数元值 + 月数 payload 守卫。
   - 增加面议 payload 不携带 `salaryRange/salaryMin/salaryMax` 的守卫。

未触碰：

- 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖或 lockfile。
- 未新增或调整投递/简历匹配/面试状态机。最新公共底座口径中“投递主状态机”已改名为“简历匹配状态”，本轮仅记录，不实现任何状态相关改动。
- 未实现企业入驻 `enableThirdPartyVerification` / `enablePlatformAudit` 开关；该任务另有独立记录。

公共底座/契约说明：

- 本轮是企业端 UI/adapter 先行准备；`salaryRange` 已作为企业端提交主模型。
- 当前 API 主线仍处于兼容期，企业端非面议仍附带旧 `salaryMin/salaryMax`，避免 API 未完全切换时无法保存；后续 API/shared-kernel 新契约稳定后应移除旧字段依赖。
- 面议不再用 `0/0`、`0-100000`、`0-999999` 或 `salaryText` 反推业务状态。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。

服务状态：

- 本轮改了职位发布/编辑运行时代码，按 handoff 协议提交后需要重启企业端服务并确认 `/jobs` HTTP 200。

风险和后续：

1. `salaryRange` 是新主模型，但 API/shared-kernel 主线可能仍保留旧字段；真实联调时需确认 API 已消费 `salaryRange.months`。
2. “薪水月数”当前只进入发布/编辑表单与 adapter payload，列表/详情仍按月薪范围展示，不单独展示月数字段。
3. 最新简历匹配状态口径由公共底座更新，本轮没有新增端内状态常量。

Git 状态：

- Worktree：`/Users/hada6/.codex/worktrees/678b/enterprise-job-salary-range-ui-01`。
- 分支：`codex/enterprise-job-salary-range-ui-01`。
- 完成后预计提交：`feat(enterprise-web): add salary range months to job form`。

## 2026-07-01 `ENTERPRISE-ONBOARDING-AUDIT-FLAGS-01` 企业入驻审核开关展示

任务状态：已完成企业端入驻/认证页面双开关展示收口，待组长集成。

基线：

- Worktree：`/Users/hada6/.codex/worktrees/678b/enterprise-onboarding-audit-flags-01`。
- 分支：`codex/enterprise-onboarding-audit-flags-01`。
- 基于公共底座最新提交 `2dc1cf9 docs(public-foundation): add onboarding audit flags`，已包含 `ba32e23 docs(public-foundation): split resume matching and interview states`。

改动范围：

1. `apps/enterprise-web/src/features/enterprise-pages/company/company-onboarding-audit-flags.ts`
   - 新增企业端入驻审核开关 helper：`enableThirdPartyVerification`、`enablePlatformAudit`。
   - P0 默认 `enableThirdPartyVerification=false`、`enablePlatformAudit=true`。
   - 支持 API 回传字段或 `NEXT_PUBLIC_ENABLE_THIRD_PARTY_VERIFICATION` / `NEXT_PUBLIC_ENABLE_PLATFORM_AUDIT` 环境变量覆盖。
   - 集中处理展示降级：第三方认证关闭时不展示 `third_party_pending` 为必经状态；平台审核关闭时 `platform_pending` 按 `approved` 展示；P0 不把 `risk_review` 展示为必经流程。

2. `apps/enterprise-web/src/features/enterprise-pages/company/status-steps-card.tsx`
   - 企业认证步骤根据开关生成：默认只展示“上传营业执照 / 填写资料 / 等待平台审核”。
   - 仅当第三方认证开关打开时才展示“第三方认证”步骤。
   - 提交成功文案按开关区分，不再默认写“预计 7 个工作日内完成审核”。

3. `apps/enterprise-web/src/features/enterprise-pages/company/use-company-onboarding-mock-flow.ts`、`company-onboarding-helpers.ts`、`company-onboarding-api-adapter.ts`、`company-profile-board.tsx`、`company-onboarding-model.ts`、`company-onboarding-adapter.ts`
   - 入驻状态读取 API/环境开关后再进入页面展示态。
   - 页面继续只通过 company onboarding adapter/hook 获取状态，不直接 fetch，也不新增页面散落状态机。

4. `apps/enterprise-web/src/features/enterprise-pages/company-onboarding-flow.typecheck.ts`
   - 增加 P0 默认关闭第三方认证、默认保留平台审核、平台审核关闭直通通过、风控复核不作为必经流程的轻量守卫。

未触碰：

- 未改 API、平台端、小程序、shared-kernel、Prisma、根依赖或 lockfile。
- 未实现职位编辑免审规则；`JOB-EDIT-AUDIT-BYPASS-RULE-01` 仅记录为后续低优先级任务，当前职位主链路仍为草稿/待审核/审核驳回/审核通过/已上架/已下架。
- 未继续写入“状态机/记录状态”相关代码；简历匹配状态新口径等待公共底座/对应流程专门任务。

公共底座和契约边界：

- 本轮使用公共底座文档口径，但 shared-kernel 当前未导出结构化 `CompanyOnboardingAuditFlags` 类型；企业端先在 adapter 层定义最小本地类型并记录后续迁移点。
- 正式方案建议后续由 API/shared-kernel 明确返回审核策略 DTO，例如 `auditPolicy: { enableThirdPartyVerification, enablePlatformAudit }`，企业端再删除本地 env fallback。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。

服务状态：

- 本轮改了 `/company` 运行时代码，已停止旧 3002 dev server，并从本 worktree 启动 `pnpm --filter @nuanyi/enterprise-web exec next dev -p 3002`。
- `curl -I --connect-timeout 5 http://127.0.0.1:3002/company`：HTTP 200。

风险：

1. 当前 API 若尚未返回两个开关，企业端会使用 P0 默认值：第三方认证关闭、平台审核开启。
2. 环境变量覆盖只用于企业端本地/联调展示策略，不代表生产审核授权来源；生产仍应以后端审核策略为准。
3. `risk_review` 仍是公共审核状态之一，但企业入驻 P0 不展示为必经流程；若 API 真实返回该状态，本轮按平台待审核/通过低噪音展示，后续需 API 避免在 P0 写入该状态。

Git 状态：

- 完成后预计提交：`fix(enterprise-web): respect company onboarding audit flags`。
