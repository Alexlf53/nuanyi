# API-PERF-MINIAPP-APPLICATION-PAGINATION-01

## 任务

将小程序投递列表的 Prisma read 改为数据库分页与计数，保持既有 DTO、controller、权限和数据范围口径。

## 改动

1. Prisma application read repository 新增求职者投递分页查询：同一 `userId` where 用于 `findMany` 和 `count`，并在 `findMany` 下推既有 `orderBy`、`skip`、`take`。
2. 小程序投递应用服务改为消费领域分页结果，只保留当前页 DTO 映射与既有最新面试回填；移除应用层全量排序与 `slice`。
3. 内存 fallback 保持原分页与更新时间降序语义。
4. Prisma contract 覆盖总数、第二页、空页、用户范围 where，以及小程序应用服务分页读链调用。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts` 通过。
2. `pnpm --filter @nuanyi/api typecheck` 通过。
3. `pnpm --filter @nuanyi/api build` 通过。
4. `git diff --check` 通过。

## 服务

改动 API runtime，但本轮验证为 TypeScript contract/build；未启动或重启共享 API 服务。后续集成验收应重启 API，并检查 `/api/v1/health` 与 `GET /api/v1/miniapp/applications?page=2&pageSize=1`。

## 风险与边界

1. 当前页投递仍会按既有逻辑读取当前用户全量面试以回填最新面试，此任务只收敛投递列表查询。
2. 未修改 shared-kernel、controller、DTO、权限、data scope、企业投递或面试列表。

## Git

分支：`feat/api-miniapp-application-pagination-20260713`
提交：`07b36f95 feat: paginate miniapp application prisma reads`
工作树：提交后 clean

STATUS: needs-review
FILES: miniapp application service、application domain/read repository、Prisma read contract、API handoff
TEST: Prisma contract、typecheck、build、diff check 均通过
NEXT: 组长集成后重启 API 并做 health 与分页接口 smoke
RISK: 最新面试回填仍读取当前用户全量面试，不在本分页切片范围
