# API 文件上传底座主流程收口

- 日期：2026-07-09
- 负责人：小习
- 任务：`API 文件上传底座主流程收口`

## 本轮改动

1. 在 `apps/api/src/modules/foundation/files/material-access.service.ts` 补齐通用开发态上传准备口 `createDevUploadPreparation`，统一返回 `fileId`、`fileName`、`fileUrl`、`mimeType`、`fileSize`、`uploadToken`、`uploadUrl`、`expiresAt` 等最小合同字段。
2. 在 `packages/shared-kernel/src/contracts/index.ts` 提升通用 `DevMaterialUploadPreparationDto`，并让残疾证上传准备 DTO 直接复用这套合同。
3. 小程序残疾证上传准备改为走 `MaterialAccessService.createDevUploadPreparation`，不再各自拼 token/url。
4. 小程序简历附件新增 `POST /api/v1/miniapp/resume/attachments/prepare`，与现有附件上传一起复用统一文件底座。
5. 新增 `apps/api/test/material-upload-foundation-contract.test.ts`，并更新残疾证合同测试，覆盖统一文件底座、残疾证 prepare、简历附件 prepare 的主链路形态。

## 已复用统一底座的业务

1. 小程序残疾证材料上传准备。
2. 小程序在线简历附件上传准备。
3. 小程序在线简历附件实际上传仍复用同一 `MaterialAccessService.createDevUploadResult`。

## 未覆盖项

1. 企业入驻证照/logo 当前仓内没有稳定上传准备接线口，本轮未硬扩页面或额外 API。
2. 真实 OSS、真实上传 token/provider、Prisma 文件元数据落库仍未接入，当前继续明示为 dev provider。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/material-upload-foundation-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
3. `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
4. `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
5. `pnpm --filter @nuanyi/api typecheck`
6. `pnpm --filter @nuanyi/api build`
7. `git diff --check`

## 风险

1. 当前上传准备和上传结果仍是开发态 contract，前端可接线但不能宣称生产存储可用。
2. 简历附件与残疾证已统一到底座，但企业证照/logo 后续若接入仍需补自己的 controller/application seam。
