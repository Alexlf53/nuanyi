import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a.mp4";
const LIQUID_VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260703_053131_1ec3dd1c-d627-44fb-ab20-6e1fce41b0d5.mp4";

const navItems = ["首页", "业务", "企业服务", "平台服务", "求职服务", "案例"];

const navTargets: Record<string, string> = {
  首页: "#home",
  业务: "#services",
  企业服务: "#enterprise",
  平台服务: "#platform",
  求职服务: "#miniapp",
  案例: "#cases",
};

const loginLinks = [
  { label: "小程序", href: "#miniapp", external: false },
  { label: "企业端", href: "http://127.0.0.1:3002", external: true },
  { label: "平台端", href: "http://127.0.0.1:3003", external: true },
];

const liquidNavItems = [
  { label: "业务", href: "#services", children: ["企业服务", "平台审核", "小程序投递"] },
  { label: "方案", href: "#cases", children: ["残障用工", "灵活任务", "客服跟进"] },
  { label: "公司", href: "#contact", children: ["暖益科技", "服务入口", "联系我们"] },
  { label: "案例", href: "#cases", children: [] },
];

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

type ShinyTextProps = {
  children: string;
};

function ShinyText({ children }: ShinyTextProps) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["200% 50%", "-200% 50%"] }}
      className="inline-block text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(100deg, #64CEFB 0%, #64CEFB 35%, #ffffff 50%, #64CEFB 65%, #64CEFB 100%)",
        backgroundSize: "220% 100%",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
      transition={{
        duration: 3,
        ease: "linear",
        repeat: Infinity,
      }}
    >
      {children}
    </motion.span>
  );
}

function Logo() {
  return (
    <a className="flex items-center gap-3 text-white transition-opacity duration-300 hover:opacity-80" href="#home">
      <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white">
        <span className="h-3.5 w-3.5 rounded-full bg-white" />
      </span>
      <span className="text-lg font-semibold tracking-tight">暖益科技</span>
    </a>
  );
}

function HamburgerButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      aria-label={open ? "Close menu" : "Open menu"}
      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors duration-300 hover:border-white/60 lg:hidden"
      type="button"
      onClick={onClick}
    >
      <span
        className={`absolute h-0.5 w-5 rounded-full bg-white transition-all duration-300 ${open ? "translate-y-0 rotate-45" : "-translate-y-1.5"}`}
      />
      <span
        className={`absolute h-0.5 w-5 rounded-full bg-white transition-all duration-300 ${open ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"}`}
      />
      <span
        className={`absolute h-0.5 w-5 rounded-full bg-white transition-all duration-300 ${open ? "translate-y-0 -rotate-45" : "translate-y-1.5"}`}
      />
    </button>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <header className="relative z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 rounded-full border border-gray-700 bg-black/20 px-2 py-2 backdrop-blur-md lg:flex">
          {navItems.map((item) => (
            <a
              className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition-colors duration-300 hover:text-white"
              href={navTargets[item]}
              key={item}
            >
              {item}
            </a>
          ))}
          <div className="relative">
            <button
              aria-expanded={loginOpen}
              className="group flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/80 transition-colors duration-300 hover:text-white"
              type="button"
              onClick={() => setLoginOpen((current) => !current)}
            >
              登录
              <ArrowRight
                className={`h-4 w-4 transition-transform duration-300 ${loginOpen ? "rotate-90" : "group-hover:translate-x-1"}`}
              />
            </button>
            <div
              className={`absolute right-0 top-12 min-w-max rounded-2xl border border-white/10 bg-black/85 p-2 shadow-xl shadow-black/30 backdrop-blur-xl transition-all duration-200 ${
                loginOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
              }`}
            >
              {loginLinks.map((link) => (
                <a
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-white/75 transition-colors duration-200 hover:bg-white/10 hover:text-white"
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

        <HamburgerButton open={open} onClick={() => setOpen((current) => !current)} />
      </div>

      <div
        className={`absolute left-5 right-5 top-20 z-30 rounded-3xl border border-gray-700 bg-black/85 p-4 backdrop-blur-xl transition-all duration-300 sm:left-6 sm:right-6 lg:hidden ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <nav className="grid gap-1">
          {navItems.map((item) => (
            <a
              className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-white/80 transition-colors duration-300 hover:bg-white/10 hover:text-white"
              href={navTargets[item]}
              key={item}
              onClick={() => setOpen(false)}
            >
              {item}
            </a>
          ))}
          <div className="mt-3 border-t border-white/10 pt-3">
            <p className="px-4 pb-2 text-xs font-semibold text-white/45">登录</p>
            {loginLinks.map((link) => (
              <a
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-white/80 transition-colors duration-300 hover:bg-white/10 hover:text-white"
                href={link.href}
                key={link.label}
                rel={link.external ? "noreferrer" : undefined}
                target={link.external ? "_blank" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}

function LiquidLogo() {
  return (
    <a className="flex items-center gap-3 text-white" href="/liquid">
      <svg aria-hidden="true" className="h-7 w-7" fill="none" viewBox="0 0 28 28">
        <path d="M14 2.5 25.5 14 14 25.5 2.5 14 14 2.5Z" fill="white" opacity="0.9" />
        <path d="M14 7.5 20.5 14 14 20.5 7.5 14 14 7.5Z" fill="white" opacity="0.5" />
      </svg>
      <span className="text-lg font-medium tracking-tight sm:text-xl">暖益科技</span>
    </a>
  );
}

function LiquidNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  return (
    <header className="relative z-20 w-full px-5 py-4 sm:px-6 sm:py-5 md:px-12 lg:px-16">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <LiquidLogo />

        <nav className="hidden items-center gap-8 lg:flex">
          {liquidNavItems.map((item) => (
            <div
              className="relative"
              key={item.label}
              onMouseEnter={() => setActiveMenu(item.label)}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <a
                className="flex items-center gap-1.5 text-sm font-medium text-white/90 transition-colors duration-200 hover:text-white"
                href={item.href}
              >
                {item.label}
                {item.children.length > 0 ? (
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${activeMenu === item.label ? "rotate-180" : ""}`}
                  />
                ) : null}
              </a>

              {item.children.length > 0 && activeMenu === item.label ? (
                <div className="liquid-glass !absolute left-0 top-full z-30 mt-3 min-w-[160px] rounded-xl px-2 py-3 shadow-xl animate-dropdown">
                  {item.children.map((child) => (
                    <a
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition-colors duration-200 hover:bg-white/5 hover:text-white"
                      href={item.href}
                      key={child}
                    >
                      {child}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <div
            className="relative"
            onMouseEnter={() => setActiveMenu("登录")}
            onMouseLeave={() => setActiveMenu(null)}
          >
            <button className="flex items-center gap-1.5 text-sm font-medium text-white/90 transition-colors duration-200 hover:text-white" type="button">
              登录
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${activeMenu === "登录" ? "rotate-180" : ""}`}
              />
            </button>
            {activeMenu === "登录" ? (
              <div className="liquid-glass !absolute right-0 top-full z-30 mt-3 min-w-[108px] rounded-xl px-2 py-3 shadow-xl animate-dropdown">
                {loginLinks.map((link) => (
                  <a
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition-colors duration-200 hover:bg-white/5 hover:text-white"
                    href={link.href}
                    key={link.label}
                    rel={link.external ? "noreferrer" : undefined}
                    target={link.external ? "_blank" : undefined}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <a className="liquid-glass rounded-full px-5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-white/10" href="/">
            查看原版
          </a>
        </div>

        <button
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "关闭菜单" : "打开菜单"}
          className="relative flex h-10 w-10 items-center justify-center text-white lg:hidden"
          type="button"
          onClick={() => setMobileOpen((current) => !current)}
        >
          <Menu className={`absolute h-6 w-6 transition-all duration-300 ${mobileOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
          <X className={`absolute h-6 w-6 transition-all duration-300 ${mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`} />
        </button>
      </div>

      <div
        className={`absolute left-5 right-5 top-[72px] z-30 rounded-2xl bg-[#2C221C]/95 p-6 shadow-2xl backdrop-blur-xl transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] sm:left-6 sm:right-6 md:left-12 md:right-12 lg:hidden ${
          mobileOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-4 opacity-0"
        }`}
      >
        <nav className="grid gap-5">
          {liquidNavItems.map((item) => (
            <div key={item.label}>
              <a className="text-base font-medium text-white" href={item.href} onClick={() => setMobileOpen(false)}>
                {item.label}
              </a>
              {item.children.length > 0 ? (
                <div className="mt-2 grid gap-2 pl-4">
                  {item.children.map((child) => (
                    <a className="text-sm font-medium text-white/65" href={item.href} key={child} onClick={() => setMobileOpen(false)}>
                      {child}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          ))}

          <div className="border-t border-white/15 pt-5">
            <p className="mb-3 text-xs font-semibold text-white/45">登录</p>
            <div className="grid gap-2">
              {loginLinks.map((link) => (
                <a
                  className="text-sm font-medium text-white/80"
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
            <a className="liquid-glass mt-5 inline-flex rounded-full px-5 py-2 text-sm font-medium text-white" href="/" onClick={() => setMobileOpen(false)}>
              查看原版
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}

function LiquidVariant() {
  return (
    <main className="font-helvetica-now min-h-screen bg-black text-white">
      <section className="relative flex h-screen w-full flex-col overflow-hidden">
        <video
          autoPlay
          className="absolute inset-0 h-full w-full object-cover"
          loop
          muted
          playsInline
          src={LIQUID_VIDEO_URL}
        />
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/5 to-black/35" />

        <LiquidNavbar />

        <div className="relative z-10 flex flex-1 items-start justify-center px-5 pt-16 sm:px-6 sm:pt-20 md:px-12 md:pt-24 lg:px-16">
          <div className="max-w-3xl text-center">
            <p className="mb-5 text-xs font-medium tracking-[0.2em] text-white/80 md:text-sm">
              服务残障就业与包容招聘
            </p>
            <h1 className="text-3xl leading-[1.05] tracking-[-0.02em] text-white sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
              让招聘
              <br />
              真实可达 <span className="text-white/60">让匹配</span>
              <br />
              <span className="text-white/60">更有回音</span>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-white/80 sm:mt-8 sm:text-base md:text-lg">
              企业端、平台端、微信小程序，一起服务残障就业。岗位、投递、跟进，都留在暖益。
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
              <a
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition-colors duration-200 hover:bg-white/90 sm:px-6 sm:py-3"
                href="#services"
              >
                开始了解
              </a>
              <a
                className="liquid-glass rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10 sm:px-6 sm:py-3"
                href="#cases"
              >
                查看案例
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-black px-5 py-20 sm:px-6 md:px-12 lg:px-16" id="services">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          {businessCards.map((card) => (
            <article className="liquid-glass rounded-2xl p-6" id={card.id} key={card.title}>
              <p className="text-xs font-semibold text-white/45">{card.eyebrow}</p>
              <h2 className="mt-8 text-2xl font-medium leading-tight text-white">{card.title}</h2>
              <p className="mt-5 text-sm leading-7 text-white/65">{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-black px-5 pb-24 sm:px-6 md:px-12 lg:px-16" id="cases">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-4 text-xs font-semibold text-white/45">场景案例</p>
            <h2 className="text-4xl font-medium leading-none tracking-[-0.02em] text-white md:text-6xl">
              残障用工
              <br />
              <span className="text-white/60">匹配更加精准</span>
            </h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {caseCards.map((caseItem) => (
              <article className="liquid-glass grid overflow-hidden rounded-2xl md:grid-cols-[0.95fr_1fr]" key={caseItem.title}>
                <div className="h-56 md:h-full">
                  <img alt={caseItem.title} className="h-full w-full object-cover opacity-90" src={caseItem.image} />
                </div>
                <div className="p-6">
                  <p className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/65">
                    {caseItem.tag}
                  </p>
                  <h3 className="mt-8 text-2xl font-medium text-white">{caseItem.title}</h3>
                  <p className="mt-5 text-sm leading-7 text-white/65">{caseItem.body}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="liquid-glass mt-4 rounded-2xl p-6" id="contact">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <h3 className="text-2xl font-medium text-white">把岗位和反馈都留住</h3>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
                  岗位、投递、跟进，都留在暖益。下一次匹配，不用从头问起。
                </p>
              </div>
              <a
                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition-colors duration-200 hover:bg-white/90 sm:px-6 sm:py-3"
                href="mailto:hello@nuanyi.example"
              >
                联系暖益客服
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function CareLogo() {
  return (
    <a className="flex items-center gap-3" href="/care">
      <span className="grid h-8 w-8 grid-cols-3 gap-0.5" aria-hidden="true">
        {["#7CC7C0", "#F19A63", "#A6C84C", "#E9C84E", "#A98BD2", "#75B7E8", "#F2B3B0", "#8EC66F", "#63BFB8"].map(
          (color) => (
            <span className="h-1.5 w-1.5 rounded-full" key={color} style={{ backgroundColor: color }} />
          ),
        )}
      </span>
      <span>
        <span className="block text-sm font-bold tracking-[0.18em] text-[#2F4946]">暖益科技</span>
        <span className="block text-[10px] font-semibold text-[#8A9A88]">包容招聘服务</span>
      </span>
    </a>
  );
}

function CareLoginDropdown() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        aria-expanded={open}
        className="inline-flex items-center rounded-full bg-[#8DBE43] px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(141,190,67,0.24)] transition-colors duration-200 hover:bg-[#7EA93E]"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        登录
      </button>
      <div
        className={`absolute right-0 top-12 z-30 min-w-[112px] rounded-2xl bg-white p-2 shadow-[0_18px_40px_rgba(73,92,80,0.16)] ring-1 ring-[#E7E1D7] transition-all duration-200 ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        {loginLinks.map((link) => (
          <a
            className="block rounded-xl px-3 py-2 text-sm font-bold text-[#4B625D] transition-colors duration-200 hover:bg-[#F4F1EA] hover:text-[#2F4946]"
            href={link.href}
            key={link.label}
            rel={link.external ? "noreferrer" : undefined}
            target={link.external ? "_blank" : undefined}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function CareNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    { label: "首页", href: "#care-home" },
    { label: "业务", href: "#care-services" },
    { label: "案例", href: "#care-cases" },
    { label: "联系", href: "#care-contact" },
  ];

  return (
    <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
      <CareLogo />
      <nav className="hidden items-center gap-9 lg:flex">
        {nav.map((item) => (
          <a
            className="text-sm font-bold text-[#4B625D] transition-colors duration-200 hover:text-[#E7834B]"
            href={item.href}
            key={item.label}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div className="hidden items-center gap-3 lg:flex">
        <a
          className="rounded-full border border-[#E7E1D7] bg-white px-5 py-2.5 text-sm font-bold text-[#4B625D] transition-colors duration-200 hover:bg-[#F4F1EA]"
          href="/"
        >
          原版
        </a>
        <CareLoginDropdown />
      </div>
      <button
        aria-expanded={mobileOpen}
        aria-label={mobileOpen ? "关闭菜单" : "打开菜单"}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F1EA] text-[#2F4946] lg:hidden"
        type="button"
        onClick={() => setMobileOpen((current) => !current)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      <div
        className={`absolute left-5 right-5 top-20 rounded-3xl bg-white p-5 shadow-[0_18px_40px_rgba(73,92,80,0.16)] ring-1 ring-[#E7E1D7] transition-all duration-200 lg:hidden ${
          mobileOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <div className="grid gap-2">
          {nav.map((item) => (
            <a
              className="rounded-2xl px-4 py-3 text-sm font-bold text-[#4B625D] hover:bg-[#F4F1EA]"
              href={item.href}
              key={item.label}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <div className="mt-3 border-t border-[#E7E1D7] pt-3">
            {loginLinks.map((link) => (
              <a
                className="block rounded-2xl px-4 py-3 text-sm font-bold text-[#4B625D] hover:bg-[#F4F1EA]"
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

function CareHeroIllustration() {
  return (
    <svg className="h-full w-full" role="img" viewBox="0 0 720 540" aria-label="暖益包容招聘插图">
      <defs>
        <linearGradient id="careHeroBg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#F8FCF4" />
          <stop offset="100%" stopColor="#DDF1E9" />
        </linearGradient>
      </defs>
      <rect width="720" height="540" rx="32" fill="url(#careHeroBg)" />
      <circle cx="558" cy="116" r="72" fill="#B9DDD5" opacity="0.7" />
      <circle cx="132" cy="426" r="52" fill="#F7CCB4" opacity="0.75" />
      <path d="M84 184c96-64 178-70 246-18 68 53 142 56 222 8 41-25 74-23 100 6v254H84V184Z" fill="#E9F4DE" />
      <path d="M426 210c40-8 76 17 83 57l18 105H391l16-105c4-29 8-49 19-57Z" fill="#7CC7C0" />
      <circle cx="454" cy="160" r="42" fill="#F6C7A7" />
      <path d="M419 151c15-42 75-47 94-3-14-3-26-10-36-22-14 19-33 26-58 25Z" fill="#3F5652" />
      <path d="M224 238c44 0 80 36 80 80s-36 80-80 80-80-36-80-80 36-80 80-80Z" fill="#FFFFFF" />
      <path d="M221 275h58v36h-58z" fill="#75B7E8" />
      <path d="M195 310h108v18H195z" fill="#2F4946" />
      <circle cx="205" cy="360" r="43" fill="none" stroke="#2F4946" strokeWidth="16" />
      <circle cx="302" cy="360" r="43" fill="none" stroke="#2F4946" strokeWidth="16" />
      <path d="M300 286c55 8 94 35 116 82" stroke="#E7834B" strokeLinecap="round" strokeWidth="18" />
      <path d="M444 266c-22 33-58 56-108 68" stroke="#F6C7A7" strokeLinecap="round" strokeWidth="24" />
      <circle cx="466" cy="386" r="58" fill="#FFFFFF" />
      <path d="M435 387h62M466 356v62" stroke="#8DBE43" strokeLinecap="round" strokeWidth="14" />
      {[
        { cx: 106, cy: 92, fill: "#E7834B" },
        { cx: 142, cy: 86, fill: "#8DBE43" },
        { cx: 122, cy: 122, fill: "#75B7E8" },
        { cx: 594, cy: 392, fill: "#A98BD2" },
        { cx: 626, cy: 424, fill: "#E9C84E" },
        { cx: 586, cy: 448, fill: "#7CC7C0" },
      ].map((dot) => (
        <circle cx={dot.cx} cy={dot.cy} fill={dot.fill} key={`${dot.cx}-${dot.cy}`} r="9" />
      ))}
    </svg>
  );
}

function CareCaseIllustration({ index }: { index: number }) {
  const palettes = [
    ["#DDF1E9", "#7CC7C0", "#E7834B"],
    ["#F7E7DA", "#F19A63", "#8DBE43"],
    ["#EAF1D7", "#A6C84C", "#75B7E8"],
    ["#EFE8F6", "#A98BD2", "#E9C84E"],
  ];
  const palette = palettes[index % palettes.length];

  return (
    <svg className="h-full w-full" role="img" viewBox="0 0 320 240" aria-label="暖益案例插图">
      <rect width="320" height="240" rx="28" fill={palette[0]} />
      <circle cx="244" cy="58" r="34" fill={palette[2]} opacity="0.38" />
      <circle cx="82" cy="176" r="44" fill="#FFFFFF" opacity="0.72" />
      <rect x="88" y="74" width="144" height="86" rx="18" fill="#FFFFFF" />
      <path d="M110 103h100M110 128h66" stroke={palette[1]} strokeLinecap="round" strokeWidth="12" />
      <circle cx="96" cy="104" r="18" fill={palette[2]} />
      <circle cx="222" cy="154" r="28" fill={palette[1]} />
      <path d="M211 154h22M222 143v22" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="7" />
    </svg>
  );
}

function CareVariant() {
  return (
    <main className="min-h-screen bg-[#FBFAF5] font-sans text-[#2F4946]">
      <section className="relative overflow-hidden" id="care-home">
        <div className="absolute left-0 top-0 h-[520px] w-[62%] rounded-br-[80px] bg-[#EEF6E8]" />
        <div className="absolute right-12 top-36 hidden h-28 w-28 rounded-full bg-[#B9DDD5] opacity-70 lg:block" />
        <CareNav />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:px-10 lg:pb-28 lg:pt-12">
          <div className="z-10">
            <p className="mb-5 inline-flex rounded-full bg-[#FFF0E4] px-4 py-2 text-xs font-bold text-[#E7834B]">
              服务残障就业与包容招聘
            </p>
            <h1 className="text-[clamp(3.2rem,8vw,6rem)] font-black leading-[0.98] tracking-[-0.03em] text-[#2F4946]">
              让招聘
              <br />
              真实可达
            </h1>
            <p className="mt-7 max-w-lg text-base leading-8 text-[#5E716D]">
              企业端、平台端、微信小程序，一起服务残障就业。岗位、投递、跟进，都留在暖益。
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                className="rounded-full bg-[#E7834B] px-6 py-3 text-sm font-bold text-white shadow-[0_14px_30px_rgba(231,131,75,0.25)] transition-colors duration-200 hover:bg-[#D9753E]"
                href="#care-contact"
              >
                联系暖益客服
              </a>
              <a
                className="rounded-full border border-[#D9E4D7] bg-white px-6 py-3 text-sm font-bold text-[#4B625D] transition-colors duration-200 hover:bg-[#F4F1EA]"
                href="#care-services"
              >
                了解业务
              </a>
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[2rem] bg-white p-3 shadow-[0_24px_70px_rgba(73,92,80,0.12)]">
            <CareHeroIllustration />
            <div className="absolute bottom-8 right-8 rounded-full bg-[#7CC7C0] px-5 py-4 text-sm font-bold leading-5 text-white shadow-[0_12px_26px_rgba(124,199,192,0.3)]">
              三端协同
              <br />
              招聘闭环
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 lg:px-10" id="care-services">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:items-end">
            <div>
              <span className="care-dot-mark mb-7 block" />
              <h2 className="text-4xl font-black leading-[1.12] tracking-[-0.02em] text-[#2F4946] md:text-6xl">
                招聘这件事
                <br />
                不能只停在发岗位
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-8 text-[#5E716D] md:text-base">
              企业要招人，平台要审核，求职者要等反馈
              <br />
              暖益把这些动作放在同一条线上，少一点来回问，多一点确定的下一步
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {businessCards.map((card, index) => (
              <article
                className="relative overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-[0_18px_45px_rgba(73,92,80,0.09)] ring-1 ring-[#ECE6DA]"
                id={`care-${card.id}`}
                key={card.title}
              >
                <div className="mb-7 h-36 overflow-hidden rounded-[1.25rem]">
                  <CareCaseIllustration index={index} />
                </div>
                <p className="w-fit rounded-full bg-[#EEF6E8] px-3 py-1 text-xs font-bold text-[#719D3A]">
                  {card.eyebrow}
                </p>
                <h3 className="mt-5 text-2xl font-black leading-tight text-[#2F4946]">{card.title}</h3>
                <p className="mt-4 text-sm leading-7 text-[#5E716D]">{card.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-8 overflow-hidden rounded-[2rem] bg-[#F4F1EA] p-4">
            <div className="grid gap-3 md:grid-cols-5">
              {workflowSteps.map((step, index) => (
                <div className="rounded-[1.5rem] bg-white p-5" key={step}>
                  <span className="text-xs font-black text-[#E7834B]">0{index + 1}</span>
                  <p className="mt-3 text-base font-black leading-snug text-[#2F4946]">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#F4F1EA] px-5 py-20 sm:px-8 lg:px-10" id="care-cases">
        <div className="care-dots absolute right-12 top-16 h-72 w-72 opacity-45" />
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-4xl font-black leading-[1.12] tracking-[-0.02em] text-[#2F4946] md:text-6xl">
              残障用工
              <br />
              <span className="text-[#E7834B]">匹配更加精准</span>
            </h2>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {caseCards.map((caseItem, index) => (
              <article className="grid overflow-hidden rounded-[2rem] bg-white shadow-[0_18px_45px_rgba(73,92,80,0.08)] md:grid-cols-[0.9fr_1.1fr]" key={caseItem.title}>
                <div className="h-64 overflow-hidden md:h-full">
                  <img alt={caseItem.title} className="h-full w-full object-cover" src={caseItem.image} />
                </div>
                <div className="relative p-6">
                  <span
                    className="absolute right-6 top-6 h-5 w-5 rounded-full"
                    style={{ backgroundColor: ["#7CC7C0", "#E7834B", "#8DBE43", "#A98BD2"][index] }}
                  />
                  <p className="w-fit rounded-full bg-[#FBFAF5] px-3 py-1 text-xs font-bold text-[#8A9A88]">
                    {caseItem.tag}
                  </p>
                  <h3 className="mt-8 text-2xl font-black leading-tight text-[#2F4946]">{caseItem.title}</h3>
                  <p className="mt-5 text-sm leading-7 text-[#5E716D]">{caseItem.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 lg:px-10" id="care-contact">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#DDF1E9] p-8 md:p-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-bold text-[#719D3A]">杭州暖益科技有限公司</p>
              <h2 className="mt-4 text-3xl font-black leading-tight text-[#2F4946] md:text-5xl">
                把岗位和反馈都留住
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-8 text-[#5E716D] md:text-base">
                岗位、投递、跟进，都留在暖益。下一次匹配，不用从头问起。
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[360px] lg:grid-cols-1">
              {loginLinks.map((link) => (
                <a
                  className="rounded-full bg-white px-6 py-3 text-center text-sm font-black text-[#2F4946] shadow-[0_12px_26px_rgba(73,92,80,0.08)] transition-colors duration-200 hover:bg-[#FBFAF5]"
                  href={link.href}
                  key={link.label}
                  rel={link.external ? "noreferrer" : undefined}
                  target={link.external ? "_blank" : undefined}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const isLiquidVariant =
    typeof window !== "undefined" &&
    (window.location.pathname === "/liquid" || window.location.search.includes("style=liquid"));
  const isCareVariant =
    typeof window !== "undefined" &&
    (window.location.pathname === "/care" || window.location.search.includes("style=care"));

  if (isCareVariant) {
    return <CareVariant />;
  }

  if (isLiquidVariant) {
    return <LiquidVariant />;
  }

  return (
    <main className="min-h-screen bg-black font-sans text-white">
      <section className="relative h-screen overflow-hidden" id="home">
        <video
          autoPlay
          className="absolute inset-0 h-full w-full object-cover"
          loop
          muted
          playsInline
          src={VIDEO_URL}
        />
        <div className="absolute inset-0 bg-black/35" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/55" />

        <div className="relative z-10 flex h-full flex-col">
          <Navbar />

          <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-8 pt-4 sm:px-6 md:pb-10 lg:px-8">
            <div className="pt-4">
              <p className="max-w-xl text-sm leading-6 text-white/80 md:text-base md:leading-7">
                企业端、平台端、微信小程序，一起服务残障就业。
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-white/80 md:text-sm">
                服务残障就业与包容招聘
              </p>
              <h1 className="text-5xl font-medium leading-[0.85] tracking-tighter sm:text-6xl md:text-8xl xl:text-9xl">
                <span className="block text-white">让招聘</span>
                <ShinyText>真实可达.</ShinyText>
              </h1>

              <a
                className="group mt-9 inline-flex items-center gap-3 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white shadow-2xl shadow-black/30 transition-all duration-300 hover:bg-gray-900 md:px-8 md:py-4 md:text-base"
                href="#contact"
              >
                联系暖益客服
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 md:h-5 md:w-5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-black px-5 py-20 sm:px-6 lg:px-8" id="services">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/60">业务服务</p>
              <h2 className="text-4xl font-medium leading-none tracking-tighter text-white md:text-6xl">
                招聘这件事
                <br />
                不能只停在发岗位
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              企业要招人，平台要审核，求职者要等反馈
              <br />
              暖益把这些动作放在同一条线上，少一点来回问，多一点确定的下一步
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {businessCards.map((card) => (
              <article
                className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md transition-colors duration-300 hover:bg-white/[0.1]"
                id={card.id}
                key={card.title}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64CEFB]">{card.eyebrow}</p>
                <h3 className="mt-8 text-2xl font-semibold leading-tight text-white">{card.title}</h3>
                <p className="mt-5 text-sm leading-7 text-white/65">{card.body}</p>
                <ul className="mt-8 space-y-3 text-sm text-white/75">
                  {card.points.map((point) => (
                    <li className="flex items-center gap-3" key={point}>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#64CEFB]" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {audienceCards.map((card) => (
              <article className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5" key={card.title}>
                <h3 className="text-xl font-semibold text-white">{card.title}</h3>
                <p className="mt-4 text-sm leading-7 text-white/60">{card.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-[2rem] border border-white/10 bg-white text-black">
            <div className="grid gap-0 overflow-hidden rounded-[2rem] md:grid-cols-5">
              {workflowSteps.map((step, index) => (
                <div className="border-black/10 p-5 md:border-r md:last:border-r-0" key={step}>
                  <span className="text-xs font-bold text-black/40">0{index + 1}</span>
                  <p className="mt-3 text-lg font-semibold leading-tight">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-zinc-950 px-5 py-20 sm:px-6 lg:px-8" id="cases">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/60">场景案例</p>
              <h2 className="max-w-3xl text-4xl font-medium leading-none tracking-tighter text-white md:text-6xl">
                残障用工
                <br />
                匹配更加精准
              </h2>
            </div>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            {caseCards.map((caseItem) => (
              <article className="grid overflow-hidden rounded-2xl border border-white/10 bg-black md:grid-cols-[0.95fr_1fr]" key={caseItem.title}>
                <div className="h-56 overflow-hidden md:h-full">
                  <img
                    alt={caseItem.title}
                    className="h-full w-full object-cover opacity-95"
                    src={caseItem.image}
                  />
                </div>
                <div className="flex min-h-64 flex-col p-6">
                  <p className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/65">
                    {caseItem.tag}
                  </p>
                  <h3 className="mt-8 text-2xl font-semibold leading-tight text-white">{caseItem.title}</h3>
                  <p className="mt-5 text-sm leading-7 text-white/65">{caseItem.body}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6" id="contact">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <h3 className="text-2xl font-semibold text-white">把岗位和反馈都留住。</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">
                  岗位、投递、跟进，都留在暖益。下一次匹配，不用从头问起。
                </p>
              </div>
              <a
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-gray-900 md:px-8 md:py-4"
                href="mailto:hello@nuanyi.example"
              >
                联系暖益客服
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
