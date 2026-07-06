# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-reinvite-readiness-copy-guard-20260706`；范围只含 `apps/mp` source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-REINVITE-READINESS-COPY-GUARD-01`；补企业再次邀约后新 `pending_confirmation` 面试的展示边界 guard/docs，不改 runtime、不接真实微信登录。
- 再次邀约边界：小程序只消费本人态面试列表/详情普通业务响应；新待确认面试通过现有 interview view model、记录页、详情页和 pending confirmation 操作区展示。
- 禁止项：不得把再次邀约 UOW 写成面试模块生产闭环完成；fixture/fallback/dev session 不能伪成功；页面不消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 14:44:20 CST`。真实微信登录仍只替换 provider/adapter seam，不新增权限码。
