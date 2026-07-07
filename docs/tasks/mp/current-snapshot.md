# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：本地 `main` 已到 `a0073cbf docs(lead): record api admin merge and demo reset`，包含 `a5dfdabf merge: mp my job expectation entry guard`。
- 当前分支：`feat/mp-disability-certification-simple-form-20260707`。
- 当前任务：`MP-DISABILITY-CERTIFICATION-SIMPLE-FORM-UX-01`；按用户截图反馈精简残疾人认证页，只保留顶部标题与状态标签、残疾证正反面上传卡片、残疾人姓名与证件号输入框、底部 `提交审核` 按钮。
- 已移除页面展示：`账号资质`说明、`认证进度`卡片、`暂不能提交认证资料`卡片、`后续能力`卡片、旧 `待上传材料`清单卡片。
- 行为边界：本轮只改小程序认证页 UI、相关 source guard 和 `docs/tasks/mp/*`；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不接真实上传/OSS，不伪造提交成功或认证成功。
- 验证结果：定向 `verify-miniapp-disability-cert-entry-source.ts`、`verify-miniapp-accessibility-empty-state-source.ts`、`verify-miniapp-bottom-action-bar-source.ts`、`verify-miniapp-request-boundary.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中真实 API preview smoke 使用本机 `http://127.0.0.1:3001` 通过，测试职位 `小程序预览联调职位 1783424618641` / `job-3`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-07 19:44:38 CST`。
