# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-wechat-material-provider-seam-pack-20260706`；范围只含 `apps/mp` source guard/provider seam、`docs/tasks/mp/*`。
- 当前任务：`MP-WECHAT-MATERIAL-PROVIDER-SEAM-PACK-01`；补真实微信登录 provider adapter seam、材料上传/查看 provider seam、认证/投递材料预览 smoke 矩阵 guard/docs。
- Provider seam 边界：登录仍是 dev/header session seam；真实微信登录细节只能进 provider/adapter；材料上传/查看仍只消费安全摘要和受控 request，不接真实 OSS 密钥。
- 禁止项：页面/组件/业务 mapper 不直读 `code/sessionKey/openId/unionId/token/session/header/userId/raw backend/upload token/OSS secret/signedUrl/objectKey/bucket/internalPath`；dev session/dev upload/fixture/fallback 不能写成生产完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 15:35:49 CST`。剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
