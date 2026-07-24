export interface StandardJobCatalogItemDto {
  code: string;
  name: string;
  category: string;
  aliases?: string[];
}

export interface StandardJobCatalogListDto {
  items: StandardJobCatalogItemDto[];
}

export interface StandardJobCatalogQueryDto {
  keyword?: string;
  category?: string;
}

export const standardJobCatalogItems = [
  { code: 'OCC-CS-001', name: '售后客服专员', category: '客服', aliases: ['客服专员', '售后客服', '客服'] },
  { code: 'OCC-CS-002', name: '在线客服专员', category: '客服', aliases: ['客服专员', '在线客服', '客服'] },
  { code: 'OCC-CS-003', name: '电话客服专员', category: '客服', aliases: ['客服专员', '电话客服', '客服'] },
  { code: 'OCC-WY-001', name: '文员', category: '文员' },
  { code: 'OCC-WY-002', name: '数据录入文员', category: '文员' },
  { code: 'OCC-WY-003', name: '档案文员', category: '文员' },
  { code: 'OCC-XZ-001', name: '行政专员', category: '行政', aliases: ['行政', '行政岗'] },
  { code: 'OCC-XZ-002', name: '前台行政', category: '行政', aliases: ['前台', '行政前台'] },
  { code: 'OCC-XZ-003', name: '行政助理', category: '行政', aliases: ['行政', '行政岗'] },
  { code: 'OCC-HR-001', name: '招聘专员', category: '人事' },
  { code: 'OCC-HR-002', name: '人事专员', category: '人事' },
  { code: 'OCC-HR-003', name: '薪酬绩效助理', category: '人事' },
  { code: 'OCC-CW-001', name: '出纳', category: '财务' },
  { code: 'OCC-CW-002', name: '会计助理', category: '财务' },
  { code: 'OCC-CW-003', name: '财务文员', category: '财务' },
  { code: 'OCC-YY-001', name: '运营专员', category: '运营' },
  { code: 'OCC-YY-002', name: '内容运营专员', category: '运营' },
  { code: 'OCC-YY-003', name: '用户运营专员', category: '运营' },
  { code: 'OCC-XS-001', name: '销售顾问', category: '销售' },
  { code: 'OCC-XS-002', name: '电话销售专员', category: '销售' },
  { code: 'OCC-XS-003', name: '门店销售专员', category: '销售' },
  { code: 'OCC-CC-001', name: '仓库管理员', category: '仓储' },
  { code: 'OCC-CC-002', name: '理货员', category: '仓储' },
  { code: 'OCC-CC-003', name: '拣货员', category: '仓储' },
  { code: 'OCC-WL-001', name: '快递分拣员', category: '物流' },
  { code: 'OCC-WL-002', name: '物流跟单专员', category: '物流' },
  { code: 'OCC-WL-003', name: '配送调度专员', category: '物流' },
  { code: 'OCC-SC-001', name: '普工', category: '生产' },
  { code: 'OCC-SC-002', name: '装配工', category: '生产' },
  { code: 'OCC-SC-003', name: '包装工', category: '生产' },
  { code: 'OCC-ZJ-001', name: '质检员', category: '质检' },
  { code: 'OCC-ZJ-002', name: '来料检验员', category: '质检' },
  { code: 'OCC-ZJ-003', name: '成品质检员', category: '质检' },
  { code: 'OCC-BJ-001', name: '保洁员', category: '保洁' },
  { code: 'OCC-BJ-002', name: '楼层保洁员', category: '保洁' },
  { code: 'OCC-BJ-003', name: '商场保洁员', category: '保洁' },
  { code: 'OCC-CY-001', name: '服务员', category: '餐饮' },
  { code: 'OCC-CY-002', name: '后厨帮工', category: '餐饮' },
  { code: 'OCC-CY-003', name: '收银服务员', category: '餐饮' },
  { code: 'OCC-LS-001', name: '导购员', category: '零售' },
  { code: 'OCC-LS-002', name: '店员', category: '零售' },
  { code: 'OCC-LS-003', name: '收银员', category: '零售' },
  { code: 'OCC-IT-001', name: '前端开发助理', category: '互联网基础岗位' },
  { code: 'OCC-IT-002', name: '测试助理工程师', category: '互联网基础岗位' },
  { code: 'OCC-IT-003', name: '运维助理工程师', category: '互联网基础岗位' },
] as const satisfies readonly StandardJobCatalogItemDto[];

export function listStandardJobCatalogItems(query: StandardJobCatalogQueryDto = {}): StandardJobCatalogListDto {
  const keyword = query.keyword?.trim();
  const category = query.category?.trim();

  return {
    items: standardJobCatalogItems.filter((item) => {
      const matchedKeyword =
        !keyword ||
        item.name.includes(keyword) ||
        item.category.includes(keyword) ||
        item.code.includes(keyword) ||
        ('aliases' in item && item.aliases.some((alias) => alias.includes(keyword)));

      return matchedKeyword && (!category || item.category === category);
    }),
  };
}

export function findStandardJobCatalogItem(code: string): StandardJobCatalogItemDto | undefined {
  return standardJobCatalogItems.find((item) => item.code === code);
}
