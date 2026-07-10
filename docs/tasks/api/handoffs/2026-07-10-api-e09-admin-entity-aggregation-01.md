# API-E09-ADMIN-ENTITY-AGGREGATION-01

日期：2026-07-10
负责人：小习
范围：`apps/api`、`packages/shared-kernel`

## 任务

提供平台端 E09 所需的残疾人、企业、职位聚合查询接口，支撑可演示的管理列表和详情读回。

## 改动

1. 新增 shared-kernel 聚合 DTO：
   - `AdminDisabledPersonEntityListItemDto` / `AdminDisabledPersonEntityDetailDto`
   - `AdminCompanyEntityListItemDto` / `AdminCompanyEntityDetailDto`
   - `AdminJobEntityListItemDto` / `AdminJobEntityDetailDto`
2. 新增 admin 只读入口：
   - `GET /api/v1/admin/entities/disabled-persons`
   - `GET /api/v1/admin/entities/disabled-persons/:userId`
   - `GET /api/v1/admin/entities/companies`
   - `GET /api/v1/admin/entities/companies/:companyId`
   - `GET /api/v1/admin/entities/jobs`
   - `GET /api/v1/admin/entities/jobs/:jobId`
3. 聚合口径：
   - 残疾人：复用残疾证认证任务 + 投递线索，详情返回认证状态和投递关联摘要。
   - 企业：复用企业入驻审核 + 职位审核任务 + 投递线索，详情返回最新审核、联系人和职位摘要。
   - 职位：复用职位审核任务 + 投递线索，详情返回最新审核和投递摘要。
4. 合同测试覆盖三类实体 list/detail 的 DTO shape 和关键关联读回。

## 验证

已跑：

1. `pnpm --filter @nuanyi/api exec tsx test/admin-entity-aggregation-contract.test.ts`
2. `pnpm exec tsx test/*admin*entity*.test.ts`（在 `apps/api` 目录；仓库根直接跑会被 zsh 提前展开失败）
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `pnpm --filter @nuanyi/shared-kernel build`
6. `git diff --check`

## 风险和后续

1. 本轮只做 read/query + DTO + contract，不做复杂权限、导出、风控、A05/A06 生产化或新状态机。
2. 职位列表当前聚合已有职位审核任务；未新增 admin 全量职位 Prisma 查询表。
3. 本轮改 API runtime/controller/module/DTO；若马上接口验收，需要重启 API 并验 `/api/v1/health` 与目标接口。
