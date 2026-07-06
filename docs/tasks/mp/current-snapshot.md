# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-wechat-material-provider-readiness-guard-20260706`；范围只含 `apps/mp` source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-WECHAT-MATERIAL-READINESS-PACK-01`；补真实微信登录 provider、材料上传/查看 provider、认证/材料验收矩阵 readiness guard/docs，不改 runtime、不接真实微信登录或 OSS 密钥。
- Readiness 边界：登录仍是 dev/header session seam；残疾人认证材料上传/查看只保留 provider/adapter seam 与安全摘要；投递材料引用只消费候选人普通 view model。
- 禁止项：页面/组件/业务 mapper 不直读 `token/session/raw backend/userId/header/permissionCode/permissions/roles/dataScope/OSS secret/upload token`；dev session/dev upload/fixture/fallback 不能写成真实登录、材料上传成功或生产闭环完成。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 15:12:49 CST`。剩余硬缺口是真实微信登录 provider、真实材料 provider、真实 upload token/material session、API audit-log。
