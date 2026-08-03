UPDATE "interviews"
SET "status" = 'pending_confirmation'
WHERE "status" = 'pending_interview';

UPDATE "interview_status_histories"
SET "toStatus" = 'pending_confirmation'
WHERE "toStatus" = 'pending_interview';

UPDATE "interview_status_histories"
SET "fromStatus" = 'pending_confirmation'
WHERE "fromStatus" = 'pending_interview';
