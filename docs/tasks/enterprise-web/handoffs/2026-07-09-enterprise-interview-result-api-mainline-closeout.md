# 2026-07-09 ENTERPRISE-INTERVIEW-RESULT-API-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端面试结果动作切真实 API”。

本轮主题：把记录通过/未通过明确收口到真实 API 主入口

本轮实际改动：

1. 企业端结果记录主路径继续明确使用 `mark-passed` / `mark-not-passed`。
2. `complete` 只保留兼容入口口径，不再作为企业端新主路径提示。
3. 成功后继续走现有刷新列表/详情语义，失败仍只提示安全中文，不伪成功。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

仍依赖 API 的点：

1. 真实 API 侧仍需稳定保证 `mark-passed` / `mark-not-passed` 写入后，列表与详情回读一致。
