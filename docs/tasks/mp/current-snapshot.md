# 小程序当前快照

更新日期：2026-07-07

- 当前分支：`refactor/mp-job-expectation-shell-slim-20260707`；本轮范围只含 `apps/mp/package.json`、相关 `verify-miniapp-*` 与 `docs/tasks/mp/*`。
- 当前任务：`MP-BUILD-SHARED-KERNEL-PREFLIGHT-01`；修复小程序 `build` / `build:mp-weixin` 对未跟踪 `packages/shared-kernel/dist` 残留的隐式依赖。
- 根因：`@nuanyi/shared-kernel` 的 workspace runtime 入口指向 `packages/shared-kernel/dist/index.js`，但该 `dist` 是 `.gitignore` 忽略的本地构建产物；主仓能通过 `pnpm --filter @nuanyi/mp build` 只是因为本地残留了未跟踪 `dist`，干净 worktree 中执行 `uni build -p h5` / `uni build -p mp-weixin` 会报 `[commonjs--resolver] Failed to resolve entry for package "@nuanyi/shared-kernel"`。
- 本轮修复：在 `apps/mp/package.json` 新增 `build:preflight`，于 `build` / `build:mp-weixin` 前显式执行 `pnpm --filter @nuanyi/shared-kernel build`；不提交 `packages/shared-kernel/dist`，只让其作为本地构建前置产物。
- 行为边界：不改小程序运行时页面、adapter、业务逻辑；不改 shared-kernel 契约/状态/DTO/权限码；不改 API/平台/企业；只修复构建前置和相关文档。
- 验证结果：已在清空 `packages/shared-kernel/dist/index.js`、`index.d.ts`、`index.d.ts.map` 后复跑定向 `verify-miniapp-request-boundary.ts`、`verify-miniapp-accessibility-empty-state-source.ts`、全量 `verify-miniapp-*`、`pnpm --filter @nuanyi/mp typecheck`、`pnpm --filter @nuanyi/mp lint`、`pnpm --filter @nuanyi/mp build`、`pnpm --filter @nuanyi/mp build:mp-weixin`、`git diff --check`，全部通过；`build` / `build:mp-weixin` 会先显式执行 `pnpm --filter @nuanyi/shared-kernel build`，随后完成小程序构建。`apps/mp/dist/build/mp-weixin` 最新生成时间为 `2026-07-07 11:04:37 CST`；Sass legacy JS API warning 仍是既有非阻断。
