export function buildAdminMaterialAccessHref(materialId: string) {
  return `/api/admin/materials/${encodeURIComponent(materialId)}/open`;
}
