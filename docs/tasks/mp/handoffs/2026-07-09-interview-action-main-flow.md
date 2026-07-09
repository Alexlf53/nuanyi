# 小程序面试确认真实动作主链路

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`接受/拒绝面试后，详情、记录、消息一起回流`
- 目标：把“收到邀约 -> 接受或拒绝 -> 状态回流 -> 投递详情/记录页/消息一致”这条主链路补顺，继续只做接受/拒绝。

## 2. 改动点

1. 面试动作成功后直接 upsert 到共享记录 store：
   - `apps/mp/src/adapters/miniapp-application-record-store.ts`
   - 新增 `upsertInterviewRecord`，动作成功后不等下一次列表全量拉取，先把当前 application 记录更新到共享 store。
2. interview action adapter 改吃最新记录：
   - `apps/mp/src/adapters/interview-adapter.ts`
   - 接受/拒绝成功后返回更新后的 record，确保详情页立即看到新状态，不伪造失败成功。
3. 消息页改吃同一份面试状态源：
   - `apps/mp/src/adapters/message-adapter.ts`
   - `getMessages()` 直接从共享记录 store 生成面试通知消息，动作成功后回到消息页即可看到同一状态口径。

## 3. 边界

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 本轮只做接受/拒绝，不做改期申请。
3. 若 API 未返回完整面试详情或后续轮次数据，当前仍依赖 `fetchMiniappInterviewDetail` / `fetchMiniappInterviews` 的现有字段能力。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
