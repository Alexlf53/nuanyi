# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-action-refresh-readiness-20260706`；范围只含 `apps/mp` source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-ACTION-REFRESH-READINESS-01`；只补投递/面试 action 后刷新与失败态 readiness guard/docs，不改 runtime、不接真实微信登录。
- 已接边界：投递 precheck/create 和面试 action 均经 adapter/request seam 带 dev session header；创建成功后提供详情入口，记录页 onShow 刷新，面试 action 成功后读取 fresh detail 并刷新详情/记录。
- fallback/dev 边界：fallback/dev header/session/dev upload 不得写成生产成功；刷新失败只能展示安全中文提示；页面不判断 401/403/statusCode/session/token/header/userId/raw backend/permissionCode。
- 等待项：API UOW、真实微信登录 provider、真实材料 provider/非 dev upload、消息全量同步/已读、完整投递/面试生产闭环仍未接；已通过全量 `verify-miniapp-*`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`，预览目录生成时间 `2026-07-06 14:03:32 CST`。
