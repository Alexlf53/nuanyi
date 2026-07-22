import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const transport = readFileSync(join(root, 'src/features/enterprise-session/enterprise-api-transport.ts'), 'utf8');
const deliveryClient = readFileSync(join(root, 'src/features/enterprise-pages/applications/delivery-api-client.ts'), 'utf8');
const deliveryMapper = readFileSync(join(root, 'src/features/enterprise-pages/applications/delivery-mapper.ts'), 'utf8');
const applicationsBoard = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.tsx'), 'utf8');
const applicationsConfig = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.config.tsx'), 'utf8');
const candidatesConfig = readFileSync(join(root, 'src/features/enterprise-pages/candidates-management-board.config.tsx'), 'utf8');

assert.match(transport, /export async function requestEnterpriseApiFile/);
assert.match(transport, /apiPath\.startsWith\('\/api\/v1\/'\)/);
assert.match(deliveryClient, /requestEnterpriseApiData/);
assert.match(deliveryClient, /requestEnterpriseApiFile\(data\.downloadUrl/);
assert.match(deliveryClient, /`\/enterprise\/applications\/attachments\/\$\{encodeURIComponent\(attachmentId\)\}\/download`/);
assert.match(deliveryMapper, /attachments: \(snapshot\?\.attachments \?\? \[\]\)\.map/);
assert.match(deliveryMapper, /interviewResultSummary: dto\.interviewResultSummary/);
assert.match(applicationsBoard, /downloadEnterpriseDeliveryAttachment/);
assert.match(applicationsBoard, /URL\.createObjectURL\(blob\)/);
assert.match(applicationsBoard, /URL\.revokeObjectURL\(objectUrl\)/);
assert.match(applicationsBoard, /messageApi\.error\(getReadableBoardError\(error, '附件下载暂不可用，请稍后重试'\)\)/);
assert.doesNotMatch(applicationsBoard, /window\.open\(downloadUrl/);
assert.match(applicationsConfig, /const attachments = detailDelivery\.attachments\.length/);
assert.match(applicationsConfig, /attachments\.map\(\(attachment\) =>/);
assert.match(applicationsConfig, /detailDelivery\.interviewResultSummary \?/);
assert.doesNotMatch(applicationsConfig, /href=\{detailDelivery\.attachmentResumeUrl\}/);
assert.doesNotMatch(candidatesConfig, /href=\{detailCandidate\.attachmentResumeUrl\}/);
assert.doesNotMatch(candidatesConfig, /等待 API 下载地址/);

console.log('enterprise resume attachment download verification passed');
