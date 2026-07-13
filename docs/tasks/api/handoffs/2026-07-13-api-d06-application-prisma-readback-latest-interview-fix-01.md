# API-D06-APPLICATION-PRISMA-READBACK-01 二次 CR 修复

## 任务

修复批量 candidate interview 映射在同一投递存在多轮面试时由后出现旧记录覆盖最新记录的问题。

## 改动

1. 保留 `listCandidateInterviewsRead` 的既有最新优先排序，遍历结果时仅写入每个 `applicationId` 的首次记录。
2. 维持列表一次 candidate interview read 的 N+1 修复与详情同一映射路径。
3. Prisma read contract 覆盖同一投递的最新 `passed` 面试与后续旧 `not_passed` 面试，断言列表仍投影最新面试。

## 验证

1. 新增双轮面试断言先按预期失败：Map 覆盖后返回 `interview-demo-older`。
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api typecheck`、`pnpm --filter @nuanyi/api build`、`git diff --check` 通过。
4. `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx ../../apps/mp/scripts/verify-miniapp-application-runtime-e2e.ts` 通过。

## 风险与边界

1. “首次即最新”依赖既有 candidate interview 查询 `updatedAt desc` 排序；该排序是原 `.find` 语义的来源，本轮不改变其契约。
2. 临时 Nest E2E 在随机端口启动并关闭，无共享 API 服务需要重启。

## Git

分支：`feat/api-d06-application-prisma-readback`
工作树：本提交后 clean

STATUS: needs-review
FILES: miniapp application service、Prisma read contract、API task/handoff
TEST: 双轮最新面试回归、typecheck、build、PostgreSQL runtime E2E、diff check 均通过
NEXT: 交组长二次复审
RISK: 最新语义依赖 repository 的降序排序；若未来变更排序，需要同步更新本映射规则与回归
