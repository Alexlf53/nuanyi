export const disabilityCertificationLevelOptions = [
  '一级',
  '二级',
  '三级',
  '四级',
] as const;

export type DisabilityCertificationLevel = (typeof disabilityCertificationLevelOptions)[number];
