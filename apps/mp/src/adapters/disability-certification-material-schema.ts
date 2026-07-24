export interface DisabilityCertificationMaterialRequirement {
  id: string;
  materialType: 'certificate_front' | 'certificate_back' | 'supplementary';
  label: string;
  description: string;
  maxCount: number;
}

export const disabilityCertificationMaterialRequirements: DisabilityCertificationMaterialRequirement[] = [
  { id: 'certificate-front', materialType: 'certificate_front', label: '残疾证人像面', description: '上传残疾证人像面图片。', maxCount: 1 },
  { id: 'certificate-back', materialType: 'certificate_back', label: '残疾证背面', description: '上传残疾证背面图片。', maxCount: 1 },
  { id: 'supplementary', materialType: 'supplementary', label: '补充资料', description: '可上传图片或 PDF，最多 5 份。', maxCount: 5 },
];
