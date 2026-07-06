# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-scoped-rbac-copy-boundary-20260706`；范围只含 `apps/mp` source guard、`docs/tasks/mp/*`。
- 当前事实：本轮只做 scoped RBAC copy/boundary guard/docs；小程序仍只消费本人态普通业务响应，不承担平台/企业 RBAC。
- 验收边界：简历、投递、面试、残疾人认证、材料查看页面/组件/业务 mapper 不消费 `scopedRead`、`dataScope`、`reviewerScope`、`availableActions`、`disabledReason`，不把 API RBAC scoped 字段当小程序业务状态。
- 请求/权限边界：失败态、空态、toast 不展示 scope/scopedRead/reviewerDataScope/dataScope/diagnostics/productionReady/runtimeEnforced/gapMatrix/statusCode/401/403/session/token/header/userId/raw backend；登录失效/无权限继续经 request seam 安全中文 mapper。
- 验证/预览：已通过全量 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 11:37:48 CST`。
