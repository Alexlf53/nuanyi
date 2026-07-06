# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-rbac-runtime-gap-user-copy-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：简历、投递、面试、残疾人认证、材料查看失败态/空态/toast 继续经 request seam/adapter mapper 输出候选人可理解中文。
- 验收边界：用户文案不展示 diagnostics/runtimeEnforced/productionReady/permissionCode/role/session/header/token/userId/statusCode/raw backend/error stack；页面不消费平台/企业 RBAC、dataScope、gapMatrix。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:47:27 CST`。
- 剩余债务：当前仍是 dev/header seam，不是真实登录；小程序不承担平台/企业 RBAC，不新增权限码，后续只替换 session provider 或消费 API 普通业务响应。
