# API-CR-03 Route Guard Coverage

## 本轮改动

- 新增真实 PostgreSQL/HTTP contract，覆盖平台、企业、小程序受保护读写路由的允许、拒绝和无 token 行为。
- 复用现有全局 `RoutePermissionGuard`、异步 session/RBAC 解析、route metadata 与结构化 401/403；未修改权限码、角色映射、DTO、数据范围或业务状态机。
- diagnostics contract 已确认三端 route metadata 均为 `runtime_enforced`，不存在企业/小程序覆盖为 0。

## 验证

- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp ./node_modules/.bin/tsx apps/api/test/rbac-route-guard-coverage-http-contract.test.ts`
- `./node_modules/.bin/tsx apps/api/test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

## 范围与风险

- 只收口 CR-03 guard 覆盖证据，未进入 CR-04/05。
- 三端业务服务仍按既有 DTO/请求上下文运行；本轮未改变业务响应语义。

## Git 状态

- 分支：`feat/api-cr-03-route-guard-coverage-20260713`
- 基线：`18cd6399`
- 提交前工作树应为 clean。
