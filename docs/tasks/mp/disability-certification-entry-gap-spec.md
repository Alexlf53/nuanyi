# 小程序残疾人认证入口缺口规格

更新日期：2026-07-02
任务编号：`MP-DISABILITY-CERT-ENTRY-GAP-SPEC-01`
负责人：小邓
范围：小程序 `apps/mp` 求职者侧入口、占位文案、后续 API/shared-kernel 依赖梳理

## 1. 结论

小程序当前不应抢先实现残疾人认证真实提交、材料上传、审核进度或状态流转。下一步真实接入前，必须先由 API/shared-kernel 定义残疾人认证状态枚举、当前认证详情 DTO、材料上传/访问契约、审核结果、驳回原因、重新提交规则、隐私脱敏和结构化错误码。

本轮小程序只做入口缺口规格和轻量占位收口：用户可以看到“残疾人认证待接入/材料与审核状态待平台接口支持”，但不能看到假造的审核中、审核通过、材料上传成功或平台内部审核状态。

## 2. 当前小程序现状

当前 `apps/mp` 已有以下求职者侧触点：

1. `我的`页：展示实名认证和残疾认证 badge，常用功能入口包括在线简历、附件简历、求职期望、住址管理。
2. `简历`页：展示 `resume.disabilityInfo.disabilityType`、`disabilityLevel`、`disabilityAuthStatus`，来源为当前简历 API 的 adapter 映射。
3. `投递前置校验`页：展示 API 返回的投递前置结果；历史 fixture 中曾有“残疾证认证”检查项。
4. `消息`页：历史 fixture 中曾有“残疾证认证正在平台审核”的系统消息。

这些触点目前只能作为提示或占位，不能代表真实残疾人认证审核 API 已接入。

## 3. 推荐 MVP 入口

### 3.1 首选入口：我的页账号区

推荐把残疾人认证真实入口放在 `我的`页账号区或账号认证区。理由：

1. 残疾人认证属于账号资质，不属于单次投递或简历编辑字段。
2. 用户在找工作前通常从 `我的`页补齐账号资料，入口稳定且可回访。
3. 认证涉及隐私材料，入口需要有明确说明、状态和隐私提示，不适合藏在投递失败 toast 里。

真实 API 未接入前，入口只展示：

```text
残疾人认证待接入
材料与审核状态待平台接口支持
```

点击只允许提示“残疾人认证页待平台接口支持”，不得进入假上传页。

### 3.2 辅助入口：简历页残疾情况区

简历页可以展示残疾类别/等级等求职资料，但认证状态应来自认证详情 DTO 或当前简历 API 中明确的只读字段。真实接入前，简历页只保留只读提示，不提供材料提交、审核进度或重新提交动作。

### 3.3 辅助入口：投递前置提示

投递前置仍以 API 返回的 `canApply / blockReasons / resumeCompletion / existingApplicationId` 为准。若 API 后续返回“残疾认证未满足”的阻断项，小程序只展示 API 提供的阻断文案和去认证入口，不本地判断“待审核/驳回/通过”。

## 4. 等待 API/shared-kernel 确认的契约

### 4.1 状态枚举和展示 meta

需要确认：

1. 残疾人认证状态枚举是否进入 `packages/shared-kernel`，例如未提交、待审核、审核通过、审核驳回等是否沿用通用审核状态。
2. 小程序求职者侧展示 label、tone、说明文案是否由 shared-kernel meta 或 API 返回，不在页面本地维护完整状态机。
3. 平台内部审核状态、分配状态、处理人、工单状态不得进入小程序展示。

### 4.2 当前认证详情 DTO

小程序需要一个求职者侧当前认证详情接口。建议 API/shared-kernel 明确：

1. `certificationId`
2. `status`
3. `statusLabel`
4. `statusDescription`
5. `disabilityType`
6. `disabilityLevel`
7. `certificateNumberMasked`
8. `submittedAt`
9. `reviewedAt`
10. `rejectReason`
11. `canResubmit`
12. `requiredMaterials`
13. `existingMaterials`

字段命名以 API/shared-kernel 最终契约为准。

### 4.3 材料上传和访问

需要确认：

1. 上传入口是否使用统一文件服务。
2. 小程序是否拿临时上传凭证、直传地址或后端转发上传。
3. 材料字段：材料类型、文件名、大小、mime、上传时间、脱敏展示名、是否可预览。
4. 小程序不得持久展示 OSS 私有 URL、身份证号、残疾证号等敏感明文。
5. 材料预览必须走受控访问字段或短期凭证，过期和无权限要有结构化错误码。

### 4.4 审核结果、驳回原因和重新提交

需要确认：

1. 驳回原因是否结构化，例如材料模糊、信息不一致、证件过期、材料缺失。
2. 驳回原因是否允许展示给求职者，以及是否需要脱敏。
3. `canResubmit` 的规则：哪些状态可重新提交、是否覆盖旧申请、是否生成新审核任务。
4. 重新提交后旧材料、旧审核日志和平台操作日志如何保留。

### 4.5 权限、隐私和错误码

需要确认：

1. 只有当前求职者本人可读写自己的认证资料。
2. 小程序响应不返回身份证号、残疾证号、OSS 私有 URL 或平台审核内部备注。
3. 登录态缺失、无权限、状态不可提交、材料类型非法、文件过大、病毒/安全扫描失败、重复提交等错误码。
4. 错误文案应是求职者可理解的中文 fallback，不暴露内部 error message。

## 5. 小程序接入边界

后续真实接入时，小程序应遵守：

1. 新增 `miniapp-disability-certification-api` / mapper / adapter 边界，页面不直接 `uni.request`。
2. 页面只消费 adapter view model，不本地发明完整状态机。
3. mock/fixture 只能集中在 adapter/fixture 层，并清楚标记为 API pending。
4. 投递前置只消费 API 返回阻断项，不绕过 API。
5. 消息页不反向驱动认证状态，不做假已读或假审核成功。

## 6. 本轮禁止事项

1. 不新增真实残疾人认证状态、DTO、权限码、日志、字段字典。
2. 不新增材料上传页，不调用上传 API，不假造上传成功。
3. 不写死材料 URL、OSS URL、身份证号、残疾证号。
4. 不在小程序展示平台审核内部状态、处理人、分配状态或工单状态。
5. 不让页面直接拼认证接口或调用 `uni.request`。

## 7. 后续建议任务

1. `FOUNDATION-DISABILITY-CERT-CONTRACT-01`：API/shared-kernel 收口残疾人认证状态、DTO、材料访问、权限、错误码、日志和状态历史。
2. `API-MINIAPP-DISABILITY-CERT-READ-01`：提供小程序当前认证详情读接口和安全脱敏 mapper。
3. `API-MINIAPP-DISABILITY-CERT-SUBMIT-01`：提供材料上传/提交/重新提交接口。
4. `MP-DISABILITY-CERT-ENTRY-API-01`：小程序在 `我的`页接真实入口和详情展示，只走 adapter。
5. `MP-APPLICATION-PRECHECK-DISABILITY-CERT-01`：投递前置消费 API 返回的残疾认证阻断项，不本地判断状态。
