import type { StoredJobExpectation } from './job-expectation-mapper';

export function shouldUseLocalFallback(error: unknown) {
  return error instanceof Error && /加载失败|保存失败|删除失败|设置失败|request/i.test(error.message);
}

export function findReplacementExpectation(items: StoredJobExpectation[], expectationId: string) {
  const replacement = items.find((item) => item.id !== expectationId);
  if (!replacement) {
    throw new Error('至少保留 1 条求职期望');
  }

  return replacement;
}
