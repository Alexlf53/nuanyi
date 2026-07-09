# 2026-07-09 ENTERPRISE-COMPANY-FILE-UPLOAD-SEAM-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-company-file-upload-seam-20260709-2` 完成“企业资料证照/logo 上传入口收口”。

本轮主题：把企业资料页的 logo / 营业执照上传入口收成文件 API seam，不再假造上传成功 URL

本轮改动：

1. 新增 `company-file-client.ts`，集中定义企业 logo / 营业执照上传 prepare endpoint seam 和统一提示 `待文件 API 接入`。
2. `use-company-onboarding-flow.ts` 增加最小文件选择处理：
   - 允许选择单个 logo / 营业执照文件
   - 当前只保留 `uploaded/fileName`
   - 选择后提示 `待文件 API 接入`
3. `basic-info-card.tsx`、`license-upload-card.tsx` 改成真实 file input 入口，不再展示假预览成功。
4. `company-onboarding-api-adapter.ts` 提交时不再伪造 `fileUrl`；当前只保留 `fileId/fileName/mimeType` seam。
5. 新增最小 typecheck，锁住企业资料文件字段仍走 adapter，且在文件 API 落地前不得造假 `fileUrl`。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

还等 API 什么文件 endpoint：

1. `POST /api/v1/enterprise/company/files/logo/prepare`
2. `POST /api/v1/enterprise/company/files/license/prepare`
