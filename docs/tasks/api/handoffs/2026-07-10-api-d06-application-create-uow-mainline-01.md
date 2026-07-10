# D06 投递创建 UOW 主链路

- 日期：2026-07-10
- 分支：`feat/api-d06-application-create-uow-mainline-01`
- 范围：`apps/api`

## 改动

1. `POST /api/v1/miniapp/applications` 的成功链路统一由 application domain create 接收 `afterPersist` 业务回调。
2. 成功写入顺序：
   - application（包含固定 resume snapshot JSON）
   - application status history
   - application lead
   - miniapp station message
3. Prisma 路径把消息回调放进现有 `createApplicationWithLead()` 的 `$transaction` callback；消息写失败时 transaction 不提交，接口不返回假成功。
4. in-memory/dev 路径先执行消息回调，成功后再保存 application/lead；消息写失败时不留下半截 application/lead。
5. D05 precheck 与结构化错误口径未调整。

## 合同覆盖

1. 成功后可读回 application、resume snapshot、submitted status history、application lead 和 delivery progress station message。
2. station message 写失败时 create reject，candidate applications 与 admin application leads 都没有新增。
3. Prisma fake transaction 锁住消息回调抛错时不记录 commit。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

## 风险

1. station message 当前仍是 in-memory repository，没有独立 Prisma 表；本轮保证同一业务调用/transaction callback 的失败传播，不声明生产持久化完成。
2. Prisma 主数据回滚由现有 `$transaction` 保证；真实数据库 smoke 仍待具备数据库环境时执行。
