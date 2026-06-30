import { JOB_DESCRIPTION_MAX_LENGTH } from '@nuanyi/shared-kernel';

if (JOB_DESCRIPTION_MAX_LENGTH !== 5000) {
  throw new Error('Enterprise job description max length must stay aligned to 5000.');
}
