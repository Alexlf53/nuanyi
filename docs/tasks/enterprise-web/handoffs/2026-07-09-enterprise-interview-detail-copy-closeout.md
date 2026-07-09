# 2026-07-09 ENTERPRISE-INTERVIEW-DETAIL-COPY-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“面试详情字段与异常分组验收收口”。

本轮主题：收紧面试详情缺字段时的安全文案，并锁住 5 组状态口径不漂移

本轮改动：

1. `interview-policy.ts` 收紧详情 fallback：
   - 面试轮次：`待 API 返回`
   - 地点/链接：`待 API 返回`
   - 联系人：`未填写`
   - 联系电话：`待 API 返回`
   - 企业名：`待 API 返回`
   - 面试官：`未填写`
2. `interviews-management-board.typecheck.ts` 补最小证明，锁住：
   - 详情 fallback 文案不漂移
   - 异常分组继续只含已拒绝 / 已取消 / 已超时
   - 待确认 / 待面试 / 通过 / 未通过 / 异常 5 组展示口径不变

验证：

1. `pnpm --filter @nuanyi/enterprise-web build`
2. `pnpm --filter @nuanyi/enterprise-web typecheck`
3. `git diff --check`

API 仍缺什么：

1. 详情若要展示真实联系人、联系电话、地点/链接，仍依赖 interviews detail DTO 稳定回读这些字段；本轮只把缺口文案收成安全中文，不伪造值。
