import { ArrowRight, CheckCircle2, CircleX, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const MARKETING_CONTACT_ENDPOINT =
  import.meta.env.VITE_MARKETING_CONTACT_API ?? "/api/v1/marketing/contact-leads";
const ERROR_MESSAGE = "提交失败，请稍后重试";
const PHONE_ALREADY_REGISTERED_MESSAGE = "该手机号已注册，请检查";
const loginLinks = [
  { label: "小程序", href: "#care-contact", external: false },
  { label: "企业端", href: "http://127.0.0.1:3000", external: true },
  { label: "平台端", href: "http://127.0.0.1:3003", external: true },
];

function normalizePhone(value: string) {
  return value.replace(/\D/g, "");
}

function isValidPhone(value: string) {
  const phone = normalizePhone(value);
  return phone.length >= 11 && phone.length <= 15;
}

function normalizeOptionalSelect(value: string) {
  return value.startsWith("请选择") ? "" : value;
}

async function getSubmitErrorMessage(response: Response) {
  return response.status === 409 ? PHONE_ALREADY_REGISTERED_MESSAGE : ERROR_MESSAGE;
}

const businessCards = [
  {
    id: "enterprise",
    eyebrow: "企业服务",
    title: "企业包容招聘工作台",
    body: "企业把岗位发出来，暖益帮忙补齐岗位要求、工作环境和沟通记录。候选人来了，招聘团队能直接看进度。",
    points: ["岗位发布", "投递看板", "面试记录"],
  },
  {
    id: "platform",
    eyebrow: "平台服务",
    title: "平台审核与客服协同",
    body: "平台侧负责审核、催办和代录。谁处理过、卡在哪里、下一步找谁，都能查到。",
    points: ["职位审核", "客服跟进", "操作留痕"],
  },
  {
    id: "miniapp",
    eyebrow: "求职服务",
    title: "求职者小程序体验",
    body: "求职者在小程序里看岗位、投简历、等通知。岗位要求说清楚，反馈也别消失。",
    points: ["岗位浏览", "简历维护", "进度提醒"],
  },
];

const audienceCards = [
  {
    title: "用人企业",
    body: "有招聘需求，但缺少稳定渠道和后续跟进工具。",
  },
  {
    title: "就业服务机构",
    body: "手里有企业和求职者，需要把服务过程管起来。",
  },
  {
    title: "残障求职者",
    body: "想知道岗位适不适合自己，也想知道投递后有没有回音。",
  },
];

const workflowSteps = [
  "企业发布岗位",
  "平台审核上架",
  "求职者小程序投递",
  "客服跟进与代录",
  "面试反馈沉淀",
];

const caseCards = [
  {
    title: "居家客服外呼",
    tag: "电话沟通",
    image: "https://kcdn.yishengdaojia.cn/20220902_service-jy-1.png",
    body: "企业把回访名单导入暖益，客服按话术外呼，结果当天回填。适合行动不便、能稳定接听和记录的求职者。",
  },
  {
    title: "在线接待与跟进",
    tag: "微信运营",
    image: "https://kcdn.yishengdaojia.cn/20220902_service-jy-2.png",
    body: "把微信咨询、客户提醒和简单答疑拆成班次。平台看得到响应时间，企业也能看到每一条跟进。",
  },
  {
    title: "后台信息录入",
    tag: "资料处理",
    image: "https://kcdn.yishengdaojia.cn/20220902_service-jy-3.png",
    body: "照片、表单、订单信息由专人录入和核对。任务清楚，节奏可控，适合做事细、打字熟练的人。",
  },
  {
    title: "纸质材料整理",
    tag: "线下协作",
    image: "https://kcdn.yishengdaojia.cn/20220902_service-jy-4.png",
    body: "档案编号、表格核对、票据整理这些活，可以交给服务站集中承接。暖益记录交付进度，方便结算。",
  },
];

const careNavItems = [
  { label: "首页", href: "#care-home" },
  { label: "求职案例", href: "#care-cases" },
  { label: "业务简介", href: "#care-services" },
  { label: "联系我们", href: "#care-contact" },
];

const careServices = businessCards.map((card, index) => ({
  ...card,
  number: `0${index + 1}`,
  barColor: ["#F46F45", "#8BC34A", "#64CFC8"][index],
  image: ["/care-service-enterprise.png", "/care-service-platform.png", "/care-service-miniapp.png"][index],
}));

function CareLogo() {
  return (
    <a className="flex items-center gap-3" href="/">
      <span className="grid h-9 w-9 grid-cols-3 gap-0.5 rounded-full bg-white p-1 shadow-[0_8px_18px_rgba(70,90,80,0.08)]" aria-hidden="true">
        {["#F46F45", "#8BC34A", "#64CFC8", "#F5BE4E", "#A98BD2", "#64CFC8", "#F46F45", "#8BC34A", "#F5BE4E"].map(
          (color, index) => (
            <span className="h-1.5 w-1.5 rounded-full" key={`${color}-${index}`} style={{ backgroundColor: color }} />
          ),
        )}
      </span>
      <span>
        <span className="block text-sm font-black tracking-[0.16em] text-[#2E4039]">暖益科技</span>
        <span className="block text-[10px] font-bold text-[#7C8D83]">包容招聘服务平台</span>
      </span>
    </a>
  );
}

function CareHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EFECE4] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <CareLogo />
        <nav className="hidden items-center gap-8 lg:flex">
          {careNavItems.map((item) => (
            <a
              className="text-sm font-bold text-[#46564F] transition-colors duration-200 hover:text-[#F46F45]"
              href={item.href}
              key={item.label}
            >
              {item.label}
            </a>
          ))}
          <div className="relative inline-flex">
            <button
              aria-expanded={loginOpen}
              className="text-sm font-bold text-[#46564F] transition-colors duration-200 hover:text-[#F46F45]"
              type="button"
              onClick={() => setLoginOpen((current) => !current)}
            >
              登录
            </button>
            <div
              className={`absolute left-1/2 top-9 z-50 w-max -translate-x-1/2 rounded-2xl bg-white p-2 shadow-[0_18px_34px_rgba(70,90,80,0.14)] transition-all duration-200 ${
                loginOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
              }`}
            >
              {loginLinks.map((link) => (
                <a
                  className="block rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap text-[#46564F] hover:bg-[#FAFAF7]"
                  href={link.href}
                  key={link.label}
                  rel={link.external ? "noreferrer" : undefined}
                  target={link.external ? "_blank" : undefined}
                  onClick={() => setLoginOpen(false)}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </nav>
        <button
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "关闭菜单" : "打开菜单"}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F3ED] text-[#2E4039] lg:hidden"
          type="button"
          onClick={() => setMobileOpen((current) => !current)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <div
        className={`absolute left-5 right-5 top-[78px] rounded-2xl bg-white p-4 shadow-[0_18px_34px_rgba(70,90,80,0.14)] transition-all duration-200 lg:hidden ${
          mobileOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <div className="grid gap-1">
          {careNavItems.map((item) => (
            <a
              className="rounded-xl px-4 py-3 text-sm font-bold text-[#46564F] hover:bg-[#FAFAF7]"
              href={item.href}
              key={item.label}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <p className="px-4 pt-3 text-xs font-black text-[#93A29A]">登录</p>
          <div className="mt-2 grid gap-1 border-t border-[#EFECE4] pt-2">
            {loginLinks.map((link) => (
              <a
                className="rounded-xl px-4 py-3 text-sm font-bold text-[#46564F] hover:bg-[#FAFAF7]"
                href={link.href}
                key={link.label}
                rel={link.external ? "noreferrer" : undefined}
                target={link.external ? "_blank" : undefined}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

function CareHero() {
  return (
    <section className="bg-[#FAFAF7] px-4 pb-16 pt-5 sm:px-6 lg:px-8" id="care-home">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-white shadow-[0_20px_48px_rgba(80,95,86,0.12)]">
        <div className="relative h-[560px] overflow-hidden md:h-[660px]">
          <img
            alt="暖益包容招聘服务沟通场景"
            className="h-full w-full object-cover"
            src="/care-hero-banner.png"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/45 to-white/5" />
          <div className="absolute left-8 top-10 z-10 flex items-center gap-2 rounded-[999px] bg-white/70 px-3 py-6 backdrop-blur-[2px] md:left-12 md:top-16 md:px-3.5 md:py-7">
            <p className="vertical-rl text-3xl font-black leading-[1.45] tracking-[0.12em] text-[#1F2F2A] md:text-5xl">
              让招聘
              <span className="text-[#F46F45]">真实可达</span>
            </p>
            <p className="vertical-rl text-base font-bold leading-8 tracking-[0.2em] text-[#51645C] md:text-xl">
              服务残障就业与包容招聘
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CareIntro() {
  return (
    <section className="bg-white px-5 py-20 sm:px-8 lg:px-10" id="care-enterprise">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <span className="care-dot-mark mb-8 block" />
          <h2 className="text-4xl font-black leading-[1.2] tracking-[-0.02em] text-[#1F2F2A] md:text-5xl">
            招聘这件事
            <br />
            <span className="text-[#F46F45]">不能只停在发岗位</span>
          </h2>
          <p className="mt-7 max-w-xl text-sm leading-8 text-[#5A6A63] md:text-base">
            企业要招人，平台要审核，求职者要等反馈。
            <br />
            暖益把这些动作放在同一条线上，少一点来回问，多一点确定的下一步。
          </p>
          <a
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F46F45] px-6 py-3 text-sm font-black text-white shadow-[0_12px_24px_rgba(244,111,69,0.22)] transition-colors duration-200 hover:bg-[#E45F39]"
            href="#care-services"
          >
            业务简介
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="relative">
          <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-[#8BC34A]" />
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#64CFC8]/45" />
          <img
            alt="暖益就业顾问与求职者沟通"
            className="relative h-[420px] w-full rounded-2xl object-cover shadow-[0_18px_40px_rgba(80,95,86,0.12)]"
            src="/care-intro-consulting.png"
          />
        </div>
      </div>
    </section>
  );
}

function CareBusinessOverview() {
  return (
    <section className="relative overflow-hidden bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:px-10" id="care-services">
      <div className="care-dots absolute left-8 top-24 h-64 w-64 opacity-50" />
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-black tracking-[0.12em] text-[#F46F45] md:text-4xl">业务简介</h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {audienceCards.map((card) => (
            <article className="rounded-2xl bg-white p-6 shadow-[0_12px_26px_rgba(80,95,86,0.08)]" key={card.title}>
              <h3 className="text-xl font-black text-[#1F2F2A]">{card.title}</h3>
              <p className="mt-4 text-sm leading-7 text-[#5A6A63]">{card.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-16 grid gap-7 md:grid-cols-3">
          {careServices.map((service, index) => (
            <article
              className={`overflow-hidden rounded-2xl bg-white shadow-[0_16px_34px_rgba(80,95,86,0.10)] ${index === 1 ? "md:mt-12" : ""} ${index === 2 ? "md:mt-5" : ""}`}
              id={`care-${service.id}`}
              key={service.title}
            >
              <div className="relative h-72 overflow-hidden">
                <img alt={service.title} className="h-full w-full object-cover" src={service.image} />
                <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-black text-[#46564F]">
                  {service.number}
                </span>
              </div>
              <div className="px-5 pb-6">
                <div
                  className="relative -mt-7 w-fit rounded-sm px-4 py-2 text-sm font-black text-white"
                  style={{ backgroundColor: service.barColor }}
                >
                  {service.eyebrow}
                </div>
                <h3 className="mt-6 text-2xl font-black leading-tight text-[#1F2F2A]">{service.title}</h3>
                <p className="mt-4 text-sm leading-7 text-[#5A6A63]">{service.body}</p>
                <ul className="mt-7 grid gap-3 text-sm font-bold text-[#46564F]">
                  {service.points.map((point) => (
                    <li className="flex items-center gap-3" key={point}>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#64CFC8]" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-[0_12px_26px_rgba(80,95,86,0.08)]">
          <div className="grid md:grid-cols-5">
            {workflowSteps.map((step, index) => (
              <div className="border-[#EEEAE1] p-5 md:border-r md:last:border-r-0" key={step}>
                <span className="text-xs font-black text-[#9AA69F]">0{index + 1}</span>
                <p className="mt-3 text-lg font-black leading-snug text-[#1F2F2A]">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CareCases() {
  return (
    <section className="relative overflow-hidden bg-white px-5 py-20 sm:px-8 lg:px-10" id="care-cases">
      <div className="absolute left-8 top-20 h-20 w-20 rounded-full bg-[#F46F45]/18" />
      <div className="absolute bottom-24 right-12 h-24 w-24 rounded-full bg-[#A98BD2]/35" />
      <div className="care-dots absolute bottom-16 left-12 h-72 w-72 opacity-40" />
      <div className="mx-auto max-w-7xl">
        <h2 className="text-center text-3xl font-black tracking-[0.12em] text-[#F46F45] md:text-4xl">求职案例</h2>
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {caseCards.map((caseItem, index) => (
            <article className="grid overflow-hidden rounded-2xl bg-white shadow-[0_16px_34px_rgba(80,95,86,0.10)] md:grid-cols-[0.9fr_1.1fr]" key={caseItem.title}>
              <div className="h-64 overflow-hidden md:h-full">
                <img alt={caseItem.title} className="h-full w-full object-cover" src={caseItem.image} />
              </div>
              <div className="relative p-6">
                <span
                  className="absolute right-6 top-6 h-5 w-5 rounded-full"
                  style={{ backgroundColor: ["#64CFC8", "#F46F45", "#8BC34A", "#A98BD2"][index] }}
                />
                <p className="w-fit rounded-full bg-[#FAFAF7] px-3 py-1 text-xs font-bold text-[#7C8D83]">
                  {caseItem.tag}
                </p>
                <h3 className="mt-8 text-2xl font-black leading-tight text-[#1F2F2A]">{caseItem.title}</h3>
                <p className="mt-5 text-sm leading-7 text-[#5A6A63]">{caseItem.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CareContact() {
  const [identity, setIdentity] = useState<"enterprise" | "jobseeker">("enterprise");
  const [submitSucceeded, setSubmitSucceeded] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:px-10" id="care-contact">
      {dialogMessage ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-5 pt-[20vh]" role="presentation">
          <section aria-labelledby="contact-submit-dialog-title" aria-modal="true" className="w-full max-w-[416px] overflow-hidden rounded-lg bg-white shadow-[0_12px_32px_rgba(0,0,0,0.18)]" role="dialog">
            <div className="flex items-center gap-3 px-6 pt-5">
              <CircleX aria-hidden="true" className="h-5 w-5 shrink-0 text-[#FF4D4F]" strokeWidth={2.25} />
              <h3 className="text-base font-semibold text-[#1F1F1F]" id="contact-submit-dialog-title">提交失败</h3>
            </div>
            <p className="px-6 pb-5 pt-4 text-sm leading-6 text-[#595959]">{dialogMessage}</p>
            <div className="flex justify-end px-6 pb-5 pt-3">
              <button
                className="rounded-md bg-[#1677FF] px-4 py-1.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#4096FF]"
                type="button"
                onClick={() => setDialogMessage("")}
              >
                知道了
              </button>
            </div>
          </section>
        </div>
      ) : null}
      <div className="care-dots absolute right-10 top-16 h-56 w-56 opacity-35" />
      <div className="absolute left-8 top-24 h-24 w-24 rounded-full bg-[#F46F45]/12" />
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black tracking-[0.12em] text-[#F46F45] md:text-4xl">联系我们</h2>
          <p className="mt-4 text-sm font-bold text-[#5A6A63]">填写信息后，我们会协助您对接合适机会</p>
        </div>
        {submitSucceeded ? (
          <div className="flex min-h-[360px] items-center justify-center rounded-2xl bg-white px-6 text-center shadow-[0_16px_34px_rgba(80,95,86,0.10)] md:min-h-[420px] md:px-8">
            <div className="flex max-w-sm flex-col items-center">
              <CheckCircle2 aria-hidden="true" className="h-16 w-16 text-[#4E9E54] md:h-20 md:w-20" strokeWidth={2.25} />
              <p className="mt-6 text-xl font-black text-[#2E4039] md:text-2xl">提交成功，请注意手机短信</p>
            </div>
          </div>
        ) : (
          <form
            className="rounded-2xl bg-white p-6 shadow-[0_16px_34px_rgba(80,95,86,0.10)] md:p-8"
            onSubmit={async (event) => {
            event.preventDefault();
            setDialogMessage("");

            const form = event.currentTarget;
            const formData = new FormData(form);

            if (identity === "enterprise") {
              const phone = String(formData.get("phone") ?? "");

              if (!isValidPhone(phone)) {
                setDialogMessage("请输入正确的联系电话");
                return;
              }

              const payload = {
                identity: "enterprise",
                companyName: String(formData.get("companyName") ?? "").trim(),
                contactName: String(formData.get("contactName") ?? "").trim(),
                position: String(formData.get("position") ?? "").trim(),
                phone: normalizePhone(phone),
              };

              setSubmitting(true);

              try {
                const response = await fetch(MARKETING_CONTACT_ENDPOINT, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload),
                });

                if (!response.ok) {
                  setDialogMessage(await getSubmitErrorMessage(response));
                  return;
                }

                setSubmitSucceeded(true);
                form.reset();
              } catch {
                setDialogMessage(ERROR_MESSAGE);
              } finally {
                setSubmitting(false);
              }

              return;
            }

            const jobseekerPhone = String(formData.get("jobseekerPhone") ?? "");

            if (!isValidPhone(jobseekerPhone)) {
              setDialogMessage("请输入正确的联系电话");
              return;
            }

            const payload = {
              identity: "jobseeker",
              jobseekerName: String(formData.get("jobseekerName") ?? "").trim(),
              jobseekerPhone: normalizePhone(jobseekerPhone),
              selfJobSeeking: String(formData.get("selfJobSeeking") ?? "").trim(),
              disabilityType: normalizeOptionalSelect(String(formData.get("disabilityType") ?? "").trim()),
              disabilityLevel: normalizeOptionalSelect(String(formData.get("disabilityLevel") ?? "").trim()),
              hasCertificate: String(formData.get("hasCertificate") ?? "").trim(),
            };

            setSubmitting(true);

            try {
              const response = await fetch(MARKETING_CONTACT_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
              });

              if (!response.ok) {
                setDialogMessage(await getSubmitErrorMessage(response));
                return;
              }

              setSubmitSucceeded(true);
              form.reset();
            } catch {
              setDialogMessage(ERROR_MESSAGE);
            } finally {
              setSubmitting(false);
            }
            }}
          >
          <div className="mx-auto mb-8 grid max-w-md grid-cols-2 rounded-full bg-[#F0EEE8] p-1">
            {[
              { value: "enterprise", label: "企业" },
              { value: "jobseeker", label: "求职者" },
            ].map((item) => (
              <button
                className={`rounded-full px-5 py-3 text-sm font-black transition-colors duration-200 ${
                  identity === item.value ? "bg-[#F46F45] text-white" : "text-[#5A6A63]"
                }`}
                key={item.value}
                type="button"
                onClick={() => {
                  setIdentity(item.value as "enterprise" | "jobseeker");
                  setDialogMessage("");
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {identity === "enterprise" ? (
            <div className="grid gap-5 md:grid-cols-2">
              <CareField label="公司名称" name="companyName" placeholder="请输入公司名称" required />
              <CareField label="联系人姓名" name="contactName" placeholder="请输入联系人姓名" required />
              <CareField label="职位" name="position" placeholder="请输入职位" />
              <CareField label="联系电话" name="phone" placeholder="请输入联系电话" required type="tel" />
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              <CareField label="联系人姓名" name="jobseekerName" placeholder="请输入联系人姓名" required />
              <CareField label="联系电话" name="jobseekerPhone" placeholder="请输入联系电话" required type="tel" />
              <CareSelect label="是否本人求职" name="selfJobSeeking" options={["是", "否"]} required />
              <CareSelect label="残障类别" name="disabilityType" options={["请选择残障类别", "视力", "听力", "言语", "肢体", "智力", "精神", "多重"]} />
              <CareSelect label="残障等级" name="disabilityLevel" options={["请选择残障等级", "一级", "二级", "三级", "四级"]} />
              <CareRadio label="有无残疾证" name="hasCertificate" options={["有", "无"]} />
            </div>
          )}

          <div className="mt-8 text-center">
            <button
              className="rounded-full bg-[#F46F45] px-16 py-3 text-sm font-black text-white shadow-[0_12px_24px_rgba(244,111,69,0.22)] transition-colors duration-200 hover:bg-[#E45F39] disabled:cursor-not-allowed disabled:opacity-70"
              disabled={submitting}
              type="submit"
            >
              提交咨询
            </button>
          </div>
          </form>
        )}
      </div>
    </section>
  );
}

function CareField({
  label,
  name,
  placeholder,
  required = false,
  type = "text",
}: {
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-black text-[#46564F]">
      <span>
        {required ? <span className="mr-1 text-[#F46F45]">*</span> : null}
        {label}
      </span>
      <input
        className="h-11 rounded-xl border border-[#E1DED6] bg-white px-4 text-sm font-bold text-[#1F2F2A] outline-none transition-colors duration-200 placeholder:text-[#B1B8B3] focus:border-[#F46F45]"
        name={name}
        placeholder={placeholder}
        required={required}
        type={type}
      />
    </label>
  );
}

function CareSelect({
  label,
  name,
  options,
  required = false,
}: {
  label: string;
  name: string;
  options: string[];
  required?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-black text-[#46564F]">
      <span>
        {required ? <span className="mr-1 text-[#F46F45]">*</span> : null}
        {label}
      </span>
      <select
        className="h-11 rounded-xl border border-[#E1DED6] bg-white px-4 text-sm font-bold text-[#1F2F2A] outline-none transition-colors duration-200 focus:border-[#F46F45]"
        name={name}
        required={required}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function CareRadio({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <fieldset className="grid gap-3 text-sm font-black text-[#46564F]">
      <legend>{label}</legend>
      <div className="flex h-11 items-center gap-6 rounded-xl border border-[#E1DED6] bg-white px-4">
        {options.map((option) => (
          <label className="flex items-center gap-2 text-sm font-bold text-[#46564F]" key={option}>
            <input className="accent-[#F46F45]" name={name} type="radio" value={option} />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CareVariant() {
  useEffect(() => {
    if (window.location.hash !== "#care-contact") {
      return;
    }

    requestAnimationFrame(() => {
      document.getElementById("care-contact")?.scrollIntoView({ block: "start" });
    });
  }, []);

  return (
    <main className="min-h-screen bg-[#FAFAF7] font-sans text-[#1F2F2A]">
      <CareHeader />
      <CareHero />
      <CareCases />
      <CareBusinessOverview />
      <CareIntro />
      <CareContact />
    </main>
  );
}

export default function App() {
  return <CareVariant />;
}
