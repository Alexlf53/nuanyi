import { createMiniappApplication, precheckMiniappApplication } from './miniapp-application-api';
export async function precheckApplication(jobId: string) {
  return precheckMiniappApplication({ jobId });
}

export async function createApplication(jobId: string) {
  return createMiniappApplication({ jobId });
}
