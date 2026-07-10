export type EntityAvatarKind = 'user' | 'company';

function compactName(value: string) {
  return value.replace(/\s+/g, '').trim();
}

export function getEntityAvatarText(name: string, kind: EntityAvatarKind, explicitText?: string) {
  const explicit = compactName(explicitText ?? '');

  if (explicit) {
    return Array.from(explicit).slice(0, kind === 'company' ? 4 : 2).join('');
  }

  const normalized = compactName(name);

  if (!normalized) {
    return kind === 'company' ? '企业' : '用户';
  }

  return Array.from(normalized).slice(0, kind === 'company' ? 4 : 2).join('');
}
