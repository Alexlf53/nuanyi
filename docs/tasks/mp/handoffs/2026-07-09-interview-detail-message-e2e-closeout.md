# 小程序面试详情与消息端到端验收收口

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`消息进详情，动作后详情/记录/消息一致回流`
- 目标：围绕“收到面试邀约 -> 进入详情 -> 接受/拒绝 -> 投递记录/消息/详情一致回流”，补齐真实 API 主路径下最后影响验收的断点。

## 2. 验收链路

1. 消息页进入详情：
   - `apps/mp/src/adapters/message-adapter.ts`
   - API 成功时优先把共享 store 中刚更新的面试消息覆盖到列表里，避免动作成功后消息页又被旧接口结果短暂顶回去。
2. 详情页动作回流：
   - `apps/mp/src/pages/applications/detail.vue`
   - 接受/拒绝成功后直接保留当前 store 已更新的状态与提示，不再立刻二次刷新覆盖，确保用户先看到一致结果。
3. 记录页回流：
   - 继续复用共享 store，不新增第二套状态来源；记录页仍从 `getRecordData()` 读取最新面试状态。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 如果 API detail 缺少面试方式、地点、联系人等字段，前端继续只展示已有字段和“待企业同步”文案，不伪造数据。
3. 本轮不做改期、VIP、复杂通知。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
