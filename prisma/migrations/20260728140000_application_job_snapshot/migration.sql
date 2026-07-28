DELETE FROM "application_lead_follow_records";
DELETE FROM "application_leads";
DELETE FROM "interview_status_histories";
DELETE FROM "interviews";
DELETE FROM "application_status_histories";
DELETE FROM "resume_attachments" WHERE "applicationId" IS NOT NULL;
DELETE FROM "applications";

ALTER TABLE "applications" ADD COLUMN "jobSnapshot" JSONB NOT NULL;
