import { Injectable, NotFoundException } from '@nestjs/common';
import {
  standardJobCatalogItems,
  type StandardJobCatalogItemDto,
} from '@nuanyi/shared-kernel';
import {
  EnterpriseStandardJobCatalogItemDto,
  EnterpriseStandardJobCatalogListDto,
  EnterpriseStandardJobCatalogQueryDto,
} from './standard-job-catalog.dto';

@Injectable()
export class EnterpriseStandardJobCatalogApplicationService {
  list(query: EnterpriseStandardJobCatalogQueryDto): EnterpriseStandardJobCatalogListDto {
    const keyword = query.keyword?.trim();
    const category = query.category?.trim();

    return {
      items: standardJobCatalogItems.filter((item) => this.matches(item, keyword, category)),
    };
  }

  get(code: string): EnterpriseStandardJobCatalogItemDto {
    const item = standardJobCatalogItems.find((candidate) => candidate.code === code);

    if (!item) {
      throw new NotFoundException('标准岗位不存在');
    }

    return item;
  }

  private matches(
    item: StandardJobCatalogItemDto,
    keyword: string | undefined,
    category: string | undefined,
  ): boolean {
    const matchedKeyword =
      !keyword ||
      item.name.includes(keyword) ||
      item.category.includes(keyword) ||
      item.code.includes(keyword) ||
      item.aliases?.some((alias) => alias.includes(keyword)) === true;

    return (
      matchedKeyword &&
      (!category || item.category === category)
    );
  }
}
