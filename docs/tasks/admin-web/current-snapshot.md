# 平台端当前上下文快照

更新日期：2026-07-07

用途：小毛/平台端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f3a66-8b0c-7082-9174-5d6bf90911d1` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 当前主线 | job audit rbac action viewmodel guard |
| 当前任务 | `ADMIN-JOB-AUDIT-RBAC-ACTION-VIEWMODEL-02` |
| 已接 runtime | 三审核页通过/驳回、残疾证材料受控入口、线索池分配/跟进/完单仍按既有 runtime 接线运行；本轮继续不改职位审核 runtime，只补 `/audit/job-postings` 动作按钮、失败提示、刷新行为的 source/typecheck guard，锁住页面继续消费 adapter/model 安全字段 |
| readiness/guard | 职位审核页面继续只消费 adapter/model 输出的安全字段与安全中文错误；本轮把通过/驳回、日志加载、失败提示与刷新行为进一步锁到 `canApproveJob/canRejectJob`、`getReviewErrorMessage/getListErrorMessage/getLogErrorMessage` 与 `jobAuditApi` adapter 结果，不允许页面 TSX 直读 raw diagnostics/RBAC/statusCode/permissionCode/policySource/session raw，也不在 TSX 里用 raw 审核/上架状态字符串推断审核成功或上架成功 |
| 页面壳/占位 | `/dashboard` 是 P0 后台骨架；`/interviews` 是面试模块 readiness 页面壳；`/settings/logs`、`/settings/configs`、`/risk` 是展示骨架或占位，不代表生产能力 |
| 后续债务 | 职位审核动作结果还未统一收口成 `actionExecuted/safeMessage/disabledReason/refreshNeeded` view model；正式 RBAC/policy source/permission source、data scope、settings accounts、真实面试列表/详情/动作 API、真实日志查询、生产配置中心、真实风控复核、投递/面试完整闭环仍待 API/session/公共底座 |

当前验证：`pnpm --filter @nuanyi/admin-web typecheck`、`lint`、`build` 与 `git diff --check` 已通过。单文件 guard 直跑 `node --experimental-strip-types apps/admin-web/src/features/platform-pages/audit/job-audit-safe-consumption.typecheck.ts` 仍受仓库当前 ESM 相对导入解析限制，返回 `ERR_MODULE_NOT_FOUND`，因此继续以三件套和 diff check 作为主验证证据。本次切片只改 source/typecheck guard 与平台端 handoff/current-snapshot，不改 `/audit/job-postings` 运行时代码，因此按 handoff 协议无需重启或重新探活；既有平台服务地址仍为 `http://127.0.0.1:3003`，上一轮 `/audit/job-postings` 探活 HTTP 200 仍作为运行态基线。当前交付口径是“平台端安全消费 guard 收紧 / 待老梁 CR/合入”，不是“RBAC production ready”或“职位审核生产闭环完成”。

## 2. 硬规则

1. 只在平台端长期 cwd 内切新分支，不写旧平台端 cwd。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/admin-web/task-handoff.md`。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，完成前必须重启或明确确认 admin-web 服务已重启到当前 worktree，并记录地址、HTTP 200、依赖 API 状态。只写 `curl 200` 不等于已重启。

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
7. 本轮职位审核 smoke 使用的 dev/header session 与 in-memory/API 进程事实只适合作为平台端验收前置证据，不代表生产 session、生产 RBAC、完整 data scope 或 foundation audit-log writer 已完成。

## 6. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/admin-web/task-handoff.md`
