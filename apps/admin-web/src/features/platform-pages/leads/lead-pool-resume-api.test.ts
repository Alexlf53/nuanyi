import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { applicationLeadResumeApi } from './lead-pool-api';

const originalFetch = globalThis.fetch;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalWindow) {
    Object.defineProperty(globalThis, 'window', originalWindow);
  } else {
    Reflect.deleteProperty(globalThis, 'window');
  }
});

function installAdminSession() {
  const storage = new Map<string, string>();
  storage.set('nuanyi.admin.session', JSON.stringify({ token: 'admin-token', accountId: 'admin-1', roles: [], permissions: [] }));
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
      dispatchEvent: () => true,
    },
  });
}

describe('application lead resume read', () => {
  it('requests the formal resume endpoint for the selected lead', async () => {
    installAdminSession();
    const requests: string[] = [];
    globalThis.fetch = async (input) => {
      requests.push(String(input));
      return new Response(JSON.stringify({
        success: true,
        data: {
          candidateId: 'candidate-1',
          avatarUrl: '/api/v1/admin/application-leads/lead-1/resume/avatar',
          jobExpectations: [],
          disabilityInfo: {},
          accessibilityTags: [],
          skills: [],
          educationExperiences: [],
          workExperiences: [],
        },
      }), { status: 200 });
    };

    const resume = await applicationLeadResumeApi.get('lead-1');

    assert.equal(resume.candidateId, 'candidate-1');
    assert.equal(resume.avatarUrl, '/api/v1/admin/application-leads/lead-1/resume/avatar');
    assert.deepEqual(requests, ['/api/v1/admin/application-leads/lead-1/resume']);
  });
});
