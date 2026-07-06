# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-session-provider-swap-readiness-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：简历 current/save、投递 precheck/create、面试 read/action、残疾人认证 current/submit/upload preparation/material view 均经 `miniapp-session` provider + adapter/request seam 携带本人态上下文。
- 验收边界：页面不持有 header/session/userId 常量，不新增登录态、权限码、401/403 判断或平台/企业 RBAC 概念；小程序不接真实登录、不扩 DTO。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:33:33 CST`。
- 剩余债务：当前仍是 dev/header seam，不是生产登录态；生产 session source 接入时只替换 `miniapp-session` provider 或消费后端普通业务响应，不在页面推导权限。
