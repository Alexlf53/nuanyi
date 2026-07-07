// Compatibility facade kept for old callers during the adapter split.
// New pages, components, and composables should use the business adapter directly.
export {
  createApplication,
  getApplicationCheckData,
  getApplicationDetail,
  getRecordData,
  loadApplicationCheckData,
  loadApplicationDetail,
  loadApplicationDetailWithState,
  loadRecordData,
  loadRecordDataWithState,
  precheckApplication,
  type LoadableViewModel,
  type RecordCenterViewModel
} from './application-adapter';
export {
  acceptInterviewInvitation,
  rejectInterviewInvitation,
  type InterviewActionResultViewModel
} from './interview-adapter';
export {
  getJobDetail,
  getJobHomeData,
  loadJobDetail,
  loadJobDetailWithState,
  loadJobHomeData,
  type LoadableJobDetailViewModel,
  type JobHomeViewModel
} from './job-adapter';
export {
  getMessages,
  loadMessages,
  loadMessagesWithState,
  type DataSourceState,
  type MessageCenterViewModel
} from './message-adapter';
export { getProfileOverview } from './profile-adapter';
export { loadCurrentResume, saveCurrentResume } from './resume-adapter';
