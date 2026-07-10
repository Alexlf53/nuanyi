# ADMIN-E11-OPERATION-LOG-E2E-CLOSEOUT-02

日期：2026-07-10
负责人：小毛
分支：`chore/admin-operation-log-e2e-closeout`

## 任务

完成 `/settings/roles` 到 `/settings/logs` 的真实端到端验收，补齐角色保存日志读回、页面刷新和 API 失败态证据；若平台端链路存在缺陷，仅在平台端范围内修复。

## 改动

1. `src/features/platform-pages/shared/admin-api-client.ts`：浏览器侧统一走同源 `/api`，避免隔离 API 端口直连触发跨域失败；服务端仍保留 `NEXT_PUBLIC_API_BASE_URL` 目标。
2. `next.config.ts`：将 `/api/:path*` 代理目标改为跟随 `NEXT_PUBLIC_API_BASE_URL`，支持平台端 `3313` 对接隔离 API `4314`。
3. `src/features/platform-pages/settings/roles-page.tsx`：补上 `visibleRows` 对 `roleRows` 的依赖，修复角色详情已加载但左侧表格仍停留空态的问题。
4. `scripts/source-guards/audit-demo-empty-error-state-guard.typecheck.ts`：同步代理配置 guard，避免继续写死 `3001`。

## 真实运行证据

1. 隔离服务地址：
   - 平台端：`http://127.0.0.1:3313`
   - API：`http://127.0.0.1:4314`
2. 探活：
   - `curl -I http://127.0.0.1:3313/settings/roles`：HTTP 200
   - `curl -I http://127.0.0.1:3313/settings/logs`：HTTP 200
   - `curl http://127.0.0.1:4314/api/v1/health`：返回 `{"ok":true,"service":"nuanyi-api",...}`
3. 真实浏览器验收：
   - `/settings/roles` 加载后显示 4 条角色记录，点击“保存角色”出现 `角色权限已保存`
   - `/settings/logs` 读回同一次保存生成的日志：`platform-auditor-demo / 平台设置 / 保存角色权限 / 角色:platform_admin / 前：- / 后：已保存 / 成功 / 2026-07-10T07:53:26.180Z`
   - 刷新 `/settings/logs` 后同一条记录仍存在，证明数据来自 API 而非本地造数
   - 关闭 API 后重载 `/settings/logs`，页面出现 `请求失败（500）`、`操作日志加载失败，请稍后重试。`，且“重新拉取”按钮可再次触发失败提示

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过
- `pnpm --filter @nuanyi/admin-web build`：通过
- `git diff --check`：通过

## 风险 / 未完成

1. API 当前仍是 in-memory dev 模式，日志时间与数据均为本地验收态，不代表生产持久化已闭环。
2. 本轮未改 API 契约；平台端已证明可消费当前 `main` 的角色和操作日志返回。

## Git

本轮仅改 `apps/admin-web` 与平台端 handoff。

提交前 `git status --short --branch`：

```text
## chore/admin-operation-log-e2e-closeout...origin/main
 M apps/admin-web/next.config.ts
 M apps/admin-web/scripts/source-guards/audit-demo-empty-error-state-guard.typecheck.ts
 M apps/admin-web/src/features/platform-pages/settings/roles-page.tsx
 M apps/admin-web/src/features/platform-pages/shared/admin-api-client.ts
 M docs/tasks/admin-web/task-handoff.md
?? docs/tasks/admin-web/handoffs/2026-07-10-admin-e11-operation-log-e2e-closeout-02.md
```

STATUS: done
FILES: apps/admin-web/src/features/platform-pages/shared/admin-api-client.ts, apps/admin-web/next.config.ts, apps/admin-web/src/features/platform-pages/settings/roles-page.tsx, apps/admin-web/scripts/source-guards/audit-demo-empty-error-state-guard.typecheck.ts, docs/tasks/admin-web/handoffs/2026-07-10-admin-e11-operation-log-e2e-closeout-02.md
TEST: pnpm --filter @nuanyi/admin-web typecheck；pnpm --filter @nuanyi/admin-web build；git diff --check；3313/4314 隔离端口真实浏览器验收通过
NEXT: 等组长集成 `chore/admin-operation-log-e2e-closeout`
RISK: API 仍为 in-memory dev 模式，生产持久化能力不在本轮范围
