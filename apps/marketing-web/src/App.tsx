import { CSSProperties, RefObject, useEffect, useMemo, useRef, useState } from "react";

const HERO_IMAGE =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_113640_ccf3cf97-d447-425b-a134-d7b09fc743fc.png&w=1280&q=85";

const SECTION2_IMAGE =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114219_414dfe80-f15c-4e25-bf52-b13721f4bd88.png&w=1280&q=85";

const SECTION3_IMG1 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115253_c19ab167-8dd5-48b4-967d-b9f0d9d6e8fb.png&w=1280&q=85";

const SECTION3_IMG2 =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115237_fc519057-6e87-4abf-999a-9610b8b085b4.png&w=1280&q=85";

const SECTION3_BG =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114355_752ba9e6-0942-4abb-9047-5d9bb16632e9.png&w=1280&q=85";

const featureBars = ["企业招聘协同", "平台审核流转", "小程序求职体验"];

const services = [
  { name: "企业\n入驻", num: "01", active: true },
  { name: "岗位\n审核", num: "02", active: false },
  { name: "求职\n投递", num: "03", active: false },
  { name: "客服\n跟进", num: null, active: false },
];

const navLinks = ["首页", "业务", "入口", "公司", "联系"];

const CONTACT_INTENTS = {
  jobSeeker: "jobSeeker",
  employer: "employer",
} as const;

type MaskPosition = {
  x: number;
  y: number;
  sw: number;
  sh: number;
};

type ContactFormErrors = Partial<{
  jobSeekerName: string;
  jobSeekerPhone: string;
  employerCompanyName: string;
  employerContactName: string;
  employerRole: string;
  employerPhone: string;
}>;

type ContactFormState = {
  intent: string;
  jobSeeker: {
    name: string;
    phone: string;
  };
  employer: {
    companyName: string;
    contactName: string;
    role: string;
    phone: string;
  };
};

function createInitialContactFormState(): ContactFormState {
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

function isMainlandPhone(value: string) {
  return /^1[3-9]\d{9}$/.test(value.trim());
}

function validateContactForm(state: ContactFormState) {
  if (state.intent === CONTACT_INTENTS.jobSeeker) {
    const errors: ContactFormErrors = {};
    const name = state.jobSeeker.name.trim();
    const phone = state.jobSeeker.phone.trim();

    if (!name) {
      errors.jobSeekerName = "请填写联系姓名";
    }

    if (!isMainlandPhone(phone)) {
      errors.jobSeekerPhone = "请填写正确的手机号码";
    }

    if (Object.keys(errors).length > 0) {
      return { success: false, errors };
    }

    return {
      success: true,
      data: {
        intent: CONTACT_INTENTS.jobSeeker,
        name,
        phone,
      },
    };
  }

  const errors: ContactFormErrors = {};
  const companyName = state.employer.companyName.trim();
  const contactName = state.employer.contactName.trim();
  const role = state.employer.role.trim();
  const phone = state.employer.phone.trim();

  if (!companyName) {
    errors.employerCompanyName = "请填写企业全称";
  }

  if (!contactName) {
    errors.employerContactName = "请填写联系人";
  }

  if (!role) {
    errors.employerRole = "请填写职位";
  }

  if (!isMainlandPhone(phone)) {
    errors.employerPhone = "请填写正确的联系人电话号码";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      intent: CONTACT_INTENTS.employer,
      companyName,
      contactName,
      role,
      phone,
    },
  };
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function useImageWidth(src: string, sectionRef: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) {
      return;
    }

    const image = new Image();
    let naturalWidth = 0;
    let naturalHeight = 0;

    const update = () => {
      if (!naturalWidth || !naturalHeight) {
        return;
      }

      const sectionHeight = section.getBoundingClientRect().height;
      setWidth(naturalWidth * (sectionHeight / naturalHeight));
    };

    image.onload = () => {
      naturalWidth = image.naturalWidth;
      naturalHeight = image.naturalHeight;
      update();
    };
    image.src = src;

    const observer = new ResizeObserver(update);
    observer.observe(section);

    return () => observer.disconnect();
  }, [sectionRef, src]);

  return width;
}

