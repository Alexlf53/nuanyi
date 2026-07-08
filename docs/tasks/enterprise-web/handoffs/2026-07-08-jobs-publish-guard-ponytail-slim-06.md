# 2026-07-08 企业端 jobs publish guard ponytail slim 06

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `refactor/enterprise-jobs-publish-guard-slim-06-20260708` 已完成 `ENTERPRISE-JOBS-PUBLISH-GUARD-PONYTAIL-SLIM-06`。

本轮实际减法：

1. `verify-company-job-publish-final.mjs` 删除 `src/app/jobs/new/page.tsx` 与 `src/app/jobs/[jobId]/edit/page.tsx` 的重复断言。
2. 路由壳边界继续由 `verify-job-publish-page-auth-address-ux.mjs` 负责。
3. 保留发布/编辑/提审动作安全中文、标准岗位只填 `title`、加载/空态/失败安全中文。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`：通过。
2. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`：通过。
3. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
4. `pnpm --filter @nuanyi/enterprise-web build`：通过。
5. `git diff --check`：通过。
