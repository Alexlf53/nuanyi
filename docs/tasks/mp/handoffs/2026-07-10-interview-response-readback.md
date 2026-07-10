# MP-D09-INTERVIEW-RESPONSE-READBACK-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 面试 API DTO 映射时将 `statusHistory` 按 `createdAt` 最新在前排序，投递详情和面试记录读回同一份最新面试状态。
2. 投递记录由面试邀请创建时，时间线使用最新状态历史时间；无历史时使用面试更新时间，避免用面试安排时间误表示状态更新时间。
3. 保持现有接受/拒绝动作口径：
   - 待确认才显示接受/拒绝。
   - 接受后读回 `pending_interview` 并展示为“待面试”。
   - 拒绝后读回 `rejected` 并进入“异常/已拒绝”只读展示。
4. 消息点击继续复用 `/api/v1/miniapp/messages` 的 `relatedType/relatedId` 跳转；`application` 与 `interview` 均进入投递详情，面试消息聚焦面试区。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 小程序不生成面试消息；企业邀约、状态变更和站内消息仍依赖 API 写入。
2. 如果 API 未返回面试状态历史，页面只能展示当前面试状态和更新时间。
3. 本轮只改小程序，不改 API、shared-kernel、企业端或平台端。

## 重启 / 探活

1. 本轮包含小程序 adapter runtime 改动，已执行小程序 typecheck/build。
2. 未启动 dev server；继续沿现有小程序预览链路验收。
