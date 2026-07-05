# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`test/mp-certification-debt-snapshot-20260705`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：残疾证认证、我的页入口、投递前置资料准备区验收 guard 已覆盖；本轮只复查 guard 误伤边界并压缩交接快照，不改运行时代码。
- 验证：本轮已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、`pnpm --filter @nuanyi/mp lint`、`typecheck`、`build`、`build:mp-weixin`、`git diff --check`。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 13:50:29 CST`。
- 剩余债务：真实材料上传、安全材料访问 provider、认证重新提交契约。
