# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`test/mp-upload-seam-snapshot-risk-20260705`；范围只含 `apps/mp/scripts`、`docs/tasks/mp/*`。
- 当前事实：handoff 顶部与本快照同步；真实材料上传只能从 `disability-certification-upload-adapter` seam 接入，页面不得 `uni.uploadFile` 或拼上传 API。
- 验证：本轮已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、`pnpm --filter @nuanyi/mp lint`、`typecheck`、`build`、`build:mp-weixin`、`git diff --check`。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 13:32:19 CST`。
- 剩余风险/下一步：真实材料上传、安全材料访问 provider、认证重新提交仍待 API/shared-kernel 契约；小程序后续只应在 adapter/upload seam 接入。
