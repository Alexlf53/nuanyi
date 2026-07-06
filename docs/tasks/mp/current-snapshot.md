# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-rbac-session-material-audit-pack-20260706`；范围只含 `apps/mp` source guard/provider seam、`docs/tasks/mp/*`。
- 当前任务：`MP-RBAC-SESSION-MATERIAL-AUDIT-PACK-01`；补 candidate session UX/source guard、material audit/access readiness、miniapp RBAC isolation + smoke matrix。
- Session/material 边界：登录仍是 dev/header session seam；401/403/会话类失败只经 request seam 映射为安全中文；材料上传/查看仍只消费安全摘要和受控 request，不接真实 OSS 密钥。
- 禁止项：页面/组件/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath`，不消费平台/企业 RBAC、dataScope、availableActions、disabledReason、audit-log diagnostics。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 15:56:48 CST`。剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
