import { setCurrentMiniappJobExpectation } from './miniapp-job-expectation-api';
import { sortStoredExpectations, toStoredExpectation, type StoredJobExpectation } from './job-expectation-mapper';
import { writeStoredExpectations } from './job-expectation-storage';

const jobExpectationActionApiSeam = {
  setCurrent: setCurrentMiniappJobExpectation,
};

export async function setCurrentJobExpectation(expectationId: string): Promise<StoredJobExpectation[]> {
  const items = await jobExpectationActionApiSeam.setCurrent(expectationId);
  const expectations = sortStoredExpectations(items.map(toStoredExpectation));
  writeStoredExpectations(expectations);
  return expectations;
}

export const __jobExpectationActionTestSeams = { jobExpectationActionApiSeam };
