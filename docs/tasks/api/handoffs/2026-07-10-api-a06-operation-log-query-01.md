# API-A06-OPERATION-LOG-QUERY-01

## 任务

提供平台端操作日志查询接口，支撑 `/settings/logs` 通过 API 展示关键操作留痕。

## 改动范围

1. 新增 `GET /api/v1/admin/settings/operation-logs`。
2. 返回列表字段：
   - `logId`
   - `operatorName`
   - `module`
   - `action`
   - `targetObject`
   - `beforeStatus`
   - `afterStatus`
   - `result`
   - `operatedAt`
3. 查询读取现有 `InProcessAuditLogWriter` envelope，不接 Prisma，不做 durable production sink。
4. 扩展 audit-log safe envelope 的展示字段和 `listEnvelopes()` 读取 seam。
5. 平台角色保存写入可展示字段：操作人、平台设置、保存角色权限、角色目标、已保存、成功。
6. 修复 `AdminRbacController` 显式注入 `AdminRbacApplicationService`，保证 HTTP role save smoke 能触发日志写入。
7. 新增 `operation-log-query-contract.test.ts`，覆盖角色保存后能从操作日志查询接口读回。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/*operation*log*.test.ts`（在 `apps/api` 目录执行）通过。
2. `pnpm --filter @nuanyi/api exec tsx test/operation-log-query-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api exec tsx test/rbac-mainline-contract.test.ts` 通过。
4. `pnpm --filter @nuanyi/api typecheck` 通过。
5. `pnpm --filter @nuanyi/api build` 通过。
6. `git diff --check` 通过。

## 风险和后续

1. `docs/tasks/api/current-task.json` 本轮开始时仍显示上一包 `API-C03-C04-C05-PROFILE-ROUTE-SMOKE-01`；本轮按用户最新派工 `API-A06-OPERATION-LOG-QUERY-01` 执行。
2. 当前查询只读 in-process envelope，进程重启后日志消失；production durable sink/Prisma 仍后置。
3. 本轮改 API controller/service/module/foundation audit-log contract，运行态验收前需要重启 API 服务并测目标接口。

## Git

待提交：`feat: add admin operation log query`
