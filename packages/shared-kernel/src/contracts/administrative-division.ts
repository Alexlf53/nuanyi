import type { AdministrativeDivisionLevel } from '../enums';

export interface AdministrativeDivisionDto {
  code: string;
  name: string;
  level: AdministrativeDivisionLevel;
  parentCode?: string;
}

export interface AdministrativeDivisionListDto {
  items: AdministrativeDivisionDto[];
}
