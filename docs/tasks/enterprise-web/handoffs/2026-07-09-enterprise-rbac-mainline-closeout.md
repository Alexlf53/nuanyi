# 2026-07-09 ENTERPRISE-RBAC-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端 RBAC 主流程收口”首轮修正。

本轮主题：把账号/角色页里的写动作从伪可用收成明确准备态

本轮改动：

1. `/settings/accounts` 的编辑、重置密码、停用按钮现在统一展示明确边界：`待 API 接入`。
2. `/settings/roles` 的编辑、分配权限、停用按钮现在统一展示明确边界：`待 API 接入`。
3. 列表、角色/权限查看、页面结构和 shared/session permission facade 继续复用，不新造权限系统。
4. 新增 `settings-management-board.typecheck.ts`，锁住 enterprise settings 写动作必须通过现有 permission facade 输出明确的 API 准备态文案。

验证：

1. `pnpm --filter @nuanyi/enterprise-web build`
2. `pnpm --filter @nuanyi/enterprise-web typecheck`
3. `git diff --check`

API 仍缺什么：

1. 账号启停、重置密码、角色分配/保存目前仍缺企业端写接口或已接 runtime；当前只能明确展示准备态，不能伪造成可保存成功。
