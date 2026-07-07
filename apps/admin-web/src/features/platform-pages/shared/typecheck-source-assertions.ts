import { readFileSync } from 'node:fs';

export function readSource(relativePath: string) {
  return readFileSync(new URL(relativePath, import.meta.url), 'utf8');
}

export function assertContains(label: string, source: string, requiredToken: string) {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} is missing required token: ${requiredToken}`);
  }
}

export function assertNotContains(label: string, source: string, forbiddenToken: string) {
  if (source.includes(forbiddenToken)) {
    throw new Error(`${label} must not contain forbidden token: ${forbiddenToken}`);
  }
}

export function assertForbiddenPatterns(
  label: string,
  source: string,
  forbiddenPatterns: readonly RegExp[],
) {
  forbiddenPatterns.forEach((pattern) => {
    if (pattern.test(source)) {
      throw new Error(`${label} must not match forbidden pattern: ${pattern}`);
    }
  });
}
