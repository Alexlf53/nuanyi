# API 文件上传底座元数据落库第一刀

- 日期：2026-07-09
- 负责人：小习
- 任务：`A04 文件上传底座元数据落库第一刀`

## 本轮改动

1. Prisma 新增通用 `files` 元数据模型与迁移，字段口径固定为 `id/fileName/mimeType/fileSize/publicUrl/ownerType/ownerId/purpose/createdAt`。
2. 新增最小 `toFileCreateData` 写入 helper，dev 阶段继续保留本地 `publicUrl` 语义，不接真实 OSS。
3. 企业入驻资料先接入第一条真实归属口径：`ownerType=company`、`ownerId=companyId`，`purpose=business_license | company_logo`。
4. `company-onboarding` domain module 增加 Prisma repository 选择逻辑；有 `DATABASE_URL` 时写 `files` 与入驻审核主记录，没有时继续回退 memory。
5. 新增 `apps/api/test/file-metadata-prisma-contract.test.ts`，锁住通用文件写入字段与企业证照/logo 的元数据归属。

## 边界

1. 本轮只做 API，不接真实 OSS，不改前端页面。
2. 不做文件删除生命周期，不把 `productionReady` 改成 true。
3. 残疾证与简历附件本轮仍沿用现有 dev material upload seam，尚未把历史材料回填到 `files` 表。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/file-metadata-prisma-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/company-onboarding-current-guard.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

## 风险

1. `company-onboarding` 这轮把 submit/review 改成 async 口径，属于最小必要 runtime 变化。
2. 当前 Prisma repository 只补写路径，读路径仍主要走内存模型；若后续要读库回显文件元数据，还需补 read mapper。
3. 企业证照/logo 已锁 owner/purpose；残疾证、简历附件后续接 `files` 表时要沿用同一口径，不要再造第二套。
