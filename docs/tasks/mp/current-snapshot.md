# 小程序当前快照

更新日期：2026-07-06

- 当前分支：`test/mp-real-login-provider-readiness-20260706`；范围只含 `apps/mp`、`docs/tasks/mp/*`。
- 当前事实：未来真实微信登录接入只允许落在 `miniapp-session` provider 或 adapter seam；页面/组件/业务 mapper 不持有 `uni.login`、`wx.login`、code、sessionKey、openId、unionId 等登录细节。
- 验收边界：简历、投递、面试、残疾人认证、材料查看页面不新增登录态常量、header/userId/token/session/raw status 判断，不消费平台/企业 RBAC、dataScope、gapMatrix。
- 验证/预览：已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、mp lint/typecheck/build/build:mp-weixin、`git diff --check`；预览目录 `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-06 11:06:33 CST`。
- 剩余债务：当前仍是 dev/header seam，不是真实登录；后续真实登录只替换 provider/adapter，不新增权限码、不扩 DTO、不在页面推导权限。
