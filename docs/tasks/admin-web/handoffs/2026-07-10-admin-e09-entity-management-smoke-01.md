# ADMIN-E09-ENTITY-MANAGEMENT-SMOKE-01

## 任务状态

已完成平台端对象管理合并后 smoke 收口。

## 改动范围

- `apps/admin-web/src/features/platform-pages/candidates/candidate-pool-api.ts`：对照 main 内 API E09 和 shared-kernel DTO 做最小修正：
  - 保持三类列表/详情请求均走 `/api/v1/admin/entities/disabled-persons|companies|jobs`。
  - DTO 边界按 `AdminDisabledPersonEntity*`、`AdminCompanyEntity*`、`AdminJobEntity*` 真实字段对齐。
  - 修正残疾人认证摘要字段、企业联系字段和职位城市可选字段展示。

## 未触碰范围

- 未新增菜单。
- 未重做页面。
- 未做批量操作、导出、复杂权限配置或生产 data scope。
- 未改 API、shared-kernel、企业端、小程序端。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl --connect-timeout 5 -I http://127.0.0.1:3003/candidates`：HTTP 200。
- `curl --connect-timeout 5 -sS http://127.0.0.1:3001/api/v1/health`：3001 未启动，连接失败，未做真实 API 数据 smoke。

## Stop Line / 风险

- API E09 controller 和平台 E09 adapter 均已在本地 main 基线内。
- 当前环境 3001 未启动；需要 API 服务启动后再补 `/api/v1/admin/entities/*` 三类列表和详情真实数据 smoke。

## Git 状态

- 分支：`feat/admin-e09-entity-management-smoke`
- 本轮提交范围仅包含 `apps/admin-web` 对象管理 adapter 和平台 handoff。
