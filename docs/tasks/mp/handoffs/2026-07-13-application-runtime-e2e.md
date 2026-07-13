# MP-D06-APPLICATION-RUNTIME-E2E-01

日期：2026-07-13
负责人：小邓
分支：`feat/mp-application-runtime-e2e-20260713`

## STATUS

done：复用既有 runtime E2E，在本地 PostgreSQL 和临时 Nest 应用中以真实 HTTP 流程完成投递闭环验收；未修改运行时代码。

## FILES

- `apps/mp/scripts/verify-miniapp-application-runtime-e2e.ts`
- `docs/tasks/mp/current-task.json`
- `docs/tasks/mp/task-handoff.md`

脚本为每个场景创建唯一用户，经 `PUT /miniapp/resume/current` 准备资料，再以正常 API 执行前置校验、投递创建、列表和详情读回、消息读回、企业取消、企业邀约及小程序接受/拒绝面试。未手写数据库，未 mock 成功响应。

## TEST

```bash
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx ../../apps/mp/scripts/verify-miniapp-application-runtime-e2e.ts
```

结果：通过，输出 `miniapp application runtime e2e passed`。

## NEXT

none。

## RISK

运行依赖本地 PostgreSQL 已存在 `job-demo-1`；脚本自身不创建职位，也不直接写数据库。

## GIT

已完成本轮聚焦提交：`test: record miniapp application runtime e2e`。
