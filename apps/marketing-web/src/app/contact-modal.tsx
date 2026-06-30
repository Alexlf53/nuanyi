"use client";

import { useMemo, useState } from "react";
import {
  CONTACT_INTENTS,
  createInitialContactFormState,
  validateContactForm,
} from "../lib/contact-form.js";

type ContactModalProps = {
  open: boolean;
  onClose: () => void;
};

type FormErrorKey =
  | "jobSeekerName"
  | "jobSeekerPhone"
  | "employerCompanyName"
  | "employerContactName"
  | "employerRole"
  | "employerPhone";

type FormErrors = Partial<Record<FormErrorKey, string>>;

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [formState, setFormState] = useState(createInitialContactFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const title = useMemo(() => {
    return formState.intent === CONTACT_INTENTS.jobSeeker
      ? "我想找工作"
      : "我想招员工";
  }, [formState.intent]);

  if (!open) {
    return null;
  }

  const handleClose = () => {
    setErrors({});
    setSubmitted(false);
    onClose();
  };

  const handleIntentChange = (intent: string) => {
    setFormState((current) => ({ ...current, intent }));
    setErrors({});
    setSubmitted(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateContactForm(formState);

    if (!result.success) {
      setErrors(result.errors as FormErrors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitted(true);
  };

  return (
    <div className="contact-modal-shell" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title">
      <button
        aria-label="关闭联系表单"
        className="contact-modal-backdrop"
        type="button"
        onClick={handleClose}
      />
      <div className="contact-modal-panel">
        <div className="contact-modal-header">
          <div>
            <p className="contact-modal-kicker">立即联系</p>
            <h2 id="contact-modal-title">{title}</h2>
            <p className="contact-modal-subtitle">留下基础信息，我们在 demo 场景中为你模拟登记成功。</p>
          </div>
          <button className="contact-modal-close" type="button" onClick={handleClose}>
            关闭
          </button>
        </div>

        <div className="contact-intent-group" role="radiogroup" aria-label="联系意图">
          <button
            type="button"
            className={formState.intent === CONTACT_INTENTS.jobSeeker ? "contact-intent is-active" : "contact-intent"}
            onClick={() => handleIntentChange(CONTACT_INTENTS.jobSeeker)}
          >
            我要找工作
          </button>
          <button
            type="button"
            className={formState.intent === CONTACT_INTENTS.employer ? "contact-intent is-active" : "contact-intent"}
            onClick={() => handleIntentChange(CONTACT_INTENTS.employer)}
          >
            我要招员工
          </button>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          {formState.intent === CONTACT_INTENTS.jobSeeker ? (
            <>
              <label className="field">
                <span>联系姓名</span>
                <input
                  value={formState.jobSeeker.name}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      jobSeeker: {
                        ...current.jobSeeker,
                        name: event.target.value,
                      },
                    }))
                  }
                  placeholder="例如：张女士"
                />
                {errors.jobSeekerName ? <em>{errors.jobSeekerName}</em> : null}
              </label>
              <label className="field">
                <span>手机号码</span>
                <input
                  value={formState.jobSeeker.phone}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      jobSeeker: {
                        ...current.jobSeeker,
                        phone: event.target.value,
                      },
                    }))
                  }
                  inputMode="numeric"
                  placeholder="请输入 11 位手机号"
                />
                {errors.jobSeekerPhone ? <em>{errors.jobSeekerPhone}</em> : null}
              </label>
            </>
          ) : (
            <>
              <label className="field field-full">
                <span>企业全称</span>
                <input
                  value={formState.employer.companyName}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: {
                        ...current.employer,
                        companyName: event.target.value,
                      },
                    }))
                  }
                  placeholder="例如：杭州暖益科技有限公司"
                />
                {errors.employerCompanyName ? <em>{errors.employerCompanyName}</em> : null}
              </label>
              <label className="field">
                <span>联系人</span>
                <input
                  value={formState.employer.contactName}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: {
                        ...current.employer,
                        contactName: event.target.value,
                      },
                    }))
                  }
                  placeholder="例如：王女士"
                />
                {errors.employerContactName ? <em>{errors.employerContactName}</em> : null}
              </label>
              <label className="field">
                <span>职位</span>
                <input
                  value={formState.employer.role}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: {
                        ...current.employer,
                        role: event.target.value,
                      },
                    }))
                  }
                  placeholder="例如：招聘负责人"
                />
                {errors.employerRole ? <em>{errors.employerRole}</em> : null}
              </label>
              <label className="field field-full">
                <span>联系人电话号码</span>
                <input
                  value={formState.employer.phone}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: {
                        ...current.employer,
                        phone: event.target.value,
                      },
                    }))
                  }
                  inputMode="numeric"
                  placeholder="请输入 11 位手机号"
                />
                {errors.employerPhone ? <em>{errors.employerPhone}</em> : null}
              </label>
            </>
          )}

          <div className="contact-actions">
            <button className="button button-secondary" type="button" onClick={handleClose}>
              取消
            </button>
            <button className="button button-primary" type="submit">
              提交信息
            </button>
          </div>

          {submitted ? (
            <div className="contact-success" role="status">
              已收到你的联系信息，demo 场景中我们会在 1 个工作日内回访。
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}
