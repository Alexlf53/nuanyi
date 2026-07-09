# 小程序投递记录展示面试结果回流

更新日期：2026-07-09
分支：`feat/mp-application-interview-result-rollup-20260709`

## 1. 主题

- 主题：`投递记录和详情直接带出面试结果摘要`
- 目标：残障用户在面试通过、未通过或进入异常后，不必只进面试详情才能看到最终结果。

## 2. 改动点

1. 投递记录列表补面试结果摘要：
   - `apps/mp/src/components/records/RecordCard.vue`
   - 投递模式下若已有面试记录，直接展示“面试待确认 / 待面试 / 通过 / 未通过 / 异常”和面试时间。
2. 投递详情头部补面试结果摘要：
   - `apps/mp/src/components/applications/ApplicationSummaryCard.vue`
   - 在当前进度下方直接显示面试结果和面试时间，让用户进详情第一屏就知道结果。
3. 继续复用现有真实状态：
   - `apps/mp/src/adapters/miniapp-interview-mapper.ts`
   - 仍只吃现有 interview status/time 等字段；缺字段时继续显示“待企业同步”，不本地猜结果。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端。
2. 面试动作入口仍只在待确认详情里展示；通过、未通过、已取消、已拒绝、已超时均为只读结果态。
3. 未扩消息通知、日历、改期、短信、视频会议、VIP、人才搜索。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
