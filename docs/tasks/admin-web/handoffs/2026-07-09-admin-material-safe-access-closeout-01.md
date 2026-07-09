# 2026-07-09 admin-material-safe-access-closeout-01

## 主题
平台端审核材料安全访问收口。

## 本轮改动
- 企业入驻审核详情页、Drawer 的企业 Logo / 营业执照入口统一改走 `AdminSafeMaterialPreview`，不再在页面直用 `fileUrl`。
- 企业入驻审核 adapter 把材料字段从直接 URL 收成 `logoMaterialId` / `businessLicenseMaterialId`，由现有 `/api/admin/materials/:materialId/open` 负责安全打开。
- 补 `company-material-access.typecheck.ts`，锁住企业审核页后续不能把私有 `fileUrl` 再接回页面。

## 关键文件
- `apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts`
- `apps/admin-web/src/features/platform-pages/audit/company-detail-page.tsx`
- `apps/admin-web/src/features/platform-pages/audit/company-detail-drawer.tsx`
- `apps/admin-web/src/features/platform-pages/audit/company-material-access.typecheck.ts`

## 验证
- `pnpm --filter @nuanyi/admin-web build`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `git diff --check`

## 风险
- 当前企业入驻列表头像不再直显远端 Logo，只保留字母占位，避免页面直接消费私有文件 URL。
- 本轮只收企业入驻审核这条仍在直链的缺口；残疾证审核原本已走安全入口，职位审核未发现新增私有材料直链。

## API 仍缺
- 前端安全打开继续依赖现有 `GET /api/v1/materials/:materialId/admin` redirect seam。
- 若后续要支持企业 Logo / 营业执照缩略图安全预览，仍需 API 提供可控缩略图或受控预览接口，不能回退到页面直用私有 fileUrl。
