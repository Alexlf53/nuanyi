# API-C03-C04-C05-PROFILE-ROUTE-SMOKE-01

## 任务

规范化并验证 C03/C04/C05 资料维护 API 路由，确保小程序和企业端能用稳定路径完成保存后读回。

## 改动范围

1. 新增 `MiniappProfileController`，用清晰 controller/path 组合承载：
   - `GET /api/v1/miniapp/profile/job-expectation`
   - `PUT /api/v1/miniapp/profile/job-expectation`
   - `GET /api/v1/miniapp/profile/address`
   - `PUT /api/v1/miniapp/profile/address`
2. 移除 `MiniappResumeController` 中 profile 路由的 `../profile/*` escape 写法；旧的 `job-expectations` 和 `address` 非 profile 路由本轮不动。
3. 确认企业资料稳定路径继续为：
   - `GET /api/v1/enterprise/company/profile`
   - `PUT /api/v1/enterprise/company/profile`
4. `EnterpriseBffModule` 补 `AuditLogModule` import，修复 company profile HTTP smoke 启动时 `AUDIT_LOG_WRITER` 注入缺失。
5. 新增 `profile-maintenance-route-smoke.test.ts`，覆盖三组稳定路径保存后读回，并断言 profile 路由不再挂在 resume controller 的 `../profile` 元数据上。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/*profile*maintenance*.test.ts`（在 `apps/api` 目录执行，由 shell 展开到现有 maintenance contract）通过。
2. `pnpm --filter @nuanyi/api exec tsx test/profile-maintenance-route-smoke.test.ts` 通过。
3. `pnpm --filter @nuanyi/api typecheck` 通过。
4. `pnpm --filter @nuanyi/api build` 通过。
5. `git diff --check` 通过。

## 风险和后续

1. `docs/tasks/api/current-task.json` 本轮开始时仍显示上一包 `API-C03-C04-C05-PROFILE-COMPANY-MAINTENANCE-01`；本轮按用户最新派工 `API-C03-C04-C05-PROFILE-ROUTE-SMOKE-01` 执行。
2. 本轮改 API route/controller/module，运行态验收前需要重启 API 服务并测目标接口。
3. 旧 `miniapp/resume` controller 内仍有非本轮的 `../job-expectations`、`../address` legacy 路由；本轮只收 profile 稳定路径。

## Git

待提交：`test: add profile route smoke`
