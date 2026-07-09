# API A04 文件上传底座 endpoints 收口

- 日期：2026-07-09
- 负责人：小习
- 任务：`API-A04-FILE-METADATA-ENDPOINTS-CLOSEOUT-01`

## 本轮改动

1. 新增企业文件准备接口：
   - `POST /api/v1/enterprise/company/files/logo/prepare`
   - `POST /api/v1/enterprise/company/files/license/prepare`
2. 两个接口都复用现有 `MaterialAccessService.createDevUploadPreparation`，返回统一开发态准备合同：`fileId/fileName/fileUrl/mimeType/fileSize/uploadToken/uploadUrl/expiresAt`。
3. 企业文件口径继续固定：
   - `ownerType=company`
   - `ownerId=companyId`
   - `purpose=company_logo | business_license`
4. 残疾证 Prisma submit 现在同步补写 `files` 元数据，口径为：
   - `ownerType=user`
   - `ownerId=userId`
   - `purpose=disability_certificate`
5. 简历附件 Prisma write seam 现在同步补写 `files` 元数据，口径为：
   - `ownerType=user`
   - `ownerId=userId`
   - `purpose=resume_attachment`

## 四个业务入口当前状态

1. 企业 logo prepare：已复用统一 dev provider，后续提交时可沿既有 company onboarding 元数据口径写入 `files`。
2. 企业营业执照 prepare：已复用统一 dev provider，后续提交时可沿既有 company onboarding 元数据口径写入 `files`。
3. 残疾证材料：Prisma submit 已落 `files`。
4. 简历附件：Prisma write seam 已落 `files`。

## 还缺什么

1. 企业 logo/license 的 prepare 只准备上传，不单独提供“prepare 后立即落 files”预登记；当前仍以提交业务数据时写入为准。
2. 真实 OSS、删除生命周期、复杂权限模型、本地上传回调校验都没做，这轮也不做。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/file-metadata-prisma-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/enterprise-company-file-prepare-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts`
4. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
5. `pnpm --filter @nuanyi/api typecheck`
6. `pnpm --filter @nuanyi/api build`
7. `git diff --check`

## 风险

1. 简历附件 files 写口落在 Prisma write seam，上游若继续走纯 memory 仓不会落 `files`，这是预期降级。
2. 企业文件 prepare 当前仍只返回 dev upload 准备信息，不做预占位或清理。
