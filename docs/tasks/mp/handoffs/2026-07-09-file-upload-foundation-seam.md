# 小程序文件上传入口统一底座接入

更新日期：2026-07-09
分支：`feat/mp-file-upload-foundation-seam-20260709`

## 1. 主题

- 主题：`残疾证材料上传和附件简历上传先走同一份文件上传形状`
- 目标：不改现有页面体验，只把两个上传场景的 adapter 先收成统一字段口径，等 API 文件底座合并后少改页面。

## 2. 改动点

1. 新增统一文件上传 shape：
   - `apps/mp/src/adapters/miniapp-file-upload.ts`
   - 统一 `fileId/fileName/fileUrl/mimeType/fileSize/uploadUrl/uploadToken` 字段。
2. 附件简历上传补统一 mapper：
   - `apps/mp/src/adapters/miniapp-resume-api.ts`
   - 保留原有 `createMiniappResumeAttachment`，同时补统一 `createMiniappResumeAttachmentUpload`。
3. 残疾证材料上传补统一 mapper：
   - `apps/mp/src/adapters/miniapp-disability-certification-api.ts`
   - 在现有 prepare/upload 上方补统一 `prepareMiniappDisabilityCertificationFileUpload` / `uploadPreparedDisabilityCertificationFile`。
4. 只留一条最小 source check：
   - `apps/mp/scripts/verify-miniapp-file-upload-source.ts`
   - 锁住两个上传场景共用同一个 mapper，不新增更多 guard。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端。
2. 页面仍保持现有体验；未做真实微信选择/上传大改、OSS、压缩裁剪、消息通知。
3. 真正的 prepare/upload endpoint、uploadUrl/uploadToken 返回能力仍等待 API 文件底座。

## 4. 验证

已执行：

```bash
node apps/mp/scripts/verify-miniapp-file-upload-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
