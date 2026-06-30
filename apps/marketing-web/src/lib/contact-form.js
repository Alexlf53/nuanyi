export const CONTACT_INTENTS = {
  jobSeeker: "job-seeker",
  employer: "employer",
};

const mainlandPhonePattern = /^1\d{10}$/;

export function createInitialContactFormState() {
  return {
    intent: CONTACT_INTENTS.jobSeeker,
    jobSeeker: {
      name: "",
      phone: "",
    },
    employer: {
      companyName: "",
      contactName: "",
      role: "",
      phone: "",
    },
  };
}

function trimValue(value) {
  return value.trim();
}

export function validateContactForm(state) {
  const errors = {};

  if (state.intent === CONTACT_INTENTS.jobSeeker) {
    const name = trimValue(state.jobSeeker.name);
    const phone = trimValue(state.jobSeeker.phone);

    if (!name) {
      errors.jobSeekerName = "请填写联系姓名";
    }

    if (!mainlandPhonePattern.test(phone)) {
      errors.jobSeekerPhone = "请填写正确的手机号码";
    }

    if (Object.keys(errors).length > 0) {
      return { success: false, errors };
    }

    return {
      success: true,
      errors,
      data: {
        intent: CONTACT_INTENTS.jobSeeker,
        name,
        phone,
      },
    };
  }

  const companyName = trimValue(state.employer.companyName);
  const contactName = trimValue(state.employer.contactName);
  const role = trimValue(state.employer.role);
  const phone = trimValue(state.employer.phone);

  if (!companyName) {
    errors.employerCompanyName = "请填写企业全称";
  }

  if (!contactName) {
    errors.employerContactName = "请填写联系人";
  }

  if (!role) {
    errors.employerRole = "请填写职位";
  }

  if (!mainlandPhonePattern.test(phone)) {
    errors.employerPhone = "请填写正确的联系人电话号码";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    errors,
    data: {
      intent: CONTACT_INTENTS.employer,
      companyName,
      contactName,
      role,
      phone,
    },
  };
}
