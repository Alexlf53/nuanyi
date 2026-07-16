import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(projectRoot, path), 'utf8');

const adapterSource = readSource('src/adapters/application-adapter.ts');
const readFacadeSource = readSource('src/adapters/application-read-facade.ts');
const commandFacadeSource = readSource('src/adapters/application-command-facade.ts');
const storeSource = readSource('src/adapters/miniapp-application-record-store.ts');
const interviewAdapterSource = readSource('src/adapters/interview-adapter.ts');

assert.doesNotMatch(adapterSource, /loadRecordDataWithState[\s\S]*if \(!isJobApiEnabled\(\)\)[\s\S]*source:\s*['"]fixture['"]/, 'application records must not fall back to fixture data when the API is unavailable');
assert.doesNotMatch(adapterSource, /loadInterviewRecordsWithState[\s\S]*if \(!isJobApiEnabled\(\)\)[\s\S]*source:\s*['"]fixture['"]/, 'interview records must not fall back to fixture data when the API is unavailable');
assert.doesNotMatch(adapterSource, /loadApplicationDetailWithState[\s\S]*if \(!isJobApiEnabled\(\)\)[\s\S]*source:\s*['"]fixture['"]/, 'application details must not fall back to fixture data when the API is unavailable');
assert.doesNotMatch(storeSource, /import \{ applicationRecords/, 'record store must not retain fixture application records as candidate history');
assert.doesNotMatch(storeSource, /\?\? data\.applicationScene\.items\[0\]/, 'missing application detail must not fall back to another record');
assert.doesNotMatch(interviewAdapterSource, /source:\s*['"]fixture['"]/, 'interview action failures must not take a fixture data path');
assert.match(readFacadeSource, /loadApplicationDetailWithState[\s\S]*fetchMiniappApplicationRecordDetail/, 'application detail must read back through the API');
assert.match(readFacadeSource, /fetchMiniappApplicationRecordDetail\(applicationId\)[\s\S]*?catch(?: \(error\))? \{\s*return \{/, 'a failed application detail request must immediately return fallback instead of reading cached interviews as fresh data');
assert.match(commandFacadeSource, /createApplication[\s\S]*createMiniappApplication/, 'application creation must stay behind the API boundary');
assert.doesNotMatch(adapterSource, /rememberCreatedApplicationRecord/, 'created application must not be turned into a local record fallback');

console.info('miniapp application record API truth verification passed');
