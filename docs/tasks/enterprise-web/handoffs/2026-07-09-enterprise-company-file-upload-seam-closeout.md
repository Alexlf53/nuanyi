# 2026-07-09 ENTERPRISE-COMPANY-FILE-UPLOAD-SEAM-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-company-file-upload-seam-20260709-2` 完成“企业资料证照/logo prepare 接线收口”。

本轮主题：把企业资料页的 logo / 营业执照上传入口接到真实 prepare endpoint，并把返回文件引用带回提交链路

本轮改动：

1. `company-file-client.ts` 新增企业 logo / 营业执照 prepare client，集中走：
   - `POST /api/v1/enterprise/company/files/logo/prepare`
   - `POST /api/v1/enterprise/company/files/license/prepare`
2. `use-company-onboarding-flow.ts` 在用户选中文件后直接调用 prepare endpoint，把 `fileId/fileName/fileUrl/uploadUrl/uploadToken/mimeType/fileSize` 写入表单态，并用中文提示“文件信息已登记”。
3. `basic-info-card.tsx`、`license-upload-card.tsx` 保留最小 file input 入口，但不做真实二进制上传；当前只消费 prepare 返回值。
4. `company-onboarding-api-adapter.ts` 提交时改为透传 prepare 返回的文件引用，继续带 `businessLicenseFile` / `logoFile` 的 `fileId/fileName/fileUrl/mimeType/fileSize`，不再伪造 mock fileId。
5. `company-onboarding-model.ts` 和 `company-file-client.typecheck.ts` 补最小文件引用类型与 typecheck，锁住提交链路继续从 adapter 输出真实 prepare 返回字段。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

还等 API 什么文件能力：

1. 当前 prepare endpoint 已接入。
2. 仍缺 dev/production 真实二进制上传执行链路，企业端暂不直传 `uploadUrl`。
