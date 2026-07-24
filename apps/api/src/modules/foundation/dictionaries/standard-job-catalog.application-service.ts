import { Injectable, NotFoundException } from '@nestjs/common';
import {
  findStandardJobCatalogItem,
  listStandardJobCatalogItems,
  type StandardJobCatalogItemDto,
  type StandardJobCatalogListDto,
  type StandardJobCatalogQueryDto,
} from '@nuanyi/shared-kernel';

@Injectable()
export class StandardJobCatalogApplicationService {
  list(query: StandardJobCatalogQueryDto): StandardJobCatalogListDto {
    return listStandardJobCatalogItems(query);
  }

  get(code: string): StandardJobCatalogItemDto {
    const item = findStandardJobCatalogItem(code);
    if (!item) throw new NotFoundException('标准岗位不存在');
    return item;
  }
}
