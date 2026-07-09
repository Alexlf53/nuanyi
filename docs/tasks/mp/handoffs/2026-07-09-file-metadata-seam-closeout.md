# 小程序文件 metadata seam 收口

更新日期：2026-07-09
分支：`feat/mp-file-upload-foundation-seam-20260709`

## 1. 主题

- 主题：`统一文件上传 shape 继续保留两个入口的 fileId`
- 目标：不改页面结构，不接真实微信/OSS 上传，只把残疾证材料和简历附件在小程序侧统一成同一份 `fileId/fileName/fileUrl/mimeType/fileSize/uploadUrl/uploadToken` shape，并确认结果不丢 `fileId`。

## 2. 改动点

1. 残疾证材料上传结果继续走 `miniapp-file-upload`，并把共享契约里的 `materialId` 映成统一 `fileId`。
2. 简历附件上传结果继续把 `attachmentId` 映成统一 `fileId`。
3. 补一条最小 source verify，锁住两个入口都保留 `fileId`，不再额外扩 guard。

## 3. 当前口径

1. 简历附件入口：已保留 `fileId`，来源是 API 返回的 `attachmentId`。
2. 残疾证材料入口：准备态仍没有真实 `fileId`；上传结果态会保留共享契约返回的 `materialId` 作为 `fileId`。
3. 页面文案仍保持准备态 / dev 态，不宣称真实 OSS 或正式上传已完成。

## 4. 缺口

1. 本轮未接真实 `uni.uploadFile`、OSS、微信文件上传。
2. 如果后续 API 文件底座统一返回 `fileId/uploadUrl/uploadToken/fileUrl`，小程序可直接继续复用当前 shape。
3. 残疾证 prepare 阶段当前还没有独立文件 ID，只能等真实文件底座返回。

## 5. 验证

已执行：

```bash
node apps/mp/scripts/verify-miniapp-file-upload-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
