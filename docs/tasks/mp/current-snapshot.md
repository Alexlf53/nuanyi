# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`test/mp-certification-final-smoke-copy-20260705`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：本轮只补小程序验收 source guard 与短快照；认证页、我的页认证入口、投递前置资料准备区继续走 adapter/navigation facade，不接真实上传、不改状态机、不伪成功。
- 验证：本轮已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、`pnpm --filter @nuanyi/mp lint`、`typecheck`、`build`、`build:mp-weixin`、`git diff --check`。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 13:43:48 CST`。
- 剩余风险/下一步：真实材料上传、安全材料访问 provider、认证重新提交仍待 API/shared-kernel 契约；小程序后续只应在 adapter/upload seam 接入。
