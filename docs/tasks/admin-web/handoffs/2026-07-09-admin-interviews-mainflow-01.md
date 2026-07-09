# 2026-07-09 admin-interviews-mainflow-01

## 主题
平台端面试管理主链路首轮可用化。

## 改动点
- 面试列表保留现有 adapter seam，但把 fixture 调整成真实可处理状态，至少能从列表进入详情并记录面试结果。
- 详情抽屉开放“结果记录”主动作，补充结果弹窗，支持记录通过/未通过和跟进备注。
- 提交结果后统一刷新列表、详情、统计摘要和时间线，确保能回列表继续处理下一条。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 当前仍是本地 adapter/mock 双态，真实面试 action result、列表筛选和时间字段仍待 API 接入。
- 本轮只打通“记录结果”主链路，取消/改期/到面/再次邀约继续等待真实接口。
