# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `39d2d7f8 merge: mp job detail apply readiness guard`。
- 当前分支：`test/mp-disability-certification-upload-readiness-seam-20260708`。
- 当前任务：`MP-DISABILITY-CERTIFICATION-UPLOAD-READINESS-SEAM-02`；残疾人认证上传准备/真实提交前置 seam 收尾。
- 盘点结果：`miniapp-disability-certification-api.ts` 已有 `current`、`submissions`、`upload-preparations` 三个正式 API client seam；`disability-certification-upload-flow.ts` 已有上传准备 + dev upload handoff；`disability-certification-adapter.ts` 的 submit facade 会先走 `hasSubmittableDisabilityCertificationMaterials()`。当前精简页仍只做本地 `chooseImage` / `previewImage` 和 readiness toast，没有正式材料 payload。
- 本轮改动：不改 runtime，只收紧 `verify-miniapp-disability-cert-entry-source.ts` 1 条 guard，锁住认证精简页不得直接调用 submit/material action/upload preparation seam，不得本地拼 `materials` payload 或读取材料内部字段。
- 边界：不改 API/shared-kernel/企业端/平台端，不新增或修改材料上传 DTO/submit payload；不写 `提交成功/审核已提交/认证成功`；不碰职位 tab 和求职期望逻辑。
- 验证结果：认证相关 `verify-miniapp-disability-cert-entry-source.ts`、`verify-miniapp-demo-empty-state-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-accessibility-empty-state-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，其中首次严格全量因沙箱拦截本机 `127.0.0.1:3001` preview smoke 报 `EPERM`，提权后通过，测试职位 `小程序预览联调职位 1783480518988` / `job-4`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 11:16:09 CST`。
