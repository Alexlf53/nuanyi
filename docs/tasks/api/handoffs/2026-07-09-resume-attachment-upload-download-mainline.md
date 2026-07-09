# 简历附件上传/下载与企业查看字段补齐

日期：2026-07-09
分支：`feat/api-resume-attachment-upload-download-mainline-20260709`

## 目标

补齐简历附件主流程：
1. 小程序在线简历附件上传。
2. 企业端已投递简历详情返回明文手机号。
3. 企业端只对本企业已投递简历开放附件下载地址。

## 实际改动

1. Prisma
- 新增 `resume_attachments` 表。
- 新增迁移：`prisma/migrations/20260709110000_resume_attachments/migration.sql`

2. 小程序简历附件上传
- 新增 `POST /api/v1/miniapp/resume/attachments`
- 请求：`fileName/fileType/fileSize`
- 仅允许 `pdf/doc/docx`，仅允许 `<= 10MB`
- 复用现有 `MaterialAccessService.createDevUploadResult()` 生成 dev `fileUrl`
- 上传后直接写入当前用户 resume attachments
- 返回：`attachmentId/fileName/fileType/fileSize/uploadedAt/downloadUrl`

3. 企业端投递详情/下载
- `GET /api/v1/enterprise/applications/:applicationId`
  - `resumeSnapshot.basicInfo.mobile` 现在返回明文手机号
  - `resumeSnapshot.attachments` 现在返回附件列表与 `downloadUrl`
- 新增 `GET /api/v1/enterprise/applications/attachments/:attachmentId/download`
  - 仅在该附件属于当前企业已收到的 application 时返回下载地址

4. shared contract
- `ResumeAttachmentViewDto` 补 `downloadUrl?`
- `MaskedResumeSnapshotDto.basicInfo` 允许 `mobile?`
- `MaskedResumeSnapshotDto` 补 `attachments?`
- 新增 `EnterpriseApplicationAttachmentDownloadDto`

## 边界

1. 本轮不做真实 OSS/对象存储，只复用现有 dev material upload seam。
2. 不做人才搜索、VIP、查看次数。
3. 不开放未投递简历附件下载。
4. 不改企业端/小程序/平台端页面代码。

## 验证

已通过：
- `pnpm prisma generate`
- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-mvp-freeze-boundary-guard.test.ts && pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-error-shape-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-smoke-runner-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts && pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts && pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

补充说明：
- `pnpm --filter @nuanyi/api test` 在当前仓库仍返回非零，但拆开逐段执行后，包含本轮改动影响面的合同与回归均已通过；本轮未额外追脚本编排问题。

## 风险

1. 当前附件上传/下载仍走 dev material seam，合主仓后若要页面即时验收，需要重启 API 3001。
2. `downloadUrl` 当前是 dev 公开路径，不是生产安全签名 URL；真实对象存储另包处理。
