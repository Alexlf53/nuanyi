import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(projectRoot, path), 'utf8');

const sessionSource = readSource('src/adapters/miniapp-session.ts');
const applicationSource = readSource('src/adapters/miniapp-application-api.ts');
const messageSource = readSource('src/adapters/miniapp-message-api.ts');
const resumeSource = readSource('src/adapters/miniapp-resume-api.ts');
const materialViewSource = readSource('src/adapters/disability-certification-material-view.ts');

assert.match(sessionSource, /Authorization:\s*`Bearer \$\{stored\.token\}`/, 'miniapp session transport must use the stored API token as a bearer credential');
assert.doesNotMatch(sessionSource, /x-miniapp-session-user-id/, 'miniapp session transport must not send local userId as an authorization header');
assert.match(sessionSource, /if \(!stored\?\.token\)/, 'a stored API token must be the session readiness boundary');

for (const [name, source] of [['application', applicationSource], ['message', messageSource], ['resume', resumeSource]]) {
  assert.match(source, /createMiniappSessionHeader\(\)/, `${name} adapter must consume the unified token transport seam`);
  assert.doesNotMatch(source, /x-miniapp-session-user-id|Authorization:/, `${name} adapter must not create its own identity or authorization header`);
}

assert.match(materialViewSource, /createMiniappSessionHeader\(\)/, 'material access must consume the unified bearer transport seam');
assert.doesNotMatch(materialViewSource, /'x-miniapp-session-user-id': input\.miniappSessionUserId/, 'material access must not derive authorization from local userId');

console.info('miniapp session trust boundary verification passed');
