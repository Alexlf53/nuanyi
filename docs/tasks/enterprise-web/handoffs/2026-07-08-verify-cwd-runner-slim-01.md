# 2026-07-08 企业端 verify cwd runner slim 01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `fix/enterprise-verify-company-job-publish-cwd-20260708` 已完成 `ENTERPRISE-VERIFY-CWD-RUNNER-SLIM-01`。

本轮实际修正：

1. `verify-company-job-publish-final.mjs` 不再依赖 `process.cwd()` 作为企业端根目录。
2. 改为用 `import.meta.url + fileURLToPath + path.dirname` 锁定脚本目录，再向上一层定位 `apps/enterprise-web` 根目录。
3. 该脚本可同时在仓库根和企业端目录运行。
4. 本轮只修这一个脚本的 cwd 鲁棒性，不扩成 verify 框架重构。

验证与结果：

1. `node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）：通过。
2. `node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`（cwd=`repo root`）：通过。
3. `node ./scripts/verify-job-publish-page-auth-address-ux.mjs`（cwd=`apps/enterprise-web`）：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
5. `pnpm --filter @nuanyi/enterprise-web build`：通过。
6. `git diff --check`：通过。

服务状态：

1. 本轮改的是 verify 脚本和 docs，不改 runtime。
2. 无需为本包重启 enterprise-web 3002。
