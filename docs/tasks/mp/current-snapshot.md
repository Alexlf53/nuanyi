# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-real-login-material-seam-pack-20260706`；范围只含 `apps/mp` provider/adapter seam/source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-REAL-LOGIN-MATERIAL-SEAM-PACK-01`；补 real WeChat login provider seam、material upload/view provider seam、preview evidence + handoff。
- Session/material seam：`miniapp-session` 暴露可替换 `login()`/`resolveCandidateSession()` contract，默认仍 `dev-header`；材料 provider contract 只在 adapter seam 描述 upload preparation/access request/storage/audit 边界。
- 禁止项：页面/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics`；dev header/dev upload/fallback 不写成真实登录、生产上传或材料 provider 完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 17:23:26 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
