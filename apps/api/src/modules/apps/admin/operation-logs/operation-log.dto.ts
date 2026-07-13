export interface AdminOperationLogDto {
  logId: string;
  operatorName: string;
  module: string;
  action: string;
  targetObject: string;
  beforeStatus: string | null;
  afterStatus: string | null;
  result: string;
  operatedAt: string;
}

export interface AdminOperationLogListDto {
  items: AdminOperationLogDto[];
  pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
}
