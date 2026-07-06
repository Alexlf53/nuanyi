# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-action-uow-smoke-checklist-20260706`；范围只含 `apps/mp` source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-ACTION-UOW-SMOKE-CHECKLIST-01`；补投递 create、投递详情刷新、面试接受/拒绝后的 smoke/预览清单和 guard，不改 runtime、不接真实微信登录。
- UOW smoke 边界：成功必须来自 API action result branch；投递 precheck/create 留在 adapter/API seam；面试 action 成功后读取 fresh detail 并刷新记录/详情。
- fallback/dev 边界：fixture/fallback/dev session 只能安全降级，不能伪成功；页面不消费平台/企业 RBAC、dataScope、reviewerScope、availableActions、disabledReason。
- 验证/预览：已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录生成时间 `2026-07-06 14:25:47 CST`。真实微信登录仍只替换 provider/adapter seam，不新增权限码。
