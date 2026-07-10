# ADMIN-E09-ENTITY-MANAGEMENT-UI-01

## 任务状态

已完成平台端 `/candidates` 对象管理入口首轮：残疾人、企业、职位三类聚合列表和详情读回 UI/adapter 边界。

## 改动范围

- `apps/admin-web/src/app/candidates/page.tsx`：补回 `AdminShell`，让 `/candidates` 进入平台端统一壳层。
- `apps/admin-web/src/features/admin-shell.tsx`：复用现有 `/candidates` 路由，加入“对象管理”一级入口，不新增复杂菜单树。
- `apps/admin-web/src/features/platform-pages/candidates/candidate-pool-api.ts`：替换旧候选人池本地数据，新增 E09 对象管理 adapter：残疾人、企业、职位列表与详情均走真实 `/api/v1/admin/entities/*`，并把 shared-kernel DTO 映射为页面 view model。
- `apps/admin-web/src/features/platform-pages/candidates/candidates-page.tsx`：改为三类对象 tab，支持关键词查询、列表、详情抽屉、失败态和重试。

## CR 修正

- 残疾人列表/详情改为请求 `/admin/entities/disabled-persons` 和 `/admin/entities/disabled-persons/:userId`。
- 企业列表/详情改为请求 `/admin/entities/companies` 和 `/admin/entities/companies/:companyId`。
- 职位列表/详情改为请求 `/admin/entities/jobs` 和 `/admin/entities/jobs/:jobId`。
- 页面不再假设 `entityId/maskedMobile/resumeSummary/basicInfo` 等非真实 API 字段；adapter 从 `AdminDisabledPersonEntity*`、`AdminCompanyEntity*`、`AdminJobEntity*` DTO 映射为页面字段。

## 未触碰范围

- 未改 API、shared-kernel、企业端、小程序端。
- 未做批量操作、导出、复杂权限配置、生产 data scope。
- 未本地构造残疾人、企业、职位成功数据。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl --connect-timeout 5 -I http://127.0.0.1:3003/candidates`：HTTP 200。

## Stop Line / 风险

- 页面已按真实 E09 路径和 DTO 映射；若 API 未启动或未合入，页面只显示自然失败态，不本地造成功数据。

## Git 状态

- 分支：`feat/admin-e09-entity-management-ui`
- 本轮提交范围仅包含 `apps/admin-web` 对象管理入口/adapter/page 和平台 handoff。
