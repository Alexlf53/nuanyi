# 官网联系线索 API 主链路

日期：2026-07-09
分支：`feat/api-marketing-contact-leads-mainline-20260709`

## 任务目标

新增官网联系线索 API 主链路：官网提交独立入库，不混入现有 `application_leads` 投递线索池；同时给平台后续列表、详情、分配、跟进、完单预留最小 API/runtime 落点。

## 实际改动

1. Prisma / 数据模型
   - 新增 `marketing_contact_leads`
   - 新增 `marketing_contact_lead_follow_records`
   - 新增迁移：`prisma/migrations/20260709090000_marketing_contact_leads/migration.sql`
2. Domain
   - 新增 `apps/api/src/modules/domain/marketing-contact-leads/*`
   - 独立维护官网联系线索 submit/list/get/assign/follow/complete
   - 线索状态沿用公共底座既有四态：`pending_assignment`、`pending_follow`、`following`、`completed`
3. API
   - 新增 `POST /api/v1/marketing/contact-leads`
   - 新增平台后续可接 runtime：
     - `GET /api/v1/admin/marketing/contact-leads`
     - `GET /api/v1/admin/marketing/contact-leads/:leadId`
     - `POST /api/v1/admin/marketing/contact-leads/:leadId/assign`
     - `POST /api/v1/admin/marketing/contact-leads/:leadId/follow-records`
     - `POST /api/v1/admin/marketing/contact-leads/:leadId/complete`
4. 合同测试
   - 新增 `apps/api/test/marketing-contact-lead-http-contract.test.ts`

## 请求/响应口径

- 官网提交接口：`POST /api/v1/marketing/contact-leads`
- 请求：
  - `identity='enterprise'`：`companyName/contactName/position/phone`
  - `identity='jobseeker'`：`jobseekerName/jobseekerPhone/selfJobSeeking/disabilityType/disabilityLevel/hasCertificate`
- 成功响应：`{ success: true, data: { leadId, leadType } }`
- 手机校验：仅做基础大陆手机号校验，拦明显非法值

## 边界说明

1. 不复用 `application_leads` / `application_lead_follow_records`
2. 不改 admin-web / marketing-web 页面
3. 当前只把平台官网提交和平台后续处理 API/runtime 接起来，不扩搜索、统计、miniapp

## 验证

- 已通过：
  - `pnpm --filter @nuanyi/api test`
  - `pnpm --filter @nuanyi/api typecheck`
  - `pnpm --filter @nuanyi/api lint`
  - `pnpm --filter @nuanyi/api build`
  - `git diff --check`
- 额外说明：
  - `pnpm --filter @nuanyi/api exec tsx test/marketing-contact-lead-http-contract.test.ts` 当前未通过，本地缺少 `DATABASE_URL`，该合同测试依赖真实 Prisma 数据库连接；代码与 Prisma Client 已生成完成。

## 风险

1. 当前 admin marketing contact leads 先给最小 runtime 落点，尚未接 RBAC route permission 和更细分页筛选。
2. 本包改了 Prisma schema 和 API runtime；合主仓后需要重启 API 3001，并执行 migration 后再验 `/api/v1/health` 与目标接口。
