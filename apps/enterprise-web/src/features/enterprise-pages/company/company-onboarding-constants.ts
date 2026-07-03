import type { CompanyOnboardingFormValues } from './company-onboarding-model';

// P0 keeps these tags local until dictionary-backed options are available.
export const accessibilityOptions = [
  { label: '可远程', value: '可远程' },
  { label: '无障碍办公', value: '无障碍办公' },
  { label: '接受听障', value: '接受听障' },
  { label: '弹性通勤', value: '弹性通勤' },
  { label: '读屏软件友好', value: '读屏软件友好' },
] as const;
export type AccessibilityTag = (typeof accessibilityOptions)[number]['value'];

// Company nature and industry options should stay aligned with platform dictionaries.
export const companyNatureOptions = [
  { label: '民营企业', value: '民营企业' },
  { label: '国有企业', value: '国有企业' },
  { label: '外资企业', value: '外资企业' },
  { label: '中外合资', value: '中外合资' },
  { label: '上市公司', value: '上市公司' },
  { label: '事业单位', value: '事业单位' },
  { label: '社会组织', value: '社会组织' },
  { label: '个体工商户', value: '个体工商户' },
  { label: '其他', value: '其他' },
] as const;
export type CompanyNature = (typeof companyNatureOptions)[number]['value'];

export const companyIndustryOptions = [
  { label: '互联网/软件/信息技术', value: '互联网/软件/信息技术' },
  { label: '电子/通信/半导体', value: '电子/通信/半导体' },
  { label: '制造业', value: '制造业' },
  { label: '贸易/批发/零售', value: '贸易/批发/零售' },
  { label: '物流/仓储/运输', value: '物流/仓储/运输' },
  { label: '金融', value: '金融' },
  { label: '房地产/建筑/物业', value: '房地产/建筑/物业' },
  { label: '教育培训', value: '教育培训' },
  { label: '医疗健康', value: '医疗健康' },
  { label: '生活服务', value: '生活服务' },
  { label: '餐饮/酒店/旅游', value: '餐饮/酒店/旅游' },
  { label: '文化传媒/广告', value: '文化传媒/广告' },
  { label: '专业服务', value: '专业服务' },
  { label: '能源/环保', value: '能源/环保' },
  { label: '政府/公共事业', value: '政府/公共事业' },
  { label: '农林牧渔', value: '农林牧渔' },
  { label: '其他', value: '其他' },
] as const;
export type CompanyIndustry = (typeof companyIndustryOptions)[number]['value'];

// Local region options support MVP form validation until dictionary data lands.
export const regionCascaderOptions = [
  {
    label: '浙江省',
    value: '浙江省',
    children: [
      { label: '杭州市', value: '杭州市', children: [{ label: '西湖区', value: '西湖区' }] },
      { label: '宁波市', value: '宁波市', children: [{ label: '鄞州区', value: '鄞州区' }] },
    ],
  },
  {
    label: '江苏省',
    value: '江苏省',
    children: [
      { label: '苏州市', value: '苏州市', children: [{ label: '工业园区', value: '工业园区' }] },
      { label: '南京市', value: '南京市', children: [{ label: '建邺区', value: '建邺区' }] },
    ],
  },
  {
    label: '上海市',
    value: '上海市',
    children: [
      { label: '上海市', value: '上海市', children: [{ label: '徐汇区', value: '徐汇区' }] },
    ],
  },
];

export const defaultRegisteredRegion = ['浙江省', '杭州市', '西湖区'];
export const defaultRegisteredAddress = '暖益路 88 号';

export function formatRegionPath(value: string[] | undefined): string {
  return value?.filter(Boolean).join('') ?? '';
}

// OCR recognition is represented by deterministic MVP seed data for now.
export const recognizedLicenseFields = {
  companyName: '暖益科技有限公司',
  creditCode: '91330100MA2NUANYI01',
  registeredRegion: defaultRegisteredRegion,
  address: defaultRegisteredAddress,
};

// Landline remains optional and maps through the onboarding adapter boundary.
export const landlinePhonePattern = /^0\d{2,3}-?\d{8}$/;
export const creditCodePattern = /^[A-Za-z0-9]{18}$/;

export const emptyCompanyOnboardingFormValues: CompanyOnboardingFormValues = {
  companyName: '',
  shortName: '',
  creditCode: '',
  companyType: undefined,
  industry: undefined,
  legalPersonName: '',
  registeredRegion: [],
  address: '',
  recruitmentContact: '',
  recruitmentContactPhone: '',
  landlinePhone: '',
  wechatId: '',
  contactEmail: '',
  accessibilityTags: [],
  logoUploaded: false,
  logoFileName: undefined,
  licenseUploaded: false,
  licenseName: undefined,
};
