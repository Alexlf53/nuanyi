# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-session-scope-readiness-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：简历 current/save、投递 precheck/create、面试 read/action、残疾人认证 current/submit/upload preparation/material view 均经 adapter/facade 的 miniapp session seam 携带本人态上下文；页面不持有 session/header 常量。
- 验收边界：本轮仍是 dev/header seam，不进入平台/企业 RBAC，不新增权限码；用户文案不展示 session/header/userId/token/raw backend 等工程词，材料查看只转交 adapter-provided controlled request。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 09:44:53 CST`。
- 剩余债务：生产登录态真实来源待 API/登录链路确定；后续只替换 `miniapp-session` provider，不改页面。