function useMaskPositions(
  sectionRef: RefObject<HTMLElement | null>,
  cardRefs: RefObject<(HTMLDivElement | null)[]>,
) {
  const [positions, setPositions] = useState<MaskPosition[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) {
      return;
    }

    const update = () => {
      const sectionRect = section.getBoundingClientRect();
      setPositions(
        cardRefs.current.map((card) => {
          if (!card) {
            return { x: 0, y: 0, sw: sectionRect.width, sh: sectionRect.height };
          }

          const cardRect = card.getBoundingClientRect();
          return {
            x: cardRect.left - sectionRect.left,
            y: cardRect.top - sectionRect.top,
            sw: sectionRect.width,
            sh: sectionRect.height,
          };
        }),
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(section);
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [cardRefs, sectionRef]);

  return positions;
}

function useStaggeredReveal(count: number, threshold = 0.15) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [threshold]);

  const getAnimStyle = (index: number): CSSProperties => ({
    opacity: visible || index >= count ? 1 : 0,
    transform: visible || index >= count ? "translateY(0)" : "translateY(24px)",
    transition: `opacity 0.6s cubic-bezier(0.16,1,0.3,1) ${index * 120}ms, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${index * 120}ms`,
  });

  return { containerRef, getAnimStyle };
}

function setRefAt<T>(refs: RefObject<(T | null)[]>, index: number) {
  return (node: T | null) => {
    refs.current[index] = node;
  };
}

function mergeRefs<T>(...refs: Array<RefObject<T | null>>) {
  return (node: T | null) => {
    refs.forEach((ref) => {
      ref.current = node;
    });
  };
}

function MaskedCard({
  bgImage,
  position,
  imageWidth,
  focalX,
  className,
  children,
  cardRef,
  style,
}: {
  bgImage: string;
  position?: MaskPosition;
  imageWidth: number;
  focalX: number;
  className: string;
  children: React.ReactNode;
  cardRef: (node: HTMLDivElement | null) => void;
  style?: CSSProperties;
}) {
  const safePosition = position ?? { x: 0, y: 0, sw: 0, sh: 0 };
  const overflow = imageWidth > safePosition.sw ? imageWidth - safePosition.sw : 0;
  const focalOffset = overflow * focalX;

  return (
    <div
      ref={cardRef}
      className={className}
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: `auto ${safePosition.sh}px`,
        backgroundPosition: `${-(safePosition.x + focalOffset)}px ${-safePosition.y}px`,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
    >
      <div className="absolute inset-0 bg-white/10" aria-hidden="true" />
      {children}
    </div>
  );
}

