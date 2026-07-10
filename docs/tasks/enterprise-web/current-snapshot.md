# 企业端当前上下文快照

更新日期：2026-07-10

用途：小蒋/企业端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 当前范围 | `apps/enterprise-web` 企业端长期工位 |
| 当前关注模块 | `/interviews`、`/applications` |
| 当前文档模式 | 单包正文写入 `docs/tasks/enterprise-web/handoffs/`；`task-handoff.md` 只保留摘要与索引 |
| 服务门禁补充 | 是否重启服务按 handoff 协议逐包判断；不要在这里记录某一包的临时验收状态 |

## 2. 硬规则

1. 只在企业端长期 cwd 内切新分支，不写旧企业端 cwd。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/enterprise-web/task-handoff.md`。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，完成前必须重启或明确确认 enterprise-web 服务已重启到当前 worktree，并记录地址、HTTP 200、依赖 API 状态。只写 `curl 200` 不等于已重启。

## 3. 当前简历/投递口径

1. 企业端 `/applications` 目前是页面/adapter/action seam 切片，不得表述为“投递模块已完整收口”或“生产闭环”。
2. 企业端 `/interviews` 目前是页面/adapter/action seam 切片，不得表述为“面试模块已完整收口”或“生产闭环”。
3. 企业端职位管理主链路当前重点是 `/jobs` 列表与 `/jobs/new`、`/jobs/[jobId]/edit` 的往返管理语义一致；API 模式下 `not_published` 继续保留为企业端本地聚合视图，不再错误映射成仅 `draft`。
4. 企业端“收到的简历”当前支持在线简历详情可读、附件简历直接下载，以及最小面试邀约表单提交；完整手机号与附件下载地址只按 DTO 实际返回能力展示，不伪造。
5. `/applications` 列表直接消费 shared-kernel `EnterpriseApplicationListItemDto.resumeSummary`，详情直接消费 `EnterpriseApplicationDetailDto.resumeSnapshot`；当前 API D06 已返回投递时快照，不使用页面本地字段拼接真实 API 数据。
6. applications 邀约当前只接最小字段：面试时间、面试方式、地点或链接、备注；复杂日程、联系人和通知系统仍不在本轮范围。
6. 企业端“收到的简历”只展示企业可见简历匹配状态：
   `submitted`、`viewed`、`suitable_pending_invite`、`not_suitable`、`cancelled`、`interview_invited`。
7. 平台线索池状态 `待分配/待跟进/跟进中/已完单` 不进入企业端状态机或用户可见说明。
8. 邀约之后的待确认、已接受、已拒绝、已取消、已超时、待面试、已完成、面试通过、暂未通过属于面试状态，不混进 `applications.status`。
9. 合适/不合适/邀约、再次邀约、取消、转待面试、完成、通过/暂未通过只有在 action helper 消费真实 API result 并返回 `actionExecuted: true` 时才能展示成功提示；准备态、未启用、disabledReason、pending 只能提示，不得伪成功。
10. 成功提示后必须刷新列表/详情；刷新失败只能展示安全中文提示，不允许“写成功但页面旧数据装作成功”。
11. 真实 data scope、action scope、policy source、audit-log、session/RBAC 字段只能进入 adapter/facade/action helper/view model，不进页面散判断。
12. `safeMessage/actionExecuted/canXxx/disabledReason/refreshNeeded/auditEvidence` 等稳定字段只能作为 helper/facade/view model 输出；当前不返回假 refresh 或假 audit evidence。
13. `refreshNeeded` 只表示“需要刷新 read model”，不能表示后端审计完成、权限生产可用或完整生产闭环。
14. runtime action feedback smoke：jobs 发布/上下架/删除、applications 合适/不合适/邀约、interviews 取消/待面试/完成/通过/暂未通过/再次邀约继续只消费 facade/action helper 输出；成功提示和刷新只能跟随 `actionExecuted: true`。
15. settings/accounts、settings/roles 仍是业务骨架/readiness；正常业务“权限/角色/数据范围”展示保留，不代表生产 RBAC 全量完成，真实 data scope 后续也只能进入 adapter/facade/action helper。
16. production readiness delta：真实 action result、data scope、action scope、auditEvidence、session/RBAC 仍是生产差距；页面只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx`，不直读后端诊断或原始字段。
17. real consumption seam：未来审计证据只能由 adapter/facade/action helper 转成 `auditEvidenceSummary` 安全摘要；页面不得展示原始 `auditEvidence` 或把摘要当作生产审计完成态。
18. real consumption smoke：jobs/applications/interviews 成功提示、失败提示和刷新继续由 helper/facade 安全字段驱动；失败不得伪造成 `actionExecuted`，不得触发假 refresh。
19. runtime enforcement readiness：API 后续将 route family 推进 runtime enforced 时，企业端页面仍只消费 adapter/facade/action helper 安全 view model，不读取 `runtimeEnforced/productionReady` 或后端原始字段。
20. interview module foundation：`/interviews` 已有列表、筛选、汇总卡、日程、详情抽屉、状态历史、adapter/API/dev fixture seam 和 action helper；本轮只补 guard/docs，不新增状态、DTO、权限码或页面 mock。
21. 面试动作边界：取消、转待面试、完成、通过、暂未通过、再次邀约只能通过 `executeEnterpriseInterviewAction(...)` 返回的 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx/auditEvidenceSummary` 等安全 view model；失败不得 success，不得假刷新。
22. 改期和更细结果记录当前仍是后续 API/session/写事务契约缺口；不得在页面硬编码新状态机、散落 mock、直连 API，或把面试模块描述成完整生产闭环。
23. interview operations seam：`/interviews` 列表运营字段新增端内 view model `locationSummary/latestActionSummary`，由 mapper/mock 填充，页面只消费稳定字段，不新增 shared-kernel DTO/状态。
24. 面试动作扩展 guard：取消、确认/待面试、完成、通过、暂未通过、再次邀约继续由 action helper 输出安全 result；改期/结果记录仍是契约缺口，不硬造按钮、表单或闭环。
25. interviews followup mainline：`/interviews` 现在已补上“面试通过 / 暂未通过”的最小结果备注录入；页面只提交 shared-kernel 已有 `remark`，不扩评分、通知或复杂面试结果结构。
26. interviews followup mainline：mock 模式下记录结果后会同步回写列表状态、详情备注和历史时间线；API 模式仍只复用现有 action seam，不把 mock 回流表述成后端真实能力已全部完成。
27. dashboard workbench closeout：`/dashboard` 当前只串企业下一步最常用的三类待办入口：职位待处理、收到的简历、面试待处理；数据直接复用 jobs/applications/interviews adapter 或 mock seam，不新造 dashboard 数据源。
28. dashboard workbench closeout：工作台入口当前只负责跳到 `/jobs`、`/applications`、`/interviews` 主页面，不扩复杂 BI、趋势统计或 dashboard 专用 query 协议。
29. interviews status display closeout：`/interviews` 当前展示态统一收口为 `待确认 / 待面试 / 通过 / 未通过 / 异常` 五类；`accepted / pending_interview / completed` 只在展示层归到 `待面试`，`rejected / cancelled / expired` 只在展示层归到 `异常`。
30. interviews status display closeout：这轮只改企业端 view model、筛选和状态展示，不改后端状态值，不扩改期/取消流程，也不影响已接好的结果记录主流程。
31. interview mainline runtime closeout：mock 邀约动作现在会同步写入 `/interviews` mock 列表与详情；企业端从 `/applications` 发起邀约后，能立刻在 `/interviews` 看到待确认记录，并继续记录通过/未通过。
32. interview mainline runtime closeout：这轮继续只复用现有 applications/interviews action helper 和 mock seam；真实 API 侧仍需保证 invite 写接口与 interview 列表/详情回读一致。
33. interview result api mainline closeout：企业端记录结果的真实主路径继续是 `mark-passed` / `mark-not-passed`；`complete` 只保留兼容入口，不作为企业端新主路径提示。
34. interview real readback closeout：企业端当前真实 API 主链路已明确为 applications invite 写、interviews list/detail 读、interviews result 写；mock 只保留在显式 source/env fallback 下，不伪装成真实主路径。
35. candidate search entry closeout：企业端新增 `/candidates` 首轮入口；列表场景手机号继续脱敏，详情场景展示完整手机号，附件有 URL 直接下载、无 URL 明确等待 API。
36. candidate api seam closeout：`/candidates` 当前已切到 API-first seam；页面继续只消费 `CandidateRecord`，list/detail DTO 与 fallback 统一收口在 candidates adapter/api-client/mapper 中。

## 4. 字段字典口径

1. 求职者字段中文名统一为“最高学历 / 工作年限”。
2. 简历最高学历枚举：`初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
3. 求职者筛选不把 `不限` 混进选项，使用 `allowClear + placeholder + query 空值` 表达全部。
4. 旧值兼容只能在 adapter 内归一化，不允许页面自己猜。
5. 职位“学历要求/经验要求”和简历“最高学历/工作年限”不是同一枚举上下文。

