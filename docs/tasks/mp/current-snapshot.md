# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`test/mp-resubmit-provider-readiness-20260705`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：本轮只补认证重新提交契约 readiness guard、材料 provider 未接入防线和短交接；页面/组件不得展示 `fileUrl/signedUrl/bucket/objectKey/storageRef/internalPath`，材料只能经 adapter 安全摘要展示。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 14:30:39 CST`。
- 剩余债务：真实材料上传、安全材料访问 provider、认证重新提交契约；重提交必须等 API/shared-kernel 明确 `canResubmit`、材料要求、重提后状态和错误码。
