export interface DisabilityCertificationMaterialRequirement {
  id: string;
  label: string;
  description: string;
}

export const disabilityCertificationMaterialRequirements: DisabilityCertificationMaterialRequirement[] = [
  { id: 'certificate-number', label: '残疾证号', description: '用于平台核验证件信息。' },
  { id: 'disability-type', label: '残疾类别', description: '用于说明证件类别。' },
  { id: 'disability-level', label: '残疾等级', description: '用于说明证件等级。' },
  { id: 'certificate-material', label: '证件照片/材料', description: '用于平台审核认证材料。' },
];
