# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-material-session-runtime-smoke-pack-20260706`；范围只含 `apps/mp` source guard/adapter seam、`docs/tasks/mp/*`。
- 当前任务：`MP-MATERIAL-SESSION-RUNTIME-SMOKE-PACK-01`；补本人态 401/403 runtime copy smoke、材料上传/查看失败运行态 guard、preview evidence + handoff。
- Session/material 边界：`mpRequest` 运行时只 toast/reject 安全中文 errorTitle，页面不处理 statusCode/raw response；材料查看/上传运行态继续经 adapter action feedback 和受控 request。
- 禁止项：页面/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics`；dev header/dev upload/fallback 不写成真实登录或生产上传完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 16:49:07 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
