# 企业入驻审核闭环契约

更新日期：2026-06-29

## 1. 本轮目标

本轮只打通一条最小可验收链路：

```text
企业端提交入驻资料 -> 平台端审核企业入驻 -> 企业端查看审核结果
```

本轮不做职位发布，不做小程序职位展示，不接真实第三方企业认证。第三方认证结果在演示链路中用 API/dev seed 或明确 mock 边界模拟，但状态口径必须和公共底座一致。

## 2. 参与端

| 角色 | 本轮职责 | 不做 |
| --- | --- | --- |
| 小习 / API | 提供企业入驻申请、平台审核、企业查询状态的最小 REST 契约或可演示接口。 | 不做小程序，不做职位，不新增 shared-kernel 状态。 |
| 小蒋 / 企业端 | 企业认证页支持提交入驻资料，并展示平台待审核、审核通过、审核驳回和驳回原因。 | 不做职位发布，不自行定义审核状态。 |
| 小毛 / 平台端 | 审核中心能看到企业入驻审核任务，并执行通过或驳回。 | 不做职位审核，不做客服代录。 |
| 小邓 / 小程序 | 本轮待命。 | 不参与企业入驻审核闭环。 |

## 3. 状态口径

状态必须复用 `packages/shared-kernel` 已有公共底座：

| 场景 | 状态来源 | 机器值 | 展示含义 |
| --- | --- | --- | --- |
| 企业提交资料后 | `CompanyAuthStatus.Submitted` | `submitted` | 已提交资料。 |
| 模拟第三方认证中 | `CompanyAuthStatus.ThirdPartyPending` | `third_party_pending` | 第三方认证中。 |
| 模拟第三方认证通过，等待平台审核 | `CompanyAuthStatus.PlatformPending` | `platform_pending` | 平台待审核。 |
| 平台审核通过 | `CompanyAuthStatus.Approved` | `approved` | 入驻审核通过。 |
| 平台审核驳回 | `CompanyAuthStatus.Rejected` | `rejected` | 入驻审核驳回，必须展示原因。 |

说明：

1. 本轮演示可直接让提交后的状态进入 `platform_pending`，不强制展示第三方认证中。
2. 前端展示文案、色调、终态判断优先使用 `getCompanyAuthStatusMeta`。
3. 不允许在企业端或平台端新增另一套企业入驻状态文案。

## 4. 最小 REST 契约

API 前缀沿用 `/api/v1`。

