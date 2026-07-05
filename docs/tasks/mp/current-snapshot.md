# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`docs/mp-certification-readiness-checklist-20260705`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：残疾人认证 current 读取/四态展示/我的页入口/投递前置入口/安全材料摘要已接小程序 adapter；材料上传、下载/预览、重新提交仍只做 readiness/guard。
- 验收边界：页面/组件不得展示 `fileUrl/signedUrl/bucket/objectKey/storageRef/internalPath`，不得伪造上传/重新提交/认证成功；用户文案不得出现工程词。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 14:53:26 CST`。
- 剩余债务：真实材料上传、安全材料访问 provider、认证重新提交契约；重提交必须等 API/shared-kernel 明确 `canResubmit`、材料要求、重提后状态和错误码。