## 5. 组件统一口径

1. 时间筛选：企业端当前暂无落地 DatePicker/RangePicker 页面，但已立统一入口和守卫；后续新增必须使用统一组件/配置。
2. Tabs：职位管理页已接 `EnterpriseCountTabs`，选中态加粗、颜色、下划线、间距和数量徽标统一。
3. 当前企业端除职位管理页外暂无业务 Tabs，不允许为了显示数量硬造假 Tab 或假统计。

## 6. 当前风险 / 待办

1. `/jobs`：未来 session/RBAC/data scope/action scope 只能进入 adapter/mapper/facade，页面继续消费 `resolveJobActionViewModel(...)` / `resolveEnterpriseJobActionPermission(...)` 输出的 `enabled/disabledReason/safeMessage/refreshNeeded` 等安全字段。
2. `/applications`：合适、不合适、邀约只消费 delivery mapper/action row/action helper 的 `disabledReason/safeMessage/actionExecuted`；真实 API result 且 `actionExecuted: true` 后才能 success + refresh。
3. `/interviews`：再次邀约、取消、待面试、完成、通过、暂未通过只消费 policy/action row/action helper 的 `disabledReason/actionExecuted/safeMessage`；不得直读 reviewer scope、状态码或原始后端错误。
4. `/settings/accounts`、`/settings/roles`：正常业务“权限/角色/数据范围”展示保留；settings 操作继续走 `resolveEnterpriseSettingsActionPermission` no-op seam，仍是业务骨架/readiness，不代表生产 RBAC 全量完成。
5. 安全 UX：页面不得直接判断或展示 `401/403/statusCode/session.permissions/permissions/roles/policySource/dataScope/raw backend`；无权限、会话过期、失败态继续经 adapter/facade/action helper 输出安全中文。
6. action result readiness：职位发布/上下架/删除、投递合适/不合适/邀约、面试取消/待面试/完成/通过/暂未通过/再次邀约只能由 adapter/facade/action helper 转成 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx`，页面不得直读后端 action result。
7. 刷新语义：页面只在 `actionExecuted` 为真时 success + refresh；`refreshNeeded` 只作为未来 read model 刷新提示，不代表 audit/RBAC 生产完成。
8. audit-log readiness：职位动作、投递动作、面试动作、再次邀约动作当前只记录审计需求边界，不展示生产审计完成态；未来 `auditLog/auditTrail/operationLog/auditEvidence` 只能经 adapter/facade/action helper 安全展示。
9. 误导口径：不得展示“生产 RBAC 已全量启用 / 权限源已完成 / 数据范围已完成 / 生产审计已完成 / 面试投递闭环完成”等完成态表述。
10. action helper/facade 矩阵：已有 jobs action seam、applications 写动作 helper、interviews 写动作 helper、settings no-op facade；真实 session permissions、policy source、data scope/action scope、audit-log 后端策略仍只是 readiness/guard。
11. settings 口径：`/settings/accounts`、`/settings/roles` 仍是业务骨架/readiness，正常业务“权限/角色/数据范围”展示保留，不代表生产 RBAC 全量完成。
12. 真相口径：企业端 `/applications`、`/interviews` 仍是切片、页面、adapter、read/write seam 和 guard，不声明完整投递/面试生产闭环，不展示或驱动平台线索池状态。
13. 服务判断：本轮改了 `/jobs` 筛选区 / Tabs / 状态展示运行时代码，完成前必须记录当前 worktree `/jobs` HTTP 探活，不把现有 200 探活包装成职位管理完整组件化收口。
14. 面试模块 foundation：`/interviews` 页面/详情壳复用现有 adapter/facade seam；PRD 所列面试列表、详情、取消、完成、再次邀约等入口已有页面/动作消费位，但改期、完整邀约表单和更细结果记录仍是后续契约缺口。
15. 面试 action guard：取消、待面试、完成、通过、暂未通过、再次邀约只在 action helper 消费真实 API result 并返回 `actionExecuted: true` 后 success + refresh；readiness、未启用、disabledReason 和安全错误只展示安全中文。
16. 真相口径：企业端面试模块当前是页面/adapter/action helper/read-write seam 和 guard，不代表投递/面试完整生产闭环，也不代表生产 RBAC 全量完成。
17. 面试运营字段：`/interviews` 列表展示候选人、岗位、面试时间、方式、地点/链接摘要、状态、最近动作；字段由 adapter/mapper/dev fixture 层归一化，不在页面散落 mock 或直连 API。
18. 服务判断：本轮触碰 `/interviews` 运行时列配置和 view model，完成前需记录当前 worktree `/interviews` HTTP 探活；若启动受限，需在 handoff 写清失败原因。
19. filter/tab/status slim：`/jobs` 的审核状态筛选、经验/学历筛选、发布 Tabs 数量统计输入与上架状态文本展示已收敛到 `jobs-management-board.config.tsx` 内的轻量 helper/config，减少页面族内重复拼装。
20. filter/tab/status slim：页面继续只消费 `auditStatusMeta`、`publishStatusMeta`、adapter/view model 和现有 `EnterpriseCountTabs`，不新增状态、权限、DTO，也不直读 raw backend、RBAC、diagnostics 或状态码。
21. filter/tab/status slim：本轮只做企业端端内轻量组件化消费位切片，不抽跨端 UI 包，不改变查询、Tabs、状态文案、按钮结果或 adapter 行为；后续若扩到 `/applications`、`/interviews`，仍应先在端内 helper/config 稳定。
22. 服务判断：本轮改了 `/jobs` 运行时代码；当前 worktree enterprise-web 仍在 `http://127.0.0.1:3316` 提供服务，PID `7336`，`/jobs` HTTP 200，可继续验收。
23. jobs mp visibility guard：企业端 `/jobs` 不得把 `draft / platform_pending / approved + not_published` 直接写成“小程序可见 / 已上架成功 / 公开列表可见”；只有 `publishStatus === 'published'` 才能代表公开可见。
24. jobs mp visibility guard：mock/fallback 职位数据只能表达开发态/验收态，不得和“小程序可见 / 上架成功 / 公开可见”组合成误导文案；下架确认里的“小程序端将不再展示该职位”是唯一允许的显式跨端可见性提醒。
25. jobs mp visibility guard：这只是企业端发布可见性消费 guard，不代表 API 公开职位 list/detail 或小程序真实展示链路已在本分支完成；API 和小程序仍由各自工位收口。
26. jobs api fallback boundary：当 `getJobApiSource() === 'api'` 时，`/jobs` 只允许“本地开发未配网/连不上 API/URL 配置错误”进入 mock fallback；真实 API 4xx/5xx、业务错误、已连通但返回错误必须继续走 adapter 安全错误态。
27. jobs api fallback boundary：页面和列表结果不得因为错误 message 含 `/api/v1/enterprise/jobs` 就静默回退 mock；后续 API 若继续补充错误文案，也应保持只有连通性/配置错误才 fallback。
28. jobs real api smoke：企业端当前新增真实 API 前置自检脚本，直接打 `http://127.0.0.1:3001/api/v1` 的企业职位保存草稿、提交审核、平台通过、企业发布链路；脚本成功只代表“验收前置自检通过”，不代表用户页面验收完成。
29. jobs real api smoke：待用户手动验收时，应在主仓企业端 `http://127.0.0.1:3002/jobs` 查看测试职位，确认页面没有出现 mock/fallback 列表、没有吞掉真实 API 错误，也没有出现“用户验收完成/生产闭环完成”口径。
30. jobs real api smoke：当前最新前置自检样本为 `smokeTitle="企业端职位 API 自检 1783403584429"`、`jobId="job-3"`、`auditTaskId="job-posting-audit-2"`；用户验收时可优先在 `/jobs` 搜索该标题，确认页面展示与脚本结果一致。
31. jobs publish visibility smoke ready：企业端 `/jobs` create/edit/publish adapter 已确认在 API 模式下分别走 `/enterprise/jobs/drafts`、`/enterprise/jobs/:jobId/submit`、`/enterprise/jobs/:jobId/publish`，不在页面本地伪造上架成功，也不把真实 API 4xx/5xx 吞成 mock 列表。
32. jobs publish visibility smoke ready：企业端默认开发会话仍是 `company-1/account-hr`，jobs adapter 继续从 `session.company.id/session.account.id` 生成 `x-enterprise-session-company-id/x-enterprise-session-account-id` 请求头；当前未发现企业端把职位写到错误 company 的端内问题。
33. jobs publish visibility smoke ready：等待 API 的事项仍是 dev seed / 持久化与跨端公开链路事实。企业端已证明“请求发出与错误边界正确”，但“小程序是否看得到”仍需 API 数据落库、公开 DTO 和小程序页面联动共同成立，不能由企业端单侧宣称完成。
34. jobs management RBAC action view model：`/jobs` 创建、编辑、提审、上架、下架、删除的可点性和禁用原因已收敛到 `resolveEnterpriseJobActionPermission` / `resolveJobActionViewModel`，页面配置只消费 `enabled/disabledReason`，不在表格按钮里散落 raw permission、raw statusCode 或额外状态推断。
35. jobs management RBAC action view model：发布/下架成功仍只表达企业端动作结果；保留“小程序端将不再展示该职位”仅作为下架确认提醒，不把“已上架”写成“小程序可见/公开可见/用户验收完成”。
36. jobs management RBAC action view model：本轮仍不是生产 RBAC 完成。真实 permission source、完整 data scope/action scope、audit-log 以及小程序最终可见性仍由 API/小程序对应任务验证。
37. jobs detail closeout smoke：`/jobs` 详情 Drawer、`/jobs/[jobId]/edit` 编辑页和 `/jobs/new` 发布页继续走 `getEnterpriseJob` / `saveEnterpriseJobDraft` / `submitEnterpriseJobForReview` / `publishEnterpriseJob` / `unpublishEnterpriseJob` adapter seam；API 模式下真实 4xx/5xx 不 fallback mock、不吞错。
38. jobs detail closeout smoke：企业端当前未发现详情/编辑/发布链路端内阻塞；跨端最终可见性仍等待 API 公开 list/detail、小程序展示与用户手动验收共同确认，企业端不写“用户验收完成/小程序可见已完成”。
39. jobs edit/detail UX closeout：`/jobs` 提审、上架、下架、删除等写动作成功后必须先刷新列表 read model，再展示成功 toast；如果动作已执行但列表刷新失败，只展示安全中文“操作已执行，列表刷新失败，请稍后重试”，避免“成功但列表旧数据”的不确定感。
40. jobs demo closeout checklist：`/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` 和详情 Drawer 的演示路径由 source guard 锁住入口、保存草稿、提交审核、查看详情、编辑入口、失败态和刷新失败提示；本轮不改运行时行为。
41. jobs demo closeout checklist：企业端演示口径只能说“演示路径可前置自检/待用户手动验收”，不能写“小程序一定可见/用户已验收/验收完成/生产闭环完成”等跨端或生产化完成承诺。
42. jobs demo closeout checklist：生产化债务仍包括真实 session/RBAC/data scope、API 持久化与公开 list/detail、小程序最终展示和用户手动验收；企业端本轮只证明本侧 UI/adapter 消费边界没有新增阻塞。
43. jobs reject edit/resubmit UX：`rejected` 职位列表和详情 Drawer 显式展示 `rejectReason` 安全中文；编辑页继续复用 `/jobs/[jobId]/edit` 回填，重提审继续走 `submit_for_review` adapter/action result，成功后刷新列表。
44. jobs reject edit/resubmit UX：驳回职位仍只能由 adapter/view model 的 `availableActions: ['view','edit','submit_for_review']` 决定可编辑/可提审；提审后 mock/API seam 需清空 `rejectReason`，失败不得伪成功。
45. jobs form demo validation copy：薪资必填文案改为“请输入最低/最高薪资，或勾选薪资面议”，薪数缺失文案改为“请选择薪资薪数”；地址、无障碍标签和职位标题继续保留既有安全中文校验。
46. jobs form demo validation copy：招聘人数、福利标签字段当前未接稳定 API/view model，本轮不新增 DTO/字段；guard 锁住不得在页面提前硬造 `headcount/benefits` 表单字段。
47. jobs list empty/loading/error polish：`/jobs` 列表加载失败时统一展示安全中文“职位列表暂不可用，请稍后重试”并提供“重新加载”入口，不再把接口失败压成“暂无职位数据”。
48. jobs list empty/loading/error polish：当筛选条件或发布 Tab 生效且结果为空时，列表空态改为“暂无符合条件的职位”；无筛选空态继续展示“暂无职位数据”。
49. jobs demo route readiness guard：`/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` route 层必须继续只做 `ProtectedEnterprisePage + page component` 包装，不得在 route/page 层直读 API、回退 mock 或散落跨端承诺文案。
50. jobs demo route readiness guard：jobs route/readiness 的真实数据来源、fallback 边界和写动作仍由 `JobsManagementBoard`、`EnterpriseJobPublishPage` 与 adapter seam 承接；本轮只把 guard/typecheck 锁得更严。
51. company onboarding demo state UX：`/company` 的 `platform_pending` 必须明确展示“待平台审核/已提交，等待平台审核”口径；`approved` 只表示企业认证已通过，可继续企业端资料维护和职位操作，不承诺职位、小程序或生产闭环完成。
52. company onboarding demo state UX：当企业认证 read model 加载失败时，页面必须显示 `企业认证状态暂不可用` 和安全中文 `当前未能确认企业认证状态，页面已按待提交资料展示，请稍后刷新重试。`；页面不得把 API 404/请求失败/未提交误报成“已认证通过”。
53. company onboarding demo state UX：本轮只收口企业认证页演示状态体验和 source guard，不改 API/shared-kernel/平台端/小程序，不扩 RBAC；后续用户验收仍需人工确认 `/company` 页面状态流转。
54. ponytail company/jobs guard slim：`verify-certification-readiness-gate.mjs` 只保留 `/company` 企业认证状态与安全文案断言；`/jobs` 发布入口认证拦截和发布页认证 gate 继续由 `verify-company-job-publish-final.mjs`、`verify-job-publish-page-auth-address-ux.mjs` 负责，避免多个脚本重复锁同一件事。
55. job detail demo readiness slim：当前 `/jobs` 详情 Drawer 已覆盖职位名称、薪资范围、工作城市/详细地址、无障碍适配、职位详情、审核状态、上下架状态与驳回原因；`/jobs/[jobId]/edit` 继续通过 adapter seam 回填，演示最小详情集已满足。
56. job detail demo readiness slim：“招聘人数 / 福利标签” 仍是 API/view model 未稳定字段，企业端继续不展示、不硬造；现有 guard 已锁住页面不得提前新增 `headcount/benefits` 字段。
57. standard job catalog publish entry：当前仓库只有标准职位库设计文档，没有 shared-kernel/API 可复用 occupation 运行时契约；企业端不得单侧硬造标准职位枚举或本地词典。
58. job management real closeout：`/jobs` 列表空态/错误态、审核状态/上架状态、驳回原因、详情 Drawer、编辑入口禁用原因和提审/上架按钮安全可点性已由现有 adapter/view model 收口，当前无需新增 runtime UI。
59. ponytail job cert guard slim：`verify-job-publish-page-auth-address-ux.mjs` 已删除被 `verify-company-job-publish-final.mjs` 覆盖的认证 gate / 薪资提示重复断言，继续只守 jobs 路由壳、地址选择器和发布表单壳。
60. ponytail job cert guard slim：标准职位库接入仍等待 shared-kernel/API 最小 occupation 契约合入主仓；企业端当前不在脚本或页面层绕过公共契约。
61. standard job catalog publish entry v2：主仓已合入 `6092e3ef merge: api standard job catalog minimal contract`；企业端当前恢复标准岗位入口任务，直接消费 `GET /api/v1/enterprise/standard-job-catalog` 与 `GET /api/v1/enterprise/standard-job-catalog/:code`，不自建岗位枚举。
62. standard job catalog publish entry v2：本轮只把标准岗位作为职位发布/编辑表单的辅助选择源；选择后自动填充 `title`，当前不把 `occupationCode` 写入草稿/提审 payload，正式 occupation 入库待后续 API/DTO 下一刀。
63. jobs detail drawer copy closeout：`/jobs` 列表、详情 Drawer、编辑入口和发布动作文案已再次复核；当前未出现“小程序可见 / 公开列表可见 / 用户验收完成”这类跨端承诺，`已上架 / 待上架 / 已下架` 继续只表示企业端状态。
64. jobs detail drawer copy closeout：详情 Drawer 继续只展示 `审核驳回说明 / 驳回原因` 和职位安全 view model；下架确认里的“下架后小程序端将不再展示该职位。”仍是当前唯一保留的跨端提醒，其余路径不新增跨端可见性承诺。

## 7. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/enterprise-web/task-handoff.md`

## 8. 最新 handoff

1. `docs/tasks/enterprise-web/handoffs/2026-07-08-enterprise-applications-feedback-closeout.md`
2. `docs/tasks/enterprise-web/handoffs/2026-07-08-enterprise-interviews-feedback-closeout.md`
3. `docs/tasks/enterprise-web/handoffs/2026-07-08-enterprise-company-feedback-closeout.md`
4. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-jobs-new-feedback-pass.md`
5. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-interviews-followup-mainline-closeout.md`
6. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-dashboard-workbench-closeout.md`
7. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-interviews-status-display-closeout.md`
8. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-interview-mainline-runtime-closeout.md`
9. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-interview-result-api-mainline-closeout.md`
10. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-interview-real-readback-closeout.md`
11. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-candidate-search-entry-closeout.md`
12. `docs/tasks/enterprise-web/handoffs/2026-07-09-enterprise-candidate-api-seam-closeout.md`
