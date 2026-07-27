import {
  listStandardJobCatalogItems,
  standardJobCatalogItems,
  type MiniappJobExpectationWriteDto,
  type StandardJobCatalogItemDto,
  type StandardJobCatalogQueryDto,
} from '../src';

const firstItem: StandardJobCatalogItemDto = standardJobCatalogItems[0]!;

if (!firstItem.code || !firstItem.name || !firstItem.category) {
  throw new Error('standard job catalog item must expose code, name, and category');
}

const query: StandardJobCatalogQueryDto = { keyword: '客服', category: '客服' };
const result = listStandardJobCatalogItems(query);
const expectation: MiniappJobExpectationWriteDto = {
  title: firstItem.name,
  cities: ['杭州市'],
  standardJobCode: firstItem.code,
  provinceCode: '330000', provinceName: '浙江省', cityCode: '330100', cityName: '杭州市', salaryMin: 4000, salaryMax: 6000,
};

void result;
void expectation;
