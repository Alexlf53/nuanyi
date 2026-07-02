# 平台端残疾人认证审核 API 缺口规格

日期：2026-07-02

任务编号：`ADMIN-DISABILITY-CERT-AUDIT-API-GAP-SPEC-01`

状态：Draft for API/shared-kernel alignment

## 范围

本文只梳理平台端残疾人认证审核页壳接入真实 API 前的契约缺口和 adapter 边界，不修改 API、shared-kernel、企业端、小程序，也不新增审核状态、DTO、权限码或真实接口假实现。

当前平台端已有页面壳：

1. 路由：`/audit/disability-certifications`。
2. 数据来源：`apps/admin-web/src/features/platform-pages/audit/disability-certification-audit-api.ts` 内部 mock/fixture，标记为 `DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'mock_shell'`。
3. 页面已复用平台端共享组件：`AdminStatusBadge`、`ReviewDetailSections`、`ReviewDetailText`、`ReviewDetailLinkStack`、`ReviewLogDrawer`、`AdminTimeRangeFilter`、`buildAdminTabItems`。
4. 审核动作当前禁用并展示“待 API 接入”，不伪造成功。

## 对照现有审核契约

企业入驻审核当前使用通用审核任务接口：

1. `GET /api/v1/admin/audit-tasks?type=company_onboarding`
2. `GET /api/v1/admin/audit-tasks/:auditTaskId`
3. `POST /api/v1/admin/audit-tasks/:auditTaskId/reviews`
4. `GET /api/v1/admin/audit-tasks/:auditTaskId/logs`

职位审核当前使用独立职位审核任务接口：

1. `GET /api/v1/admin/job-posting-audit-tasks`
2. `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId`
3. `POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews`
4. `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs`

shared-kernel 已存在 `AuditType.DisabilityCertificate = 'disability_certificate'` 和通用 `AuditStatus`。是否直接复用通用审核任务接口，还是新增残疾人认证专用审核任务接口，需要 API/shared-kernel 统一决定。平台端建议优先走通用审核任务模型：

1. `GET /api/v1/admin/audit-tasks?type=disability_certificate`
2. `GET /api/v1/admin/audit-tasks/:auditTaskId`
3. `GET /api/v1/admin/audit-tasks/:auditTaskId/logs`
4. `POST /api/v1/admin/audit-tasks/:auditTaskId/reviews`

如果 API 侧因领域隔离选择专用路径，也应保持 list/detail/logs/review 四类能力和响应结构与审核中心一致，例如：

1. `GET /api/v1/admin/disability-certification-audit-tasks`
2. `GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId`
3. `GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs`
4. `POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews`

## 缺口清单

### shared-kernel

1. 确认 `AuditType.DisabilityCertificate` 是否作为残疾人认证审核唯一类型值。
2. 确认残疾人认证审核状态是否复用通用 `AuditStatus`，以及页面文案 meta 是否由 `auditStatusMeta` 统一提供。
3. 补齐列表、详情、日志、审核动作 DTO 契约导出；平台端不在页面中自建稳定 DTO。
4. 补齐字段字典或展示 meta：残疾类别、残疾等级、证件有效期、材料类型、提交渠道。
5. 明确脱敏规则：手机号、证件号、身份证明、残疾人证材料的前端可见字段。

### API

1. 列表查询：支持状态 tab、关键词、提交时间范围、分页；返回列表项和总数。
2. 详情查询：返回认证人基础信息、脱敏证件信息、残疾类别/等级、证件签发/有效期、证明材料、提交渠道、审核备注。
3. 日志查询：返回操作名、时间、操作人展示名、备注、分页和 profile 信息；日志只用于展示，不承载业务判断。
4. 审核动作：支持通过/驳回；驳回原因必填；审核人从登录态或统一 header 获取，不应由页面随意传用户身份。
5. 材料访问：返回文件 id、文件名、mimeType、受控访问 URL 或下载 token；不得要求页面持久化私有附件 URL。
6. 错误语义：至少区分 401、403、404、409、422 和 5xx，平台端统一转短中文提示，不透出 URL/header/token/后端原始错误。

