# 2026-07-09 ENTERPRISE-INTERVIEWS-STATUS-DISPLAY-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端面试状态展示收口”。

本轮主题：把企业端面试页收口到 5 个展示状态

本轮实际改动：

1. `/interviews` 的展示状态和筛选收口为 `待确认 / 待面试 / 通过 / 未通过 / 异常` 五类，不再把 `已接受`、`已完成`、`已拒绝 / 已取消 / 已超时` 分散展示。
2. 展示层映射改为：`accepted / pending_interview / completed -> 待面试`，`rejected / cancelled / expired -> 异常`；只影响前端 view model，不改后端状态值。
3. 面试动作继续保留发起邀约后的查看与结果记录主流程；待确认继续只展示等待确认，不再在企业端扩取消/改期流程。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

服务状态：

1. 本轮改了 `/interviews` 运行时代码。
2. 当前企业端 dev 服务仍可继续用 `http://127.0.0.1:3002` 做页面验收。
