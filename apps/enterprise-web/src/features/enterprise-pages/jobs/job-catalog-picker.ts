import type { JobCatalogLeafDto, JobCatalogLeafSearchItemDto, JobCatalogTreeDto } from '@nuanyi/shared-kernel';

export interface JobCatalogCascaderOption {
  label: string;
  value: string;
  children?: JobCatalogCascaderOption[];
  isLeaf?: boolean;
}

export function buildJobCatalogCascaderOptions(tree: JobCatalogTreeDto): JobCatalogCascaderOption[] {
  return tree.categories.map((level1) => ({
    label: level1.name,
    value: level1.name,
    children: level1.categories.map((level2) => ({
      label: level2.name,
      value: `${level1.name}/${level2.name}`,
      children: level2.leaves.map((leaf) => ({
        label: leaf.name,
        value: leaf.id,
        isLeaf: true,
      })),
    })),
  }));
}

export function findJobCatalogLeaf(tree: JobCatalogTreeDto, leafId: string): JobCatalogLeafDto | undefined {
  for (const level1 of tree.categories) {
    for (const level2 of level1.categories) {
      const leaf = level2.leaves.find((item) => item.id === leafId);
      if (leaf) {
        return leaf;
      }
    }
  }
  return undefined;
}

export function findJobCatalogPath(tree: JobCatalogTreeDto, leafId: string): string[] | undefined {
  for (const level1 of tree.categories) {
    for (const level2 of level1.categories) {
      if (level2.leaves.some((leaf) => leaf.id === leafId)) {
        return [level1.name, `${level1.name}/${level2.name}`, leafId];
      }
    }
  }
  return undefined;
}

export function formatJobCatalogLeafPath(leaf: JobCatalogLeafSearchItemDto): string {
  return `${leaf.level1Name} / ${leaf.level2Name} / ${leaf.name}`;
}

export function splitJobCatalogSearchHighlight(text: string, keyword: string): Array<{ text: string; matched: boolean }> {
  const normalizedKeyword = keyword.toLocaleLowerCase();
  const normalizedText = text.toLocaleLowerCase();
  const parts: Array<{ text: string; matched: boolean }> = [];
  let start = 0;
  let matchIndex = normalizedText.indexOf(normalizedKeyword, start);

  while (matchIndex >= 0) {
    if (matchIndex > start) {
      parts.push({ text: text.slice(start, matchIndex), matched: false });
    }
    parts.push({ text: text.slice(matchIndex, matchIndex + keyword.length), matched: true });
    start = matchIndex + keyword.length;
    matchIndex = normalizedText.indexOf(normalizedKeyword, start);
  }

  if (start < text.length) {
    parts.push({ text: text.slice(start), matched: false });
  }

  return parts.length > 0 ? parts : [{ text, matched: false }];
}
