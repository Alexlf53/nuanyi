# API-D06-APPLICATION-LEAD-RUNTIME-SEED-01

日期：2026-07-10  
分支：`feat/api-application-lead-runtime-seed`

## 任务

用正常 API 流程生成可复现的投递/平台线索数据，并在真实 PostgreSQL 模式下补 runtime smoke。约束：不新增 seed、不裸写 DB、不新增平行 DTO，不合并后续 C01 职位 Prisma UOW。

## 改动

1. 新增 `apps/api/test/application-lead-runtime-smoke.test.ts`。
2. 修正 `user-new-query` demo fixture：保持“已实名且残疾认证通过，但简历不完整”的语义，避免既有 HTTP contract 把缺姓名手机号误判成实名认证阻断。
3. smoke 流程：
   - `PUT /api/v1/miniapp/resume/current` 为唯一 user 准备完整简历。
   - `POST /api/v1/miniapp/applications` 投递 `job-demo-1`。
   - `GET /api/v1/admin/application-leads` 和详情接口从 Prisma 读回同一条 `leadId/applicationId`。
4. 更新 `docs/tasks/api/current-task.json` 和 API handoff 索引。

## 契约口径

1. 复用既有 header session seam：
   - `x-miniapp-session-user-id`
   - `x-admin-session-account-id`
2. 复用既有 miniapp application DTO 和 admin application lead DTO。
3. 不新增 seed；运行 smoke 会通过 API 新增一条唯一 user 的投递/线索 runtime 数据。
4. 当前 smoke 依赖真实 PostgreSQL 中已有 `jobs.id = job-demo-1`。完整“企业职位 API 写入 Prisma Job 后再投递”的闭环留给 `API-C01-JOB-PRISMA-UOW-01`。

## 验证

已运行：

```bash
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/application-lead-runtime-smoke.test.ts
pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts
pnpm --filter @nuanyi/api exec tsx test/resume-lead-admin-leads-contract.test.ts
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api build
git diff --check
```

结果：全部通过。D06 smoke 输出 `application lead runtime smoke passed`。

## 风险与后续

1. 非阻断：D06 smoke 证明投递/线索 API 在真实 PostgreSQL 下可写可读，但职位主线仍未由正常企业职位 API 写入 Prisma Job。
2. 后续：按队列推进 `API-C01-JOB-PRISMA-UOW-01`，解除 `job-demo-1` 依赖。

## Git 状态

已提交本分支，commit message：`test: add application lead runtime smoke`。
