# API-D06-APPLICATION-PRISMA-READBACK-01

## 任务

修复小程序投递已写入 Prisma，但 `GET /miniapp/applications` 和 `GET /miniapp/applications/:id` 仍从同步内存仓读取的问题。

## 改动

1. 为既有 resume-lead Prisma read repository 增加求职者维度的 application list/detail 查询，并复用既有 application mapper 与 include/order 口径。
2. 新增领域 candidate read 方法；未配置 Prisma 时保持原内存 read fallback。
3. 小程序 application list/detail 改为异步 read 路径；最新面试信息同步使用既有 candidate Prisma interview read，避免 Prisma application read 后回退内存补充数据。
4. 补充 Prisma read wiring 回归，并引入已存在的 miniapp runtime E2E 脚本作为本任务跨端验收资产；未修改小程序运行时代码、DTO 或前端接口。

## 验证

1. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx ../../apps/mp/scripts/verify-miniapp-application-runtime-e2e.ts` 通过。
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts` 通过。
4. `pnpm --filter @nuanyi/api typecheck` 通过。
5. `pnpm --filter @nuanyi/api build`、`git diff --check` 通过。

## 风险与边界

1. 未新增 Prisma schema、migration、DTO 或 shared-kernel 契约；查询完全复用现有 `applications` 表与 mapper。
2. Header session seam 和内存 fallback 仍是既有开发态边界，不在本任务扩展。
3. E2E 在随机端口启动并关闭临时 Nest 应用，已覆盖 health 与目标 HTTP 路由；未改共享常驻服务，因此无需重启共享 API 服务。

## Git

分支：`feat/api-d06-application-prisma-readback`
工作树：本提交后 clean

STATUS: needs-review
FILES: resume-lead Prisma read/domain、miniapp application service/controller、Prisma read contract、runtime E2E、API handoff
TEST: PostgreSQL runtime E2E、Prisma read contract、HTTP error-shape contract、typecheck、build、diff check 均通过
NEXT: 提交后交组长验收
RISK: 仅补小程序 application read；overview 等其他聚合读链不在本包范围
