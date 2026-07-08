# 2026-07-08 企业端 jobs publish feedback ux closeout

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-ux-closeout-20260708` 已完成 `/jobs` 发布后反馈文案一致性收口。

本轮主题：发布后反馈文案一致性

本轮实际改动：

1. 收紧认证 gate 提示：`enterpriseJobCertificationRequiredMessage` 改为“请先完成企业认证，认证通过后可继续发布和管理职位。”
2. 收紧成功反馈文案：
   - `提审` -> `已提交平台审核，请等待审核结果。`
   - `上架` -> `职位已上架，可继续在企业端查看和管理。`
   - `下架` -> `职位已下架，可继续修改后再上架。`
   - `删除` -> `职位已删除。`
3. 收紧“动作已执行但列表刷新失败”提示，提审/上架/下架/删除分别返回和动作结果一致的安全中文。

关键文件：

1. `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-auth.ts`
2. `apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.tsx`
3. `apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`
4. `apps/enterprise-web/scripts/verify-disability-rbac-readiness-cr.mjs`
5. `docs/tasks/enterprise-web/current-snapshot.md`

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
2. `pnpm --filter @nuanyi/enterprise-web build`：通过。
3. `git diff --check`：通过。

服务状态：

1. 本轮只改 `/jobs` 反馈文案，不涉及马上验收页面确认。
2. 按本轮任务要求无需强制重启 enterprise-web 3002。

剩余风险：

1. `/jobs` 写动作仍依赖真实 API 和列表刷新结果；本轮只统一企业端反馈文案，不改变动作执行边界。
2. 若后续 API 返回更细粒度业务失败原因，仍应优先经 jobs adapter/action helper 安全归一化。
