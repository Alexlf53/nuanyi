# API-C01-JOB-PRISMA-UOW-01

日期：2026-07-10  
分支：`feat/api-job-prisma-uow`

## 任务

把企业职位创建、审核、发布和小程序公开读链切到 Prisma runtime UOW。保持既有 DTO/status/路由不变，不新增 migration，不合并 D06/A06。

## 改动

1. `JobPostingPrismaRepository` 新增：
   - `createAuditTaskWithHistory`
   - `updateWithHistory`
   - `delete`
   - 审核任务状态更新与审核历史写入同事务。
2. `JobPostingDomainService` 新增 Prisma runtime 异步方法，保留原同步方法供无 DB 测试和 devFile 路径使用。
3. 企业、平台、小程序职位 application service/controller 在 Prisma runtime 下 await 异步路径；无 Prisma 时继续同步返回，兼容既有 contract。
4. `jobPosting.persistence` diagnostic 在 DB+Prisma 可用时改为 `runtimeProvider=prisma`，仍保持 `productionReady=false`。
5. 新增 `apps/api/test/job-prisma-uow-runtime-contract.test.ts`：正常 API 创建/提审/审核/发布职位，重启 API 后从小程序公开详情/列表和平台审核日志读回。

## 验证

已运行：

```bash
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/job-prisma-uow-runtime-contract.test.ts
pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts
pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api build
git diff --check
```

结果：全部通过。

## 风险与后续

1. 非阻断：职位 Prisma runtime 已能重启读回，但 `productionReady=false` 保留，真实生产仍需完整 auth/RBAC/data scope/audit hardening。
2. 非阻断：`foundation-diagnostics-contract.test.ts` 全量当前仍受 A06 audit-log writer `operatedAt` 期望漂移影响，本轮未修，留给 `API-A06-AUDIT-LOG-PRISMA-WRITER-01`。

## Git 状态

已提交本分支，commit message：`feat: enable job prisma runtime uow`。
