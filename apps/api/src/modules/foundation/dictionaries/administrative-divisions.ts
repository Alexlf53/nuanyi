export const administrativeDivisionSourceVersion = 'modood-2025-12-27';

export interface AdministrativeDivisionRecord {
  code: string;
  name: string;
  level: 1 | 2 | 3;
  parentCode?: string;
}

interface AdministrativeDivisionSourceNode {
  code: unknown;
  name: unknown;
  children?: unknown;
}

export function flattenAdministrativeDivisions(source: unknown): AdministrativeDivisionRecord[] {
  if (!Array.isArray(source)) {
    throw new Error('行政区划数据根节点必须是数组');
  }

  const divisions: AdministrativeDivisionRecord[] = [];
  appendDivisions(source, 1, undefined, divisions);

  if (new Set(divisions.map((division) => division.code)).size !== divisions.length) {
    throw new Error('行政区划代码重复');
  }

  return divisions;
}

function appendDivisions(
  nodes: unknown[],
  level: 1 | 2 | 3,
  parentCode: string | undefined,
  divisions: AdministrativeDivisionRecord[],
): void {
  for (const node of nodes) {
    if (!isAdministrativeDivisionSourceNode(node)) {
      throw new Error('行政区划节点格式无效');
    }

    const code = readDivisionCode(node.code, level);
    const name = readDivisionName(node.name, code);

    if (parentCode && !code.startsWith(parentCode)) {
      throw new Error(`行政区划 ${code} 不属于父级 ${parentCode}`);
    }

    divisions.push({ code, name, level, parentCode });

    if (level === 3) {
      if (node.children !== undefined) {
        throw new Error(`行政区划 ${code} 包含未支持的第四级数据`);
      }

      continue;
    }

    if (!Array.isArray(node.children)) {
      throw new Error(`行政区划 ${code} 缺少下级数据`);
    }

    appendDivisions(node.children, (level + 1) as 2 | 3, code, divisions);
  }
}

function isAdministrativeDivisionSourceNode(value: unknown): value is AdministrativeDivisionSourceNode {
  return value !== null && typeof value === 'object' && 'code' in value && 'name' in value;
}

function readDivisionCode(value: unknown, level: 1 | 2 | 3): string {
  const code = typeof value === 'string' ? value.trim() : '';
  const codePattern = level === 3 ? /^\d{6}(\d{3})?$/ : new RegExp(`^\\d{${level * 2}}$`);

  if (!codePattern.test(code)) {
    throw new Error(`行政区划代码 ${code || '空'} 的层级格式无效`);
  }

  return code;
}

function readDivisionName(value: unknown, code: string): string {
  const name = typeof value === 'string' ? value.trim() : '';

  if (!name) {
    throw new Error(`行政区划 ${code} 缺少名称`);
  }

  return name;
}
