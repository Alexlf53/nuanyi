# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-material-session-provider-adapter-smoke-pack-20260706`；范围只含 `apps/mp` adapter/source guard/provider seam、`docs/tasks/mp/*`。
- 当前任务：`MP-MATERIAL-SESSION-PROVIDER-ADAPTER-SMOKE-PACK-01`；补 candidate session provider adapter smoke、material upload/view provider adapter smoke、preview evidence + non-production boundary。
- Session/material 边界：职位、简历、投递、面试、残疾人认证本人态 request 继续经 adapter/request seam；401/403/过期只转安全中文；材料查看只用 adapter 提供的受控 request 和安全摘要。
- 禁止项：页面/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics`，不消费平台/企业 RBAC、dataScope、availableActions、disabledReason；dev header/dev upload/fallback 不写成生产完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 16:25:47 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