### 权限/RBAC

1. 菜单可见权限：残疾人认证审核入口。
2. 列表/详情读取权限。
3. 日志读取权限。
4. 审核动作权限。
5. 权限码应由公共底座/API 明确，平台端不硬编码临时权限判断。

### 操作日志

1. 日志 DTO 需要稳定字段：`operation`、`time`、`operatorName`、`remark`、`pagination`。
2. 日志 profile 可复用 `ReviewLogDrawer` 字段配置，建议包含姓名、手机号脱敏、证件号脱敏。
3. 页面不得从日志反推当前状态；状态以审核任务 DTO 为准。

### 材料字段

1. 认证人：姓名、手机号脱敏、用户 id 或申请人 id。
2. 证件：证件号脱敏、残疾类别、残疾等级、签发日期、有效期。
3. 材料：残疾人证、身份证明或其他证明材料；字段需区分文件名、类型、访问凭证。
4. 提交信息：提交时间、提交渠道、最近更新时间。
5. 审核信息：审核状态、审核人、审核时间、驳回原因或审核备注。

## 平台端 adapter 边界

真实 API 接入时，平台端只替换 `disability-certification-audit-api.ts` 的 adapter 实现，页面继续只调用 adapter，不直接 fetch。

adapter 负责：

1. 将 API DTO 映射到当前页面 view model。
2. 只暴露脱敏后的手机号、证件号和受控材料信息。
3. 将 API 错误收敛为平台端短中文错误，不泄露 URL/header/token/原始错误。
4. 读取 shared-kernel 状态 meta 或 API 返回的稳定展示 meta；页面不新增状态色表。
5. 保留现有 typecheck/static guard：页面不得直接 fetch，详情必须消费 `ReviewDetailSections`，日志必须消费 `ReviewLogDrawer`，状态必须消费 `AdminStatusBadge`。

adapter 不负责：

1. 发明残疾人认证状态机。
2. 发明权限码或审核动作权限。
3. 本地拼接操作日志或状态历史。
4. 把 mock 成功当成真实写接口。

## 可复用与阻塞项

可立即复用：

1. 页面壳、筛选区、列表样式、Tab 数量展示。
2. `AdminStatusBadge` 状态展示入口。
3. `ReviewDetailSections` 详情字段展示。
4. `ReviewLogDrawer` 日志展示壳和空态。
5. 审核动作区的禁用态和短提示口径。

必须等待 API/shared-kernel 收口：

1. 真实审核状态、状态 meta 和 tab 统计。
2. 残疾人认证列表/详情/日志/审核动作 DTO。
3. 材料访问与脱敏规则。
4. RBAC 权限码与菜单权限。
5. 审核动作启用、通过/驳回提交和冲突处理。

## 下一刀接入验收标准

1. 页面仍只调用 adapter/service，不在 TSX 直接 fetch。
2. mock source 标记移除或改为真实 API source，并在 handoff 写清 API 依赖。
3. 列表、详情、日志、审核动作均按 API/shared-kernel 契约映射。
4. 通过、驳回动作不 fake success；成功后刷新列表/详情/日志。
5. 材料 URL 不进入长期 view model；页面只消费受控访问字段。
6. 跑 `pnpm --filter @nuanyi/admin-web typecheck`、`lint`、`build`、`git diff --check`，并探活 `/audit/disability-certifications`。

## 建议后续任务

1. `FOUNDATION-DISABILITY-CERT-AUDIT-CONTRACT-01`：API/shared-kernel 收口残疾人认证审核状态、DTO、权限、日志和材料契约。
2. `ADMIN-DISABILITY-CERT-AUDIT-API-INTEGRATION-01`：平台端 adapter 接真实 list/detail/logs/review API。
3. `ADMIN-DISABILITY-CERT-AUDIT-E2E-01`：补页面探活、审核动作联调和错误 UX 验证。
