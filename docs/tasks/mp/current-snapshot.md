# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-login-material-runtime-consumption-smoke-pack-20260706`；范围只含 `apps/mp` provider/adapter seam/source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-LOGIN-MATERIAL-RUNTIME-CONSUMPTION-SMOKE-PACK-02`；补 real login provider consumption smoke、material provider runtime failure/access smoke、preview evidence + RBAC isolation truth。
- Session/material smoke：`miniapp-session` 默认 provider 继续为 `dev-header` 且不返回真实登录标识；材料 provider failure feedback 即便输入 storage/audit 细节也只返回安全不可用中文。
- 禁止项：页面/业务 mapper 不直读 `token/session/header/openId/unionId/code/sessionKey/statusCode/raw backend/upload token/signedUrl/objectKey/bucket/internalPath/auditLog/diagnostics`；dev header/dev upload/fallback 不写成真实登录、生产上传或材料 provider 完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 17:35:34 CST`。Sass legacy JS API warning 为既有非阻断；剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
