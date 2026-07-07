export const companyNatureOptions = [
  '民营企业',
  '国有企业',
  '外资企业',
  '中外合资',
  '上市公司',
  '事业单位',
  '社会组织',
  '个体工商户',
  '其他',
] as const;

export type CompanyNature = (typeof companyNatureOptions)[number];

export const companyIndustryOptions = [
  '互联网/软件/信息技术',
  '电子/通信/半导体',
  '制造业',
  '贸易/批发/零售',
  '物流/仓储/运输',
  '金融',
  '房地产/建筑/物业',
  '教育培训',
  '医疗健康',
  '生活服务',
  '餐饮/酒店/旅游',
  '文化传媒/广告',
  '专业服务',
  '能源/环保',
  '政府/公共事业',
  '农林牧渔',
  '其他',
] as const;

export type CompanyIndustry = (typeof companyIndustryOptions)[number];
