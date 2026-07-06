# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-auth-error-user-copy-guards-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：简历、投递、面试、残疾人认证失败态/空态/toast 的 401/403 与服务异常提示继续经 request seam/adapter mapper 转成候选人可理解中文。
- 验收边界：页面不直连 `/api/v1`，不直接判断 401/403，不展示 statusCode/session/header/token/userId/permissionCode/raw backend/error stack 等工程词；小程序不承担平台/企业 RBAC、不新增权限码、不接真实登录。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 10:17:50 CST`。
- 剩余债务：生产登录态真实来源和 API RBAC 仍以后端为准；后续小程序只替换 `miniapp-session` provider 或消费后端普通业务响应，不自行推导权限。
