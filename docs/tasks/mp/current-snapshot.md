# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-real-login-provider-contract-preflight-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：本轮只做真实微信登录 provider contract preflight guard/docs；当前仍是 dev/header seam，不接真实登录。
- 验收边界：`uni.login`、`wx.login`、code、sessionKey、openId、unionId 等只能进入 `miniapp-session` provider 或 adapter seam；页面/组件/业务 mapper 不持有登录态细节。
- 请求/权限边界：简历、投递、面试、残疾人认证、材料查看页面不新增 header/userId/token/session/raw status 判断，不消费平台/企业 RBAC、dataScope、gapMatrix；401/403/登录失效继续经 request seam 安全中文 mapper。
- 验证/预览：已通过全量 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 11:22:23 CST`。
