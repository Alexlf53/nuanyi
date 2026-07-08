# 平台端当前上下文快照

更新日期：2026-07-08

用途：小毛/平台端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f3a66-8b0c-7082-9174-5d6bf90911d1` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 当前主线 | admin demo audit approval confirmation guard |
| 当前任务 | `ADMIN-DEMO-AUDIT-APPROVAL-CONFIRMATION-GUARD-01` |
| 已接 runtime | 三审核页通过/驳回、残疾证材料受控入口、线索池分配/跟进/完单、`/interviews` 壳页面等既有 runtime 保持不变；本轮聚焦 `/audit/company-onboarding`、`/audit/job-postings` 的演示操作确认链：企业入驻审核补批量通过确认框，企业详情失败 toast 改走安全中文；企业/职位审核的通过/驳回成功反馈、失败反馈、刷新/返回链路继续复用既有 adapter/runtime，不扩 RBAC、不改 API |
| readiness/guard | 审核中心新增 approval confirmation/source guard，锁住企业入驻审核与职位审核的通过确认、驳回提交、成功后 refresh/返回、失败后安全中文反馈，以及浏览器继续只走同源 `/api/...` 代理；`enableThirdPartyVerification` / `enablePlatformAudit` 仍只允许留在 adapter/model seam 和 `auditPolicySummary` 展示位，不代表审核生产闭环或 RBAC production ready |
| 页面壳/占位 | `/dashboard` 是 P0 后台骨架；`/interviews` 是面试模块 readiness 页面壳；`/settings/logs`、`/settings/configs`、`/risk` 是展示骨架或占位，不代表生产能力 |
| 后续债务 | 职位审核动作结果还未统一收口成 `actionExecuted/safeMessage/disabledReason/refreshNeeded` view model；正式 RBAC/policy source/permission source、data scope、settings accounts、真实面试列表/详情/动作 API、真实日志查询、生产配置中心、真实风控复核、投递/面试完整闭环仍待 API/session/公共底座；残疾证审核的演示 checklist/guard 仍在后续队列中 |

当前验证：`pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`、`pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts`、`pnpm --filter @nuanyi/admin-web verify:source-guards`、`typecheck`、`lint`、`build`、`git diff --check` 已通过。`job-audit-safe-consumption.typecheck.ts` 单文件直跑仍受既有 ESM 相对导入限制影响，继续以 `verify:source-guards + typecheck/lint/build` 作为主证据。本轮已从当前 worktree 重启 admin-web：`pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003`，监听 PID `33094`；`http://127.0.0.1:3003/audit/company-onboarding`、`http://127.0.0.1:3003/audit/job-postings` 均 HTTP 200。当前探活时 API `http://127.0.0.1:3001/api/v1/health` 连接失败，说明平台页壳可达，但真实接口链路仍依赖 API 恢复。主仓合入后需重启 3003 才能带上这轮运行时代码。

## 2. 硬规则

1. 只在平台端长期 cwd 内切新分支，不写旧平台端 cwd。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/admin-web/task-handoff.md`。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，完成前必须重启或明确确认 admin-web 服务已重启到当前 worktree，并记录地址、HTTP 200、依赖 API 状态。只写 `curl 200` 不等于已重启。纯 source guard/runner/docs 变更可不重启，但要在 handoff 写清原因。

## 3. 当前业务口径

1. 投递线索池主状态：待分配、待跟进、跟进中、已完单。
2. 待分配支持查看/分配；待跟进支持再次分配/跟进/查看；跟进中支持继续跟进/完单/查看；已完单只查看。
3. `已投递/企业已查看超过 2 天` 是简历匹配状态 SLA 展示规则，只标红持续时间，不改变线索主状态。
4. MVP 不自动判断联系成功/失败；平台运营/客服通过跟进记录表达。
5. 完单原因不拆成状态，后续再展示为“已完单-xxx”。

## 4. 组件统一口径

1. 时间筛选：RangePicker 统一中文占位 `开始时间/结束时间`，单 DatePicker 统一 `请选择时间`。
2. Tabs：选中态统一加粗、颜色、下划线和间距；能展示数量的业务 Tab 按“名称 + 数量”展示，数量必须来自可靠统计或 adapter 映射。
3. 表格字段多时内容区横向滚动，不撑破整页布局。
4. 搜索输入不即时过滤，回车、查询、重置或 Tab 切换才刷新。

## 5. 当前风险 / 待办

1. `/leads` 分配、跟进、完单是投递线索池写动作 runtime，不代表投递/面试模块完整闭环完成。
2. 当前 `/interviews` 只是面试模块页面壳、筛选/详情安全摘要和 adapter seam，不等于面试生产闭环；`auditEvidenceSummary` 只是未来安全摘要消费位，`/settings/logs` 仍不能当真实审计查询能力。
3. 三审核页、线索池、settings、risk 页面不得宣称“生产闭环/全量完成/生产 RBAC 已完成/权限已全量启用/生产审计日志已完成”等完成度文案。
4. 页面 TSX 禁止用 diagnostics、permissions、roles、dataScope、reviewerScope、auditLogEvidence、availableActions、disabledReason、runtimeEnforced、productionReady、policySource 控制按钮或列表；职位审核页面也不得直接用 raw 审核状态或上架状态字符串推断审核成功/上架成功。
5. 后续仍需 API/session 提供投递处理、面试列表/详情/动作、真实 RBAC/policy source、data scope、真实日志/配置/风控契约和安全中文错误文案。
6. `docs/lead/code-thickness-prevention.md` 当前仓库未找到；本轮页面壳瘦身仅按现有 AGENTS、handoff 协议和公共底座规则执行。
7. 本轮审核中心演示 guard 只覆盖企业入驻审核与职位审核的通过确认、驳回提交、刷新/返回与安全反馈边界，不新增权限系统、不扩 RBAC，不代表审核生产闭环完成；当前 API 3001 探活失败也说明真实数据演示仍受外部依赖影响。

## 6. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/admin-web/task-handoff.md`
