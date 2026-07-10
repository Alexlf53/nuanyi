# API-A06-AUDIT-LOG-PRISMA-WRITER-01

日期：2026-07-10
分支：`feat/api-audit-log-prisma-writer`

## 任务

为 foundation audit-log writer 增加 Prisma 持久化 sink，并让平台操作日志查询可在 API 重启后读回。保持 DTO、权限码和业务调用点不变。

## 改动

1. 新增 Prisma model/table `AuditLog` / `audit_logs` 和 migration `20260710183000_audit_logs`。
2. 新增 `PrismaAuditLogWriter`：
   - 写入 `createAuditLogWriteEventEnvelope` 生成的安全 envelope。
   - 只保存 category、actor/action/outcome、展示字段和 `operatedAt`，不保存业务 payload、session raw、用户隐私。
   - `DATABASE_URL` 可用且 `NUNYI_API_AUDIT_LOG_WRITER` 未强制 `memory` 时启用。
3. `AdminOperationLogApplicationService` 改为 await writer 读回，兼容 in-process writer 和 Prisma writer。
4. `foundation-diagnostics-contract` 归一化动态 `operatedAt` 后断言 envelope schema。
5. 新增 `audit-log-prisma-writer-contract.test.ts`：保存角色权限后重启 API，再从平台操作日志 API 读回同一 operator 的日志。

## 验证

已运行：

```bash
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm prisma migrate deploy --schema prisma/schema.prisma
pnpm prisma generate --schema prisma/schema.prisma
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/audit-log-prisma-writer-contract.test.ts
pnpm --filter @nuanyi/api exec tsx test/operation-log-query-contract.test.ts
pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts
pnpm --filter @nuanyi/api exec tsx test/rbac-mainline-contract.test.ts
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api build
git diff --check
```

结果：全部通过。

## 风险与后续

1. `productionReady` 仍保持 false；Prisma sink 只是 durable writer 起点，不等于完整生产审计合规。
2. 后续可扩展按 actor/module/category 查询分页；本轮保持现有操作日志 DTO 和列表口径。

## Git 状态

已提交本分支，commit message：`feat: persist audit log writer events`。
