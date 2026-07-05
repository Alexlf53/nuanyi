# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`test/mp-certification-api-readiness-guard-20260705`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：本轮只补小程序认证 API readiness source guard 和短交接；认证页、材料视图、投递前置资料准备区不得使用 `objectKey/storageRef/signedUrl/bucket` 等内部存储字段。
- 重新提交缺口：待 API/shared-kernel 明确是否允许重新提交、重新提交所需材料/字段、重提后状态与错误码；小程序不自造状态或成功口径。
- 验证：本轮已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、`pnpm --filter @nuanyi/mp lint`、`typecheck`、`build`、`build:mp-weixin`、`git diff --check`。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 14:04:36 CST`。
- 剩余债务：真实材料上传、安全材料访问 provider、认证重新提交契约。
