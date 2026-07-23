export interface EnterpriseListFilterContract {
  keyword?: string;
  status?: string;
  statusGroup?: string;
  method?: string;
}

export function normalizeEnterpriseListFilter<T extends EnterpriseListFilterContract>(query: T): T {
  const keyword = query.keyword?.trim();
  return {
    ...query,
    keyword: keyword || undefined,
  };
}

export function resetEnterpriseListFilter<T extends EnterpriseListFilterContract>(defaults: T): T {
  return { ...defaults };
}
