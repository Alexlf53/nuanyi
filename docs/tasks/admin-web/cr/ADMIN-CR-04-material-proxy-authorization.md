# ADMIN-CR-04 Material Proxy Authorization

## 目标

平台材料预览只通过现有受控代理入口，并在缺失 session、401、403 或无 materialId 时 fail closed。

## 只改范围

- `apps/admin-web/src/app/api/admin/materials/[materialId]/open/route.ts`
- `apps/admin-web/src/features/platform-pages/shared/admin-safe-material-preview.tsx`
- `apps/admin-web/scripts/source-guards`
- `docs/tasks/admin-web`

## 验收

1. 浏览器不直接访问 OSS/private URL，只生成受控代理入口。
2. 代理请求转发当前 session，缺失身份、401、403、空 materialId 时不泄露原始 URL、角色或权限码。
3. 无 materialId、代理失败和非 2xx 响应保持明确不可查看状态，不回退 mock 或静态 URL。
4. 只消费现有 API 契约，不修改 API、DTO、材料状态和其他页面。
5. source guard、typecheck、build、diff check、handoff、commit、clean 全部完成。
