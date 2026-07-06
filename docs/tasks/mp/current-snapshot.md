# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-wechat-material-production-readiness-delta-pack-20260706`；范围只含 `apps/mp` source guard/provider seam、`docs/tasks/mp/*`。
- 当前任务：`MP-WECHAT-MATERIAL-PRODUCTION-READINESS-DELTA-PACK-01`；补真实微信登录 provider 差距矩阵、真实材料 upload/view provider 差距矩阵、preview evidence + handoff。
- Session/material 边界：未来 `uni.login/wx.login/code/sessionKey/openId/unionId` 只能进入 provider/adapter seam；材料 upload/view 只保留安全摘要、受控访问 request 与 dev upload 临时兼容边界。
- 禁止项：页面/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics`；dev header/dev upload/fallback 不写成真实登录、生产上传或材料 provider 完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 17:04:49 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