| 方法 | 路径 | 端 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/enterprise/company/onboarding` | 企业端 | 获取当前企业入驻资料和审核状态。 |
| `PUT` | `/api/v1/enterprise/company/onboarding` | 企业端 | 保存或提交企业入驻资料；本轮提交后可进入 `platform_pending`。 |
| `GET` | `/api/v1/admin/audit-tasks?type=company_onboarding` | 平台端 | 获取企业入驻审核任务列表。 |
| `GET` | `/api/v1/admin/audit-tasks/:auditTaskId` | 平台端 | 获取企业入驻审核详情。 |
| `GET` | `/api/v1/admin/audit-tasks/:auditTaskId/logs?page=1&pageSize=10` | 平台端 | 获取该唯一性下的企业入驻审核日志；必须分页。 |
| `POST` | `/api/v1/admin/audit-tasks/:auditTaskId/reviews` | 平台端 | 提交审核通过或驳回；驳回必须带 `rejectReason`。 |

本轮如果 API 只能先做 contract-only，也必须把上述路径、DTO、验证测试和未实现原因写入 API handoff。

## 5. 最小 DTO 字段

### 企业入驻资料

```ts
interface CompanyOnboardingProfileDto {
  companyId: string;
  auditTaskId?: string;
  authStatus: CompanyAuthStatus;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyNature;
  industry: CompanyIndustry;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  logoFile?: FileAssetDto;
  businessLicenseFile?: FileAssetDto;
  submittedAt?: string;
  reviewedAt?: string;
  rejectReason?: string;
  rejectedFields?: Array<keyof CompanyOnboardingProfileDto>;
}
```

### 平台审核任务

```ts
interface CompanyOnboardingAuditTaskDto {
  auditTaskId: string;
  auditType: AuditType.CompanyOnboarding;
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  adminMobile: string;
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  submittedAt: string;
  latestUpdatedAt?: string;
  status: AuditStatus.PlatformPending | AuditStatus.RiskReview | AuditStatus.Approved | AuditStatus.Rejected;
  reviewedAt?: string;
  reviewerId?: string;
  riskResult?: string;
  rejectReason?: string;
}
```

### 审核提交

```ts
interface ReviewCompanyOnboardingRequestDto {
  result: 'approved' | 'rejected';
  rejectReason?: string;
}
```

### 审核日志

```ts
interface CompanyOnboardingAuditLogDetailDto {
  profile: {
    adminMobile: string;
    unifiedSocialCreditCode: string;
    companyName: string;
  };
  logs: Array<{
    operation: '企业提交审核' | '平台审核通过' | '平台审核驳回';
    time: string;
    remark?: string;
  }>;
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}
```

规则：

1. `result=rejected` 时 `rejectReason` 必填，100 字以内。
2. 企业端资料状态字段统一为 `authStatus`，平台审核任务状态字段统一为 `status`，不要再混用 `reviewStatus`。
3. 审核通过后企业端必须能看到 `approved`。
4. 审核驳回后企业端必须能看到 `rejected` 和 `rejectReason`。
5. 企业入驻唯一性按 `adminMobile + unifiedSocialCreditCode + companyName` 判断；注册时填写的手机号默认为企业管理员手机号。
6. 企业资料字段约束：企业全称 30 字以内，企业简称 10 字以内，统一社会信用代码 18 位英文或数字，法人姓名 15 字以内且支持英文空格，注册地址/详细地址 30 字以内，招聘联系人 15 字以内且支持英文空格，招聘联系人手机号 11 位，联系座机号可为空且格式为区号 + 8 位数字。
7. 平台列表只展示同一唯一性下的最新当前态记录，并按 `latestUpdatedAt` 倒序；历史提交和审核通过/驳回进入日志能力展示。
8. 审核驳回不是最终不可操作态，平台允许对当前最新驳回记录再次改判为通过；通过后必须追加“平台审核通过”日志，并刷新当前态。审核通过后不允许再次驳回或重复通过，除非企业重新提交生成新的当前态记录。
9. 所有面向用户展示的业务时间统一格式为 `YYYY-MM-DD HH:mm:ss`；API 仍可返回 ISO 字符串，前端展示前必须格式化。
10. 审核日志可能较多，日志接口和平台端日志抽屉必须支持分页，默认 `page=1&pageSize=10`，不能一次性把全部日志塞进抽屉。

## 6. 验收路径

演示验收按以下步骤：

1. 企业端打开企业认证页。
2. 填写企业名称、统一社会信用代码、企业性质、行业、招聘联系人、招聘联系人手机号、联系座机号、地址，提交入驻资料。
3. 企业端显示“平台待审核”。
4. 平台端打开审核中心，筛选或查看“企业入驻审核”任务。
5. 平台端对该任务执行“审核通过”。
6. 企业端刷新，显示“审核通过”。
7. 重置或使用另一条演示数据，平台端执行“审核驳回”并填写原因。
8. 企业端刷新，显示“审核驳回”和原因。
9. 平台端可对当前最新驳回记录再次执行“审核通过”，企业端刷新后显示“审核通过”。

## 7. 会话派工边界

1. 小习可改 `apps/api/**` 和 `docs/tasks/api/task-handoff.md`。
2. 小蒋可改 `apps/enterprise-web/**` 和企业端 handoff。
3. 小毛可改 `apps/admin-web/**` 和平台端 handoff。
4. 本轮禁止任何端会话改 `packages/shared-kernel`、根依赖、lockfile、Prisma schema 最终位置或其他端目录。
5. 如发现必须改公共底座，先写入 handoff 并停止，等老梁统一处理。

## 8. Handoff 要求

三个开发会话完成前必须按 `docs/lead/handoff-protocol.md` 更新各自 handoff。没有 handoff，不算完成。