function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let current = 0;
    const counter = window.setInterval(() => {
      current += 1;
      setCount(current);

      if (current >= 100) {
        window.clearInterval(counter);
        window.setTimeout(() => setExiting(true), 200);
        window.setTimeout(onComplete, 900);
      }
    }, 20);

    return () => window.clearInterval(counter);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-end justify-start bg-white transition-opacity duration-700 ${exiting ? "opacity-0" : "opacity-100"}`}
    >
      <div className="p-6 text-7xl font-bold leading-none tabular-nums text-black md:p-10 md:text-9xl">
        {count}
      </div>
    </div>
  );
}

function Navbar({ onContactClick }: { onContactClick: () => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const closeAndContact = () => {
    setOpen(false);
    onContactClick();
  };

  return (
    <>
      <nav className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between bg-white/80 px-4 py-2 backdrop-blur-md md:px-6 md:py-3">
        <a className="flex flex-col text-black" href="#home" onClick={() => setOpen(false)}>
          <span className="text-xl font-extrabold uppercase leading-none tracking-tight md:text-2xl">暖益</span>
          <span className="-mt-1.5 text-xl font-extrabold uppercase leading-none tracking-tight md:-mt-2 md:text-2xl">
            科技
          </span>
          <span className="mt-1.5 text-[8px] font-medium leading-none md:mt-2 md:text-[9px]">
            inclusive employment
          </span>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          <a
            className="rounded-full border border-black bg-white px-6 py-3 text-sm font-semibold text-black transition-colors duration-200 hover:bg-black hover:text-white"
            href="#services"
          >
            Menu
          </a>
          <button className="text-sm font-semibold text-black" type="button" onClick={onContactClick}>
            联系客服
          </button>
        </div>

        <button
          aria-label={open ? "关闭菜单" : "打开菜单"}
          className="relative flex h-10 w-10 items-center justify-center md:hidden"
          type="button"
          onClick={() => setOpen((current) => !current)}
        >
          <span
            className={`absolute h-0.5 w-6 rounded-full bg-black transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "translate-y-0 rotate-45" : "-translate-y-2"}`}
          />
          <span
            className={`absolute h-0.5 w-6 rounded-full bg-black transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"}`}
          />
          <span
            className={`absolute h-0.5 w-6 rounded-full bg-black transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "translate-y-0 -rotate-45" : "translate-y-2"}`}
          />
        </button>
      </nav>

      <div className={`fixed inset-0 z-40 md:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}>
        <button
          aria-label="关闭菜单"
          className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          type="button"
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex h-full flex-col justify-center gap-1 px-8">
            {navLinks.map((item, index) => (
              <a
                className={`text-4xl font-bold text-black transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] hover:text-neutral-500 ${open ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}`}
                href={index === 0 ? "#home" : index === 1 ? "#services" : index === 2 ? "#entry" : index === 3 ? "#company" : "#contact"}
                key={item}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${100 + index * 60}ms` : "0ms" }}
              >
                {item}
              </a>
            ))}

            <div
              className={`mt-8 border-t border-neutral-200 pt-8 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}`}
              style={{ transitionDelay: open ? "450ms" : "0ms" }}
            >
              <p className="mb-4 text-sm font-semibold text-black">包容招聘咨询</p>
              <button
                className="w-full rounded-full bg-black px-6 py-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-neutral-800"
                type="button"
                onClick={closeAndContact}
              >
                联系我们
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [formState, setFormState] = useState(createInitialContactFormState);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const title = useMemo(
    () => (formState.intent === CONTACT_INTENTS.jobSeeker ? "我要找工作" : "我要招员工"),
    [formState.intent],
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  const resetAndClose = () => {
    setErrors({});
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateContactForm(formState);

    if (!result.success) {
      setErrors(result.errors as ContactFormErrors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-3">
      <button aria-label="关闭联系表单" className="absolute inset-0 bg-black/30 backdrop-blur-sm" type="button" onClick={resetAndClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-xl bg-white p-5 text-black shadow-2xl md:rounded-2xl md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Nuanyi contact</p>
            <h2 className="text-3xl font-bold leading-none md:text-5xl">{title}</h2>
          </div>
          <button className="rounded-full border border-black px-4 py-2 text-sm font-semibold" type="button" onClick={resetAndClose}>
            关闭
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="联系意图">
          <button
            className={`rounded-full border px-4 py-3 text-sm font-semibold ${formState.intent === CONTACT_INTENTS.jobSeeker ? "border-black bg-black text-white" : "border-neutral-300 bg-white text-black"}`}
            type="button"
            onClick={() => {
              setFormState((current) => ({ ...current, intent: CONTACT_INTENTS.jobSeeker }));
              setErrors({});
              setSubmitted(false);
            }}
          >
            我要找工作
          </button>
          <button
            className={`rounded-full border px-4 py-3 text-sm font-semibold ${formState.intent === CONTACT_INTENTS.employer ? "border-black bg-black text-white" : "border-neutral-300 bg-white text-black"}`}
            type="button"
            onClick={() => {
              setFormState((current) => ({ ...current, intent: CONTACT_INTENTS.employer }));
              setErrors({});
              setSubmitted(false);
            }}
          >
            我要招员工
          </button>
        </div>

        <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          {formState.intent === CONTACT_INTENTS.jobSeeker ? (
            <>
              <label className="grid gap-2">
                <span className="text-sm font-semibold">联系姓名</span>
                <input
                  className="min-h-12 rounded-xl border border-neutral-300 px-4 outline-none focus:border-black"
                  placeholder="例如：张女士"
                  value={formState.jobSeeker.name}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      jobSeeker: { ...current.jobSeeker, name: event.target.value },
                    }))
                  }
                />
                {errors.jobSeekerName ? <em className="text-sm not-italic text-red-700">{errors.jobSeekerName}</em> : null}
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold">手机号码</span>
                <input
                  className="min-h-12 rounded-xl border border-neutral-300 px-4 outline-none focus:border-black"
                  inputMode="numeric"
                  placeholder="请输入 11 位手机号"
                  value={formState.jobSeeker.phone}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      jobSeeker: { ...current.jobSeeker, phone: event.target.value },
                    }))
                  }
                />
                {errors.jobSeekerPhone ? <em className="text-sm not-italic text-red-700">{errors.jobSeekerPhone}</em> : null}
              </label>
            </>
          ) : (
            <>
              <label className="grid gap-2 md:col-span-2">
                <span className="text-sm font-semibold">企业全称</span>
                <input
                  className="min-h-12 rounded-xl border border-neutral-300 px-4 outline-none focus:border-black"
                  placeholder="例如：杭州暖益科技有限公司"
                  value={formState.employer.companyName}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: { ...current.employer, companyName: event.target.value },
                    }))
                  }
                />
                {errors.employerCompanyName ? <em className="text-sm not-italic text-red-700">{errors.employerCompanyName}</em> : null}
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold">联系人</span>
                <input
                  className="min-h-12 rounded-xl border border-neutral-300 px-4 outline-none focus:border-black"
                  placeholder="例如：王女士"
                  value={formState.employer.contactName}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: { ...current.employer, contactName: event.target.value },
                    }))
                  }
                />
                {errors.employerContactName ? <em className="text-sm not-italic text-red-700">{errors.employerContactName}</em> : null}
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold">职位</span>
                <input
                  className="min-h-12 rounded-xl border border-neutral-300 px-4 outline-none focus:border-black"
                  placeholder="例如：招聘负责人"
                  value={formState.employer.role}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: { ...current.employer, role: event.target.value },
                    }))
                  }
                />
                {errors.employerRole ? <em className="text-sm not-italic text-red-700">{errors.employerRole}</em> : null}
              </label>
              <label className="grid gap-2 md:col-span-2">
                <span className="text-sm font-semibold">联系人电话号码</span>
                <input
                  className="min-h-12 rounded-xl border border-neutral-300 px-4 outline-none focus:border-black"
                  inputMode="numeric"
                  placeholder="请输入 11 位手机号"
                  value={formState.employer.phone}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      employer: { ...current.employer, phone: event.target.value },
                    }))
                  }
                />
                {errors.employerPhone ? <em className="text-sm not-italic text-red-700">{errors.employerPhone}</em> : null}
              </label>
            </>
          )}

          <div className="flex flex-wrap gap-2 md:col-span-2">
            <button className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-105" type="submit">
              提交信息
            </button>
            <button className="rounded-full border border-black px-6 py-3 text-sm font-semibold text-black" type="button" onClick={resetAndClose}>
              取消
            </button>
          </div>

          {submitted ? (
            <div className="rounded-xl bg-zinc-200 px-4 py-3 text-sm font-semibold text-black md:col-span-2" role="status">
              已收到你的联系信息，demo 场景中我们会在 1 个工作日内回访。
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`rotate-[-45deg] ${className}`} fill="none" height="14" viewBox="0 0 14 14" width="14">
      <path d="M1 7h12m0 0L8 2m5 5L8 12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);
  const isMobile = useIsMobile();

  const section1Ref = useRef<HTMLElement | null>(null);
  const section2Ref = useRef<HTMLElement | null>(null);
  const s1CardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const s2CardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const s1Reveal = useStaggeredReveal(4);
  const s2Reveal = useStaggeredReveal(4);
  const s3Reveal = useStaggeredReveal(4);
  const s1Positions = useMaskPositions(section1Ref, s1CardRefs);
  const s2Positions = useMaskPositions(section2Ref, s2CardRefs);
  const s1ImageWidth = useImageWidth(HERO_IMAGE, section1Ref);
  const s2ImageWidth = useImageWidth(SECTION2_IMAGE, section2Ref);
  const s1FocalX = isMobile ? 0.7 : 0.8;
  const s2FocalX = isMobile ? 0.65 : 0.8;

  return (
    <div className="bg-white">
      {showSplash ? <SplashScreen onComplete={() => setShowSplash(false)} /> : null}
      <Navbar onContactClick={() => setContactOpen(true)} />

      <section
        className="flex h-screen w-full flex-col gap-1.5 overflow-hidden px-3 pb-1.5 pt-24 md:gap-2 md:px-5 md:pb-2 md:pt-24"
        id="home"
        ref={mergeRefs(section1Ref, s1Reveal.containerRef)}
      >
        {featureBars.map((feature, index) => (
          <MaskedCard
            bgImage={HERO_IMAGE}
            cardRef={setRefAt(s1CardRefs, index)}
            className="relative h-14 w-full shrink-0 overflow-hidden rounded-xl md:h-20 md:rounded-2xl"
            focalX={s1FocalX}
            imageWidth={s1ImageWidth}
            key={feature}
            position={s1Positions[index]}
            style={s1Reveal.getAnimStyle(index)}
          >
            <span className="relative z-10 flex h-full items-center justify-center text-center text-lg font-bold text-black md:text-3xl">
              {feature}
            </span>
          </MaskedCard>
        ))}

        <MaskedCard
          bgImage={HERO_IMAGE}
          cardRef={setRefAt(s1CardRefs, 3)}
          className="relative min-h-0 w-full flex-1 overflow-hidden rounded-xl md:rounded-2xl"
          focalX={s1FocalX}
          imageWidth={s1ImageWidth}
          position={s1Positions[3]}
          style={s1Reveal.getAnimStyle(3)}
        >
          <p className="absolute left-4 top-4 z-10 max-w-[210px] text-xs font-semibold leading-4 text-black md:left-7 md:top-7 md:max-w-[320px] md:text-sm md:leading-5">
            为残障求职者、企业与平台提供可追踪的招聘协作
            <br />
            让包容就业从信息发布走向真实机会
          </p>

          <div className="absolute bottom-5 left-3 z-10 md:bottom-8 md:left-4">
            <span className="mb-1 block text-xs font-semibold text-black md:mb-2 md:text-sm">
              杭州暖益科技有限公司
            </span>
            <h1 className="text-[clamp(3rem,11vw,11rem)] font-bold leading-[0.79] tracking-tight text-black">
              暖益
              <br />
              就业
            </h1>
          </div>

          <button
            className="absolute bottom-6 right-4 z-10 text-xs font-semibold text-white transition-transform hover:scale-105 md:bottom-10 md:right-8 md:text-sm"
            type="button"
            onClick={() => setContactOpen(true)}
          >
            联系客服
          </button>
        </MaskedCard>
      </section>

      <section
        className="flex min-h-screen w-full flex-col gap-1.5 overflow-hidden px-3 pb-1.5 pt-1.5 md:h-screen md:gap-2 md:px-5 md:pb-2 md:pt-2"
        id="services"
        ref={mergeRefs(section2Ref, s2Reveal.containerRef)}
      >
        <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_auto_auto_auto] gap-1.5 md:grid-cols-2 md:grid-rows-[1fr_1fr_0.8fr] md:gap-2">
          <MaskedCard
            bgImage={SECTION2_IMAGE}
            cardRef={setRefAt(s2CardRefs, 0)}
            className="relative min-h-[160px] overflow-hidden rounded-xl md:min-h-0 md:rounded-2xl"
            focalX={s2FocalX}
            imageWidth={s2ImageWidth}
            position={s2Positions[0]}
            style={s2Reveal.getAnimStyle(0)}
          >
            <h2 className="absolute left-5 top-4 z-10 text-2xl font-bold text-white md:left-7 md:top-6 md:text-3xl md:text-black">
              服务闭环
            </h2>
            <p className="absolute bottom-4 left-5 z-10 text-xs font-semibold text-white md:bottom-6 md:left-7 md:text-sm md:text-black">
              企业、平台、求职者三端联动
            </p>
          </MaskedCard>

          <MaskedCard
            bgImage={SECTION2_IMAGE}
            cardRef={setRefAt(s2CardRefs, 1)}
            className="relative min-h-[200px] overflow-hidden rounded-xl md:row-span-2 md:min-h-0 md:rounded-2xl"
            focalX={s2FocalX}
            imageWidth={s2ImageWidth}
            position={s2Positions[1]}
            style={s2Reveal.getAnimStyle(1)}
          >
            <p className="absolute bottom-16 left-5 z-10 text-xs font-semibold leading-4 text-white md:bottom-20 md:left-7 md:text-sm md:leading-5">
              企业发布岗位，平台完成审核，
              <br />
              求职者在小程序查看进度与反馈。
            </p>
            <a
              className="absolute bottom-4 right-4 z-10 rounded-full bg-white px-5 py-3 text-base font-bold text-black transition-transform hover:scale-105 md:bottom-6 md:right-6 md:px-8 md:py-5 md:text-xl"
              href="http://localhost:3000/login"
            >
              企业端
            </a>
          </MaskedCard>

          <MaskedCard
            bgImage={SECTION2_IMAGE}
            cardRef={setRefAt(s2CardRefs, 2)}
            className="relative min-h-[160px] overflow-hidden rounded-xl md:min-h-0 md:rounded-2xl"
            focalX={s2FocalX}
            imageWidth={s2ImageWidth}
            position={s2Positions[2]}
            style={s2Reveal.getAnimStyle(2)}
          >
            <h2 className="absolute left-5 top-4 z-10 text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] text-white md:left-7 md:top-6 md:text-black">
              包容
              <br />
              招聘
            </h2>
          </MaskedCard>

          <MaskedCard
            bgImage={SECTION2_IMAGE}
            cardRef={setRefAt(s2CardRefs, 3)}
            className="relative col-span-1 min-h-[200px] overflow-hidden rounded-xl md:col-span-2 md:min-h-0 md:rounded-2xl"
            focalX={s2FocalX}
            imageWidth={s2ImageWidth}
            position={s2Positions[3]}
            style={s2Reveal.getAnimStyle(3)}
          >
            <div className="absolute inset-0 z-10 flex flex-wrap gap-1.5 p-2 md:flex-nowrap md:gap-2 md:p-3">
              {services.map((svc) => (
                <div
                  className={`flex min-w-[calc(50%-4px)] flex-1 flex-col justify-between rounded-xl p-3 backdrop-blur-xl md:min-w-0 md:rounded-2xl md:p-5 ${svc.active ? "bg-white/90" : "bg-white/20"}`}
                  key={svc.name}
                >
                  <h3 className={`whitespace-pre-line text-xl font-bold leading-[1.05] md:text-4xl ${svc.active ? "text-black" : "text-white"}`}>
                    {svc.name}
                  </h3>
                  {svc.num ? (
                    <span
                      className={`flex h-8 w-8 items-center justify-center self-end rounded-full border text-xs font-semibold md:h-12 md:w-12 md:text-sm ${svc.active ? "border-black text-black" : "border-white text-white"}`}
                    >
                      {svc.num}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </MaskedCard>
        </div>
      </section>

      <section
        className="flex min-h-screen w-full flex-col gap-1.5 overflow-hidden px-3 pb-1.5 pt-1.5 md:h-screen md:gap-2 md:px-5 md:pb-2 md:pt-2"
        id="entry"
        ref={s3Reveal.containerRef}
      >
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-1.5 md:grid-cols-2 md:gap-2">
          <div className="flex flex-col gap-1.5 md:gap-2">
            <div
              className="flex min-h-[180px] flex-[1.2] flex-col justify-between rounded-xl bg-stone-50 p-5 md:min-h-0 md:rounded-2xl md:p-7"
              style={s3Reveal.getAnimStyle(0)}
            >
              <h2 className="text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.95] text-black">
                快捷
                <br />
                入口
              </h2>
              <p className="text-xs font-semibold text-black md:text-sm">企业端、平台端与小程序占位</p>
            </div>

            <div className="flex min-h-[140px] flex-1 gap-1.5 md:min-h-0 md:gap-2" style={s3Reveal.getAnimStyle(1)}>
              <a className="relative flex-1 overflow-hidden rounded-xl text-white md:rounded-2xl" href="http://localhost:3000/login">
                <img alt="企业招聘入口" className="h-full w-full object-cover" src={SECTION3_IMG1} />
                <span className="absolute left-4 top-4 text-sm font-semibold">Enterprise</span>
                <strong className="absolute bottom-4 left-4 text-2xl font-bold leading-none md:text-4xl">企业端登录</strong>
              </a>
              <a className="relative flex-1 overflow-hidden rounded-xl text-white md:rounded-2xl" href="http://localhost:3001/login">
                <img alt="平台审核入口" className="h-full w-full object-cover" src={SECTION3_IMG2} />
                <span className="absolute left-4 top-4 text-sm font-semibold">Platform</span>
                <strong className="absolute bottom-4 left-4 text-2xl font-bold leading-none md:text-4xl">平台端登录</strong>
              </a>
            </div>

            <div
              className="flex min-h-[160px] flex-[0.8] items-end justify-between rounded-xl bg-zinc-200 p-5 md:min-h-0 md:rounded-2xl md:p-7"
              id="contact"
              style={s3Reveal.getAnimStyle(2)}
            >
              <div>
                <p className="mb-2 text-xs font-semibold text-black md:mb-3 md:text-sm">Mini Program</p>
                <h3 className="text-xl font-bold leading-6 text-black md:text-3xl md:leading-8">
                  微信扫码
                  <br />
                  小程序
                  <br />
                  即将开放
                </h3>
              </div>
              <button
                className="rounded-full bg-white px-5 py-3 text-base font-bold text-black transition-transform hover:scale-105 md:px-8 md:py-5 md:text-xl"
                type="button"
                onClick={() => setContactOpen(true)}
              >
                联系
              </button>
            </div>
          </div>

          <div
            className="relative min-h-[350px] overflow-hidden rounded-xl md:min-h-0 md:rounded-2xl"
            id="company"
            style={s3Reveal.getAnimStyle(3)}
          >
            <img alt="包容招聘协同场景" className="h-full w-full object-cover" src={SECTION3_BG} />
            <div className="absolute bottom-3 left-3 right-3 flex gap-1.5 md:bottom-5 md:left-5 md:right-5 md:gap-2">
              <div className="flex h-36 flex-1 flex-col justify-between rounded-xl bg-white p-3 md:h-52 md:rounded-2xl md:p-5">
                <h4 className="text-lg font-bold leading-5 text-black md:text-2xl md:leading-7">
                  平台审核
                  <br />
                  代录留痕
                  <br />
                  风控协同
                </h4>
                <span className="flex h-9 w-9 items-center justify-center self-end rounded-full border border-black md:h-12 md:w-12">
                  <ArrowIcon />
                </span>
              </div>
              <div className="flex h-36 flex-1 flex-col justify-between rounded-xl bg-white/20 p-3 backdrop-blur-xl md:h-52 md:rounded-2xl md:p-5">
                <h4 className="text-lg font-bold leading-5 text-white md:text-2xl md:leading-7">
                  求职进度
                  <br />
                  简历维护
                  <br />
                  面试反馈
                </h4>
                <span className="flex h-9 w-9 items-center justify-center self-end rounded-full border border-white md:h-12 md:w-12">
                  <ArrowIcon className="text-white" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
