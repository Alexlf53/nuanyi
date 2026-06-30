import test from "node:test";
import assert from "node:assert/strict";

import {
  CONTACT_INTENTS,
  createInitialContactFormState,
  validateContactForm,
} from "../src/lib/contact-form.js";

test("job seeker form requires name and valid mainland phone number", () => {
  const state = createInitialContactFormState();
  state.intent = CONTACT_INTENTS.jobSeeker;
  state.jobSeeker.name = "";
  state.jobSeeker.phone = "123";

  const result = validateContactForm(state);

  assert.equal(result.success, false);
  assert.equal(result.errors.jobSeekerName, "请填写联系姓名");
  assert.equal(result.errors.jobSeekerPhone, "请填写正确的手机号码");
});

test("employer form requires company, contact, role, and valid mainland phone number", () => {
  const state = createInitialContactFormState();
  state.intent = CONTACT_INTENTS.employer;
  state.employer.companyName = "";
  state.employer.contactName = "";
  state.employer.role = "";
  state.employer.phone = "10086";

  const result = validateContactForm(state);

  assert.equal(result.success, false);
  assert.equal(result.errors.employerCompanyName, "请填写企业全称");
  assert.equal(result.errors.employerContactName, "请填写联系人");
  assert.equal(result.errors.employerRole, "请填写职位");
  assert.equal(result.errors.employerPhone, "请填写正确的联系人电话号码");
});

test("valid employer contact payload returns trimmed values", () => {
  const state = createInitialContactFormState();
  state.intent = CONTACT_INTENTS.employer;
  state.employer.companyName = "  杭州暖益科技有限公司 ";
  state.employer.contactName = " 王女士 ";
  state.employer.role = " HRBP ";
  state.employer.phone = "13800138000";

  const result = validateContactForm(state);

  assert.equal(result.success, true);
  assert.deepEqual(result.data, {
    intent: CONTACT_INTENTS.employer,
    companyName: "杭州暖益科技有限公司",
    contactName: "王女士",
    role: "HRBP",
    phone: "13800138000",
  });
});
