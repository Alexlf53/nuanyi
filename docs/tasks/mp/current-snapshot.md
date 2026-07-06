# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`feat/mp-session-scope-readiness-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：简历 current/save、投递 precheck/create、面试 read/action、残疾人认证 current/submit/upload preparation/material view 均经 adapter/facade 的 miniapp session seam；本轮补 RBAC 消费 guard 和 401/403 安全中文提示映射。
- 验收边界：小程序不承担平台/企业 RBAC，不新增权限码/菜单权限/按钮权限；页面只消费普通业务 view model，不展示 session/header/userId/token/raw backend/error stack 等工程词。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:02:15 CST`。
- 剩余债务：生产登录态真实来源和 API RBAC 仍以后端为准；后续小程序只替换 `miniapp-session` provider 或消费后端普通业务响应，不自行推导权限。
