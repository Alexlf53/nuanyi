# 小程序面试确认与 5-tab 展示收口

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`面试状态统一成 5 档并接通接受/拒绝回流`
- 目标：小程序求职者可接受/拒绝面试邀约；接受后统一展示为“待面试”，拒绝/取消/超时统一展示为“异常”，通过/未通过直接展示最终结果。

## 2. 改动点

1. 统一面试状态映射：
   - `apps/mp/src/adapters/miniapp-interview-status.ts`
   - 将 `accepted -> 待面试`、`rejected/cancelled/expired -> 异常`、`completed -> 待面试`、`passed -> 通过`、`not_passed -> 未通过`。
2. 接受/拒绝动作回流口径：
   - `apps/mp/src/adapters/interview-adapter.ts`
   - `apps/mp/src/pages/applications/detail.vue`
   - 接受后提示“已确认参加面试”，并在详情页说明会回流成“待面试”；拒绝后说明会回流到“异常”。
3. 面试详情弱提示对齐：
   - `apps/mp/src/components/applications/ApplicationInterviewSection.vue`
   - 终态提示按“异常”与“最终结果”分开表述，不再沿用旧的“已接受 / 已完成”口径。
4. fixture 与本地展示同步：
   - `apps/mp/src/adapters/fixtures/records.fixture.ts`
   - 本地记录示例改成新状态文案，避免 fallback 还显示旧口径。

## 3. 边界

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 本轮只做接受/拒绝，不做改期申请。
3. 记录页 tab 结构仍沿用现有“全部 / 我看过 / 投递 / 面试”；本轮收口的是面试链路里的状态展示口径。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
