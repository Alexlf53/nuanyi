# enterprise jobs boundary closeout

更新时间：2026-07-09

## 主题

enterprise jobs 的 `create/update/publish` 最小输入与 4xx 边界一致性。

## 改动点

1. `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts`
   - `saveDraft` 现在把 `title/jobId/headcount/page/pageSize/status` 做最小输入校验
   - `submit/publish/offline/delete/get` 统一对空白 `jobId` 返回结构化 `400`
2. `apps/api/test/job-posting-http-contract.test.ts`
   - 补 enterprise jobs 的 `title/jobId/page/status` 负例合同
   - 锁驳回后再次编辑、重新提审、审核通过、小程序公开读链上的关键字段回读一致性，避免 `title/company/standardJob*` 在主流程中丢失
3. `apps/api/test/job-posting-flow.test.ts`
   - 补 enterprise jobs service 层边界断言
   - 锁再次编辑时 `standardJobCode/standardJobName` 不会在草稿更新时丢失

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

## 风险

1. 只收 enterprise jobs 的创建、提交、上架、下架、列表边界，不扩其他招聘子流程。
2. 改了 API runtime，当前非马上验收，本轮不强制额外重启 3001。
