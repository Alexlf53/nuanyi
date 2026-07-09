# 2026-07-09 ENTERPRISE-APPLICATIONS-INVITE-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“收到简历 -> 发起面试邀约”主链路接入。

本轮主题：查看在线简历 -> 发起面试邀约 -> 回列表/详情看到邀约结果

本轮实际改动：

1. `/applications` 新增最小面试邀约表单，字段只保留面试时间、面试方式、地点或链接、备注。
2. 企业端 applications action seam 现在会在 API 模式下提交邀约 request body；mock 模式下也会回写当前投递记录，列表和详情能立即看到“已邀约面试 / 待求职者确认”的结果。
3. 邀约成功后仍走现有刷新语义：先刷新列表，再回流详情状态；详情备注同步展示本次邀约备注。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
2. `pnpm --filter @nuanyi/enterprise-web build`：通过。
3. `git diff --check`：通过。
4. `pnpm --filter @nuanyi/enterprise-web lint`：仍会命中仓库级 handoff token gate，本轮未继续追 token。

服务状态：

1. 本轮改的是 `/applications` 运行时代码。
2. 本轮未重启企业端 3002；当前不是马上验收任务。

API 仍缺什么：

1. applications invite 目前只按 shared-kernel 已有最小字段接 `InviteEnterpriseApplicationInterviewRequestDto`，未扩复杂日程、联系人或通知系统。
2. 如果后端还没完成真实 `invite-interview` 写接口，当前 API 模式仍会回到 adapter seam 的失败提示；mock 模式已可演示完整主流程。
