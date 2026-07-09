# 2026-07-09 ENTERPRISE-APPLICATIONS-INTERVIEWS-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“收到简历 - 面试主链路验收收口”最小修正。

本轮主题：收紧 `/applications -> /interviews` 主链路里的邀约后刷新回流

本轮改动：

1. `applications-management-board.tsx` 的“发起面试邀约”成功分支现在和其他主动作统一处理：
   - 先刷新简历列表
   - 若当前正打开该简历详情，再刷新详情
   - 刷新失败时只提示安全中文“已发起面试邀约，但列表刷新失败，请稍后重试”
2. 保持现有 applications/interviews adapter 与 action helper，不改 API、不扩改期/取消/VIP，不改人才搜索。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

验证结果：

1. `build` 通过。
2. `git diff --check` 通过。
3. `typecheck` 仍失败于既有 `.next/types/validator.ts` 缺少 `./routes.js`，不是本轮新引入。

服务状态：

1. 本轮未重启 3002；当前只改一处主流程反馈逻辑，未做浏览器态验收。

风险 / 未完成：

1. `/applications` 与 `/interviews` 主链路仍依赖现有 API/mock seam 的真实回流能力；本轮只修正企业端邀约后刷新失败提示，不扩其他动作。
