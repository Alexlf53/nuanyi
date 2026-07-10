# ADMIN-E06-OVERRIDE-STATUS-ACTION-RENDERER-FIX-01

## 任务状态

已修复 CR 阻塞问题：`pending_assignment` 线索显示“代录状态”时不再误带出“标记完单”。

## 改动范围

- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`：`overrideStatus` 独立渲染“代录状态”；`complete` 独立渲染“标记完单”；`assign/reassign/followup` 不再额外硬塞代录按钮，统一由 `leadPoolActionMatrix` 控制。
- `apps/admin-web/src/features/platform-pages/leads/*typecheck.ts`：同步 `pending_assignment: ['assign', 'overrideStatus', 'view']` 断言，并锁住 renderer 必须有独立 `overrideStatus` 分支。

## 未触碰范围

- 未改 API、shared-kernel、企业端、小程序端。
- 未扩功能、未新增菜单、未改权限配置。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl -I --connect-timeout 5 http://127.0.0.1:3003/leads`：HTTP 200。

## 风险

- 未做真实 API 写入 smoke；本修复只影响前端 action 渲染分支和源码断言。

## Git 状态

- 分支：`feat/admin-e06-platform-override-status-ui`
- 本轮为 CR 修复提交，建立在 `0191ab91` 之后。
