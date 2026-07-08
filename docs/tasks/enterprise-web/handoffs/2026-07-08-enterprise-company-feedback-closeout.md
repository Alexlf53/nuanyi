# 2026-07-08 ENTERPRISE-COMPANY-FEEDBACK-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-company-closeout-20260708` 完成 `/company` 模块同主题收口。

本轮主题：提交/待审核/失败弱提示文案一致性

本轮实际改动：

1. 企业认证 `reviewing / approved` 的摘要提示统一改成 helper 输出，避免状态卡里散落重复 copy。
2. 提交成功副标题补一刀“确认后可返回查看当前认证状态”，让提交后的下一步更清楚。
3. 提交失败与审核进度刷新失败统一收成同一安全错误 helper，避免页面分叉出两套近似文案。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
2. `git diff --check`：通过。

服务状态：

1. 本轮改 `/company` runtime，但不是马上验收任务。
2. 按本轮要求未强制重启 enterprise-web 3002。

风险：

1. `/company` 当前仍只收企业端本侧状态与弱提示，不声明跨端闭环完成。
2. 若后续 API 补更细提交失败原因，仍应先经 adapter/helper 归一化后再给页面展示。
