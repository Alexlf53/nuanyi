import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const auth = readFileSync(join(root, 'src/features/enterprise-session/enterprise-auth-client.ts'), 'utf8');
const session = readFileSync(join(root, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');
const rbac = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');
const facade = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-action-permission-facade.ts'), 'utf8');
const navigation = readFileSync(join(root, 'src/features/navigation/enterprise-navigation.ts'), 'utf8');

['permissions', 'mustChangePassword'].forEach((token) => {
  if (!auth.includes(token) || !session.includes(token)) throw new Error(`Enterprise auth session must retain ${token}`);
});

['getEnterpriseBearerHeaders'].forEach((token) => {
  if (!rbac.includes(token)) throw new Error(`Enterprise RBAC client must retain ${token}`);
});

['ENTERPRISE_SESSION_COMPANY_HEADER', 'ENTERPRISE_SESSION_ACCOUNT_HEADER', 'ENTERPRISE_SESSION_ROLE_HEADER'].forEach((token) => {
  if (rbac.includes(token)) throw new Error(`Enterprise RBAC client must not authorize through ${token}`);
});

if (!facade.includes('EnterprisePermissionCode.RbacManage') || !facade.includes('permissions')) {
  throw new Error('Enterprise settings action facade must consume persisted permissions');
}

if (!navigation.includes('hasEnterprisePermission(session, child.requiredPermission)')) {
  throw new Error('Enterprise navigation must consume the session permission result');
}

console.log('enterprise persisted permission consumption boundary passed');
