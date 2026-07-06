# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-material-session-audit-viewmodel-seams-20260706`；范围只含 `apps/mp` source guard/provider seam、`docs/tasks/mp/*`。
- 当前任务：`MP-MATERIAL-SESSION-AUDIT-VIEWMODEL-SEAMS-01`；补 candidate session safe UX matrix、material access/audit view model seam、miniapp RBAC isolation + preview evidence。
- Session/material 边界：登录仍是 dev/header session seam；401/403/过期类失败只经 request seam 映射为安全中文；材料 view model 只暴露安全摘要和受控 request，不接真实微信登录/OSS 密钥。
- 禁止项：页面/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics`，不消费平台/企业 RBAC、dataScope、availableActions、disabledReason。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 16:10:42 CST`。剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
