export interface PageQueryDto {
  page?: number;
  pageSize?: number;
}

export interface PageMetaDto {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PageResponseDto<T> {
  items: T[];
  pagination: PageMetaDto;
}

export function toPageMeta(page: number, pageSize: number, totalItems: number): PageMetaDto {
  return {
    page,
    pageSize,
    totalItems,
    totalPages: Math.ceil(totalItems / pageSize)
  };
}
