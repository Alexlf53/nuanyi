import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, CircleX, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const MARKETING_CONTACT_ENDPOINT =
  import.meta.env.VITE_MARKETING_CONTACT_API ?? "/api/v1/marketing/contact-leads";
const ERROR_MESSAGE = "提交失败，请稍后重试";
const PHONE_ALREADY_REGISTERED_MESSAGE = "该手机号已注册，请检查";
const loginLinks = [
  { label: "企业端", href: "https://qiye.alexlf.ccwu.cc/login", external: true },
  { label: "平台端", href: "https://pingtai.alexlf.ccwu.cc/login", external: true },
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

const platformCards = [
  {
    number: "01",
    eyebrow: "暖益科技",
    title: "数字化就业服务平台",
    body: "连接残障求职者、就业机会与社会服务资源，以数字化能力沉淀服务信息，支撑更精准的岗位匹配与持续服务。",
    points: ["就业资源连接", "数字化岗位匹配", "服务过程沉淀"],
    color: "#0B9EA2",
  },
  {
    number: "02",
    eyebrow: "新翼途",
    title: "企业专业服务平台",
    body: "面向企业提供残障人才对接、合规用工咨询与用工管理等专业服务，让招聘需求得到更完整的承接。",
    points: ["人才招聘对接", "合规用工咨询", "用工协同管理"],
    color: "#F46F45",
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
  "企业需求对接",
  "岗位与服务审核",
  "人岗精准匹配",
  "面试与入职协同",
  "持续服务支持",
];

const caseCards = [
  {
    id: 1,
    name: "段*伟",
    role: "停车数据审核",
    story: "先天肌无力的段*伟，父亲去世、母亲失业，家庭基本无收入。通过停车数据审核，每月收入超过5000元，完全满足日常生活。",
    image: "/case-duan-wei-parking-audit.webp",
    fallbackImage: "/case-duan-wei-parking-audit.jpg",
  },
  {
    id: 2,
    name: "赵*琪",
    role: "手语翻译",
    story: "因小时候医疗事故，轻度言语残疾的赵*琪，不懈努力，任职手语翻译，月收入6000多元。帮家中分担妹妹上学压力，重拾生活希望。",
    image: "/case-zhao-qi-sign-language.webp",
    fallbackImage: "/case-zhao-qi-sign-language.jpg",
  },
  {
    id: 3,
    name: "王*乐",
    role: "保安",
    story: "王*乐，初中毕业，是一位轻度智力残疾人，曾参加家政、保安培训，也有半年停车管理经验。暖益科技帮助他入职保安岗位，重拾生活希望。",
    image: "/case-wang-le-security.webp",
    fallbackImage: "/case-wang-le-security.jpg",
  },
  {
    id: 4,
    name: "张*",
    role: "居家远程工作",
    story: "左手肢体残疾的张*，仅右手能勉强活动，曾难以找到合适工作。暖益科技帮助他获得人生第一份工作，仅凭一只手就能胜任。",
    image: "/case-zhang-remote-work.webp",
    fallbackImage: "/case-zhang-remote-work.jpg",
  },
];

const careNavItems = [
  { label: "求职案例", href: "#care-cases" },
  { label: "业务简介", href: "#care-services" },
  { label: "联系我们", href: "#care-contact" },
];

const heroSlides = [
  { src: "/marketing-hero-commute.webp", fallbackSrc: "/marketing-hero-commute.jpg" },
  { src: "/marketing-hero-conversation.webp", fallbackSrc: "/marketing-hero-conversation.jpg" },
  { src: "/marketing-hero-urban-journey.webp", fallbackSrc: "/marketing-hero-urban-journey.jpg" },
];

function CareLogo({ tone }: { tone: "dark" | "light" }) {
  return (
    <a className={`text-xl font-black sm:text-2xl ${tone === "dark" ? "text-white" : "text-[#0B63F6]"}`} href="#care-home">
      暖益科技
    </a>
  );
}

function CareHeader({ compact = false, tone }: { compact?: boolean; tone: "dark" | "light" }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const navigationText = tone === "dark" ? "text-white/80 hover:text-white" : "text-[#46564F] hover:text-[#1F2F2A]";
  const mobileButton = tone === "dark" ? "bg-white/15 text-white backdrop-blur-sm" : "bg-[#EEF0F1] text-[#1F2F2A]";

  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className={`flex h-[72px] items-center px-5 sm:px-8 ${compact ? "mx-auto max-w-[760px] justify-between lg:max-w-none lg:justify-center lg:gap-9 lg:px-0" : "w-full justify-between lg:px-9"}`}>
        <CareLogo tone={tone} />
        <nav className={`hidden items-center ${compact ? "gap-6" : "gap-8"} lg:flex`}>
          {careNavItems.map((item) => (
            <a
              className={`text-sm font-bold transition-colors duration-200 ${navigationText}`}
              href={item.href}
              key={item.label}
            >
              {item.label}
            </a>
          ))}
          <div className="relative inline-flex">
            <button
              aria-expanded={loginOpen}
              className={`text-sm font-bold transition-colors duration-200 ${navigationText}`}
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
          className={`flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${mobileButton}`}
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
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroImageReadySource, setHeroImageReadySource] = useState("");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const preloadTimer = window.setTimeout(() => {
      const nextSlide = heroSlides[(activeSlide + 1) % heroSlides.length];
      new Image().src = nextSlide.src;
    }, 2500);

    return () => window.clearTimeout(preloadTimer);
  }, [activeSlide]);

  const activeHeroSlide = heroSlides[activeSlide];

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#0D1B19]" data-care-screen id="care-home">
      <CareHeader tone="dark" />
      <picture key={activeHeroSlide.src}>
        <source srcSet={activeHeroSlide.src} type="image/webp" />
        <img
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-center ${heroImageReadySource === activeHeroSlide.src ? "care-hero-slide opacity-100" : "opacity-0"}`}
          fetchPriority="high"
          onLoad={() => setHeroImageReadySource(activeHeroSlide.src)}
          src={activeHeroSlide.fallbackSrc}
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0D1B19]/48 via-[#0D1B19]/18 to-transparent" />
      <div className="relative min-h-[100svh]">
        <div className="absolute bottom-[20svh] left-0 w-full pl-[clamp(1.5rem,3vw,4rem)] pr-6">
          <h1 className="text-3xl font-black leading-[1.14] text-white sm:text-4xl md:whitespace-nowrap md:text-5xl lg:text-5xl xl:text-[3.5rem]">
            残障就业第一流量入口
          </h1>
        </div>
        <a
          aria-label="查看下一部分"
          className="absolute bottom-6 left-1/2 grid h-20 w-10 -translate-x-1/2 place-items-center text-white/45 transition-colors duration-200 hover:text-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          href="#care-cases"
          title="查看下一部分"
        >
          <svg aria-hidden="true" className="care-scroll-cue h-16 w-5" fill="none" viewBox="0 0 20 64">
            <path d="M10 0V54M5 49l5 5 5-5" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </a>
      </div>
    </section>
  );
}

function CareIntro() {
  return (
    <section className="bg-white px-5 py-20 sm:px-8 lg:px-10" data-care-screen id="care-enterprise">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <span className="care-dot-mark mb-8 block" />
          <h2 className="text-4xl font-black leading-[1.2] tracking-[-0.02em] text-[#1F2F2A] md:text-5xl">
            公益价值与专业服务
            <br />
            <span className="text-[#F46F45]">可以形成就业闭环</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-8 text-[#5A6A63]">
            暖益同时服务残障求职者与企业用工需求，让就业机会、专业支持与后续服务能够持续衔接。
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
    <section className="relative overflow-hidden bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:px-10" data-care-screen id="care-services">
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
          {platformCards.map((platform) => (
            <article
              className="relative overflow-hidden rounded-2xl bg-white p-7 shadow-[0_16px_34px_rgba(80,95,86,0.10)] md:col-span-3 md:grid md:grid-cols-[150px_1fr_0.85fr] md:gap-8 md:p-9"
              key={platform.title}
            >
              <div className="flex items-start justify-between md:block">
                <span className="text-5xl font-black text-[#E9EEEA]">{platform.number}</span>
                <span
                  className="mt-4 inline-flex rounded-sm px-3 py-1.5 text-sm font-black text-white"
                  style={{ backgroundColor: platform.color }}
                >
                  {platform.eyebrow}
                </span>
              </div>
              <div className="mt-7 md:mt-0">
                <h3 className="text-2xl font-black leading-tight text-[#1F2F2A]">{platform.title}</h3>
                <p className="mt-4 max-w-xl text-sm leading-7 text-[#5A6A63]">{platform.body}</p>
              </div>
              <ul className="mt-7 grid gap-3 border-t border-[#EEEAE1] pt-6 text-sm font-bold text-[#46564F] md:mt-0 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                {platform.points.map((point) => (
                  <li className="flex items-center gap-3" key={point}>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#64CFC8]" />
                    {point}
                  </li>
                ))}
              </ul>
              <span className="pointer-events-none absolute bottom-0 left-0 h-1 w-full" style={{ backgroundColor: platform.color }} />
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
  const [activeCase, setActiveCase] = useState(0);
  const [storyVisible, setStoryVisible] = useState(false);

  function changeCase(offset: number) {
    setActiveCase((current) => current + offset);
    setStoryVisible(false);
  }

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-white" data-care-screen id="care-cases">
      <CareHeader compact tone="light" />
      <div className="w-full pt-[72px]">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <h2 className="text-3xl font-black text-[#1F2F2A] md:text-4xl">求职案例</h2>
          <p className="mt-4 text-sm leading-6 text-[#5A6A63] sm:text-base">丰富职位库，需求精准匹配</p>
        </div>

        <div className="mt-12 overflow-hidden lg:mt-16">
          <div className={`care-case-track care-case-track-${activeCase} flex gap-4 transition-transform duration-700 ease-out`}>
            {caseCards.map((caseItem, index) => {
              const isActive = index === activeCase;
              const shouldLoadImage = Math.abs(index - activeCase) <= 1;

              return (
                <article
                  aria-expanded={isActive && storyVisible}
                  className="relative h-[520px] w-[88vw] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-[#D9DDDF] shadow-[0_16px_40px_rgba(31,47,42,0.12)] outline-none transition-shadow duration-300 hover:shadow-[0_20px_48px_rgba(31,47,42,0.16)] focus-visible:ring-2 focus-visible:ring-[#1F2F2A] focus-visible:ring-inset lg:w-[50vw]"
                  key={caseItem.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (isActive) {
                      setStoryVisible((current) => !current);
                    } else {
                      setActiveCase(index);
                      setStoryVisible(true);
                    }
                  }}
                  onFocus={() => {
                    setActiveCase(index);
                    setStoryVisible(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setStoryVisible((current) => !current);
                    }
                  }}
                  onMouseEnter={() => isActive && setStoryVisible(true)}
                  onMouseLeave={() => isActive && setStoryVisible(false)}
                >
                  {caseItem.image && shouldLoadImage ? (
                    <picture>
                      <source srcSet={caseItem.image} type="image/webp" />
                      <img
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        decoding="async"
                        loading="lazy"
                        src={caseItem.fallbackImage}
                      />
                    </picture>
                  ) : (
                    <div aria-label="案例图片待补充" className="absolute inset-0 bg-[#D9DDDF]" role="img" />
                  )}
                  <div className={`absolute inset-y-0 left-0 z-10 w-[68%] bg-[linear-gradient(90deg,rgba(248,249,248,0.94)_0%,rgba(248,249,248,0.94)_82%,rgba(248,249,248,0)_100%)] transition-[width] duration-500 sm:w-[58%] ${isActive && storyVisible ? "lg:w-[45%]" : "lg:w-[30%]"}`}>
                    <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 sm:left-10 sm:right-10 lg:left-12 lg:right-12">
                      <p className="text-3xl font-black text-[#1F2F2A] sm:text-4xl">{caseItem.name}</p>
                      <p className="mt-3 text-base text-[#5A6A63] sm:text-lg">{caseItem.role}</p>
                    </div>
                    <p className={`absolute left-8 right-8 top-[calc(50%+88px)] max-w-[340px] text-sm leading-7 text-[#46564F] transition-[opacity,transform] duration-300 sm:left-10 sm:right-10 sm:text-base sm:leading-8 lg:left-12 lg:right-12 ${isActive && storyVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
                      {caseItem.story}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="mt-7 flex justify-end gap-3 pr-6 sm:pr-9 lg:pr-12">
          <button
            aria-label="查看上一个案例"
            className="grid h-10 w-10 place-items-center border border-[#AAB4B0] text-[#1F2F2A] transition-colors duration-200 hover:bg-[#1F2F2A] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F2F2A] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#1F2F2A]"
            disabled={activeCase === 0}
            type="button"
            onClick={() => changeCase(-1)}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button
            aria-label="查看下一个案例"
            className="grid h-10 w-10 place-items-center border border-[#AAB4B0] text-[#1F2F2A] transition-colors duration-200 hover:bg-[#1F2F2A] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F2F2A] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#1F2F2A]"
            disabled={activeCase === caseCards.length - 1}
            type="button"
            onClick={() => changeCase(1)}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
          </button>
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
    <section className="relative overflow-hidden bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:px-10" data-care-screen id="care-contact">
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
                  <CareSelect label="有无残疾证" name="hasCertificate" options={["", "有", "无"]} />
                  <CareSelect label="是否本人求职" name="selfJobSeeking" options={["", "是", "否"]} required />
                  <CareSelect label="残障类别" name="disabilityType" options={["", "视力", "听力", "言语", "肢体", "智力", "精神", "多重"]} required />
                  <CareSelect label="残障等级" name="disabilityLevel" options={["", "一级", "二级", "三级", "四级"]} required />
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
        className="h-11 rounded-xl border border-[#E1DED6] bg-white px-4 text-sm font-bold text-[#1F2F2A] outline-none transition-colors duration-200 placeholder:text-[#B1B8B3] focus:border-[#F46F45] [&:user-invalid]:border-[#FF4D4F]"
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
        className="h-11 rounded-xl border border-[#E1DED6] bg-white px-4 text-sm font-bold text-[#1F2F2A] outline-none transition-colors duration-200 focus:border-[#F46F45] [&:user-invalid]:border-[#FF4D4F]"
        defaultValue=""
        name={name}
        required={required}
      >
        {options.map((option) => (
          option === "" ? (
            <option disabled hidden key={option} value="">
              请选择
            </option>
          ) : (
            <option key={option} value={option}>
              {option}
            </option>
          )
        ))}
      </select>
    </label>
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

  useEffect(() => {
    const screens = Array.from(document.querySelectorAll<HTMLElement>("[data-care-screen]"));
    let activeScreen = screens.reduce((closestIndex, screen, index) => {
      return Math.abs(screen.offsetTop - window.scrollY) < Math.abs(screens[closestIndex].offsetTop - window.scrollY) ? index : closestIndex;
    }, 0);
    let locked = false;
    let transitionFinished = false;
    let wheelDelta = 0;
    let touchStartY = 0;
    let resetWheelTimer: number | undefined;
    let unlockTimer: number | undefined;

    const scheduleUnlock = () => {
      if (!transitionFinished) {
        return;
      }

      window.clearTimeout(unlockTimer);
      unlockTimer = window.setTimeout(() => {
        locked = false;
      }, 180);
    };

    const nearestScreen = () => {
      return screens.reduce((closestIndex, screen, index) => {
        return Math.abs(screen.offsetTop - window.scrollY) < Math.abs(screens[closestIndex].offsetTop - window.scrollY) ? index : closestIndex;
      }, 0);
    };

    const moveScreen = (direction: -1 | 1) => {
      if (locked) {
        return;
      }

      const nextScreen = Math.min(Math.max(activeScreen + direction, 0), screens.length - 1);

      if (nextScreen === activeScreen) {
        return;
      }

      activeScreen = nextScreen;
      locked = true;
      transitionFinished = false;
      wheelDelta = 0;
      screens[activeScreen].scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        transitionFinished = true;
        scheduleUnlock();
      }, 700);
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();

      if (locked) {
        wheelDelta = 0;
        scheduleUnlock();
        return;
      }

      wheelDelta += event.deltaY;
      window.clearTimeout(resetWheelTimer);
      window.clearTimeout(unlockTimer);
      resetWheelTimer = window.setTimeout(() => {
        wheelDelta = 0;
      }, 120);

      if (Math.abs(wheelDelta) < 48) {
        return;
      }

      moveScreen(wheelDelta > 0 ? 1 : -1);
      wheelDelta = 0;
    };

    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0].clientY;
    };

    const onTouchMove = (event: TouchEvent) => {
      event.preventDefault();
    };

    const onTouchEnd = (event: TouchEvent) => {
      const touchOffset = touchStartY - event.changedTouches[0].clientY;

      if (Math.abs(touchOffset) >= 48) {
        moveScreen(touchOffset > 0 ? 1 : -1);
      }
    };

    const onScroll = () => {
      if (!locked) {
        activeScreen = nearestScreen();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(resetWheelTimer);
      window.clearTimeout(unlockTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#FAFAF7] text-[#1F2F2A]">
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
