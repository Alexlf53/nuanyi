import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const auth = readFileSync(join(root, 'src/features/enterprise-session/enterprise-auth-client.ts'), 'utf8');
const session = readFileSync(join(root, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');
const errors = readFileSync(join(root, 'src/features/enterprise-session/enterprise-api-error.ts'), 'utf8');

['mustChangePassword', 'token'].forEach((token) => {
  if (!auth.includes(token) || !session.includes(token)) {
    throw new Error(`Enterprise session must persist ${token}`);
  }
});

['getEnterpriseBearerHeaders', 'Authorization', 'Bearer'].forEach((token) => {
  if (!session.includes(token)) throw new Error(`Enterprise session must expose ${token}`);
});

if (session.includes('getEnterpriseRolePermissions')) {
  throw new Error('Enterprise session must not derive authorization permissions from the cookie role');
}

['input.status === 401', 'input.status === 403'].forEach((token) => {
  if (!errors.includes(token)) throw new Error(`Enterprise API errors must retain ${token}`);
});

console.log('enterprise session trust boundary passed');
