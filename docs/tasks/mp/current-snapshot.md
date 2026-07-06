# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-mvp-module-status-matrix-20260706`；范围只含 `apps/mp` source guard、`docs/tasks/mp/*`。
- 当前任务：`MP-MVP-MODULE-STATUS-MATRIX-01`；小程序 MVP 只做完成度矩阵和防夸大 guard，不改 runtime、不接真实微信登录。
- 完成度口径：职位列表/详情、简历 current/save、投递 precheck/create/记录/详情、面试读取/接受拒绝/消息、残疾人认证 current/submit/resubmit/material、我的页入口按 `runtime 已接`、`readiness/guard`、`fixture/fallback`、`后续债务` 标注；不得写“全量完成/生产闭环”。
- 剩余缺口：真实微信登录、完整投递/面试生产闭环、消息全量同步/已读、真实材料 provider/非 dev upload、平台/企业 RBAC 与线索池语义仍以后端/公共底座为准。
- 验证/预览：已通过全量 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 12:46:25 CST`。
