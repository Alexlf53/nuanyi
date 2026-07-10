# ADMIN-E12-APPLICATION-LEAD-READBACK-RETRY-01

日期：2026-07-10
负责人：小毛
分支：`fix/admin-lead-readback-retry-20260710`

## 任务

收口 `/leads` 对既有投递线索 API 的真实读回、错误态和重试；覆盖分配、跟进、完单、平台代录状态动作后的列表与已打开详情刷新。

## 改动

1. `leads-page.tsx`：动作成功后只使用 API 返回值定位重读对象，重新请求列表和已打开详情，不再把 action response 写入详情状态。
2. 列表与详情读取失败分别展示错误态和重试入口；重试仍调用既有 adapter，不创建本地成功数据或假线索。
3. `lead-pool-detail-drawer.tsx`：支持详情读取错误态与重试动作。
4. 新增 `lead-runtime-readback.typecheck.ts`，并同步既有线索 readback guards 到无本地详情回写的调用口径。

## 验证

- `node --experimental-strip-types src/features/platform-pages/leads/lead-runtime-readback.typecheck.ts`：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- PostgreSQL / Redis：`nuanyi-postgres`、`nuanyi-redis` healthy，端口 `5432` / `6379`。
- API：`http://127.0.0.1:3001/api/v1/health` 返回健康；`GET /api/v1/admin/application-leads` 返回 HTTP 200。
- 平台端：`http://127.0.0.1:3314/leads` 返回 HTTP 200。

## 风险 / 未完成

- 当前 API 线索列表返回空 `items`，没有可操作投递线索；未执行分配、跟进、完单、平台代录状态四个真实写入后的列表/详情 readback。
- 不手工写数据库或新增 seed。待提供可操作投递线索后，用 `platform-auditor-demo` 会话和 `platform_admin` 角色补做四动作 smoke；若 API 未回最新 detail shape，由 API 统一修复，平台端不拼接本地历史。

## Git

本轮仅改 `apps/admin-web` 线索读回界面与 `docs/tasks/admin-web` 交接；未改 API、shared-kernel、状态规则或 DTO。

STATUS: needs-review
FILES: `leads-page.tsx`, `lead-pool-detail-drawer.tsx`, `lead-runtime-readback.typecheck.ts`, `current-task.json`, `task-handoff.md`
TEST: source typecheck、typecheck、build、diff check 通过；`/leads` HTTP 200
NEXT: 提供可操作投递线索后补四个写动作的真实 readback smoke
RISK: API 数据库当前无投递线索，写动作现场验收未完成
