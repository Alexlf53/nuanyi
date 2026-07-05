# 小程序当前快照

更新日期：2026-07-05

- 当前分支：`fix/mp-certification-accessibility-precheck-guard-20260705`。
- 当前范围：只改 `apps/mp` 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态机，不接真实上传。
- 当前任务：残疾证认证页无障碍/大字模式 final guard；投递前置页资料准备区体验收口。
- 当前结论：认证页大字模式需要保留底部安全空间，材料状态、状态 badge、进度动作和后续能力文案都必须可换行；投递前置资料准备区点击认证项必须通过 navigation facade。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-05 13:19:22 CST`。
- 验证入口：本轮已通过全部 `apps/mp/scripts/verify-miniapp-*.ts`、`pnpm --filter @nuanyi/mp lint`、`typecheck`、`build`、`build:mp-weixin`、`git diff --check`；Sass legacy API warning 为既有非阻断。
- 剩余风险：真实材料上传、安全材料访问 provider、认证重新提交仍待 API/shared-kernel 契约；小程序后续只应在 adapter/upload seam 接入。
