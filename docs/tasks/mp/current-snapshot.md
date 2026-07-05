# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`feat/mp-disability-cert-real-flow-20260705`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：残疾人认证已接 upload preparation -> dev upload seam、`canResubmit/resubmitMessage` mapper/adapter 消费、安全材料查看受控 route 动作；CR 已修正 API materialId 映射到 `certificate-material` 展示位，并为材料查看请求携带 miniapp session header。
- 验收边界：`fileUrl` 只作为 submit 临时兼容输入留在 adapter/API seam，不进入 view model/页面文案；不展示 `signedUrl/bucket/objectKey/storageRef/internalPath`，不伪造上传/重提/认证成功；页面不持有 session header 常量。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 20:34:03 CST`。
- 剩余债务：真实文件选择/OSS 上传、完整认证表单提交、重提后的结果态与错误码联调；当前页面只准备材料摘要，不用占位字段发起 submit。
