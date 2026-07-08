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

const careNavItems = [
  { label: "我们的服务", href: "#care-services" },
  { label: "面向企业・机构", href: "#care-enterprise" },
  { label: "网点一览", href: "#care-contact" },
  { label: "招聘信息", href: "#care-cases" },
  { label: "联系我们", href: "#care-contact" },
];

const careServices = businessCards.map((card, index) => ({
  ...card,
  number: `0${index + 1}`,
  barColor: ["#F46F45", "#8BC34A", "#64CFC8"][index],
}));

const careFeatures = [
  {
    title: "一人一岗地看清楚，匹配才更稳",
    highlight: "匹配才更稳",
    body: "暖益把岗位要求、工作环境、沟通记录放在一条线上。企业知道候选人进展，平台也能看到哪些环节需要继续跟进。",
    icon: "岗",
  },
  {
    title: "从发布到反馈，少一点来回问",
    highlight: "少一点来回问",
    body: "企业发布岗位，平台审核上架，求职者在小程序里投递。每一步都有记录，下一次沟通不用从头开始。",
    icon: "审",
  },
  {
    title: "残障用工，匹配更加精准",
    highlight: "匹配更加精准",
    body: "居家客服、在线接待、资料录入、材料整理等任务可以拆得更清楚。合适的人做合适的事，企业也更容易持续协作。",
    icon: "合",
  },
];

function CareImagePlaceholder({
  className = "",
  label = "插图占位",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      aria-label={label}
      className={`relative flex items-center justify-center overflow-hidden bg-[#F2F0EA] ${className}`}
      role="img"
    >
      <div className="care-dots absolute inset-0 opacity-45" />
      <div className="absolute left-8 top-8 h-16 w-16 rounded-full bg-[#8BC34A]/30" />
      <div className="absolute bottom-8 right-8 h-20 w-20 rounded-full bg-[#64CFC8]/30" />
      <div className="absolute right-1/3 top-1/3 h-10 w-10 rounded-full bg-[#F46F45]/25" />
    </div>
  );
}

function CareLogo() {
  return (
    <a className="flex items-center gap-3" href="/care">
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
        </nav>
        <a
          className="hidden rounded-full bg-[#8BC34A] px-6 py-3 text-sm font-black text-white shadow-[0_10px_22px_rgba(139,195,74,0.22)] transition-colors duration-200 hover:bg-[#7BAE42] lg:inline-flex"
          href="#care-contact"
        >
          联系我们
        </a>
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
          <CareImagePlaceholder className="h-full w-full" label="首屏插图占位" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/45 to-white/5" />
          <div className="absolute left-6 top-10 flex items-start gap-5 md:left-12 md:top-16">
            <p className="vertical-rl text-3xl font-black leading-[1.45] tracking-[0.12em] text-[#1F2F2A] md:text-5xl">
              让招聘
              <span className="text-[#F46F45]">真实可达</span>
            </p>
            <p className="vertical-rl pt-1 text-base font-bold leading-8 tracking-[0.2em] text-[#51645C] md:text-xl">
              服务残障就业与包容招聘
            </p>
          </div>
          <a
            className="absolute right-7 top-1/2 flex h-32 w-32 -translate-y-1/2 items-center justify-center rounded-full bg-[#64CFC8] text-center text-sm font-black leading-6 text-white shadow-[0_16px_32px_rgba(100,207,200,0.34)] transition-transform duration-200 hover:scale-105 md:right-14 md:h-40 md:w-40 md:text-base"
            href="#care-contact"
          >
            参观・咨询
            <br />
            报名入口
            <br />
            →
          </a>
          <div className="absolute bottom-7 right-7 max-w-xs rounded-2xl bg-white p-5 shadow-[0_12px_28px_rgba(80,95,86,0.14)] md:right-12">
            <p className="text-xs font-black text-[#93A29A]">2026.07.08</p>
            <p className="mt-2 text-sm font-bold leading-6 text-[#46564F]">
              暖益官网第三套公共服务视觉已开放预览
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
            我们的服务
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="relative">
          <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-[#8BC34A]" />
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#64CFC8]/45" />
          <CareImagePlaceholder
            className="relative h-[420px] w-full rounded-2xl shadow-[0_18px_40px_rgba(80,95,86,0.12)]"
            label="介绍区插图占位"
          />
        </div>
      </div>
    </section>
  );
}

function CareServices() {
  return (
    <section className="relative overflow-hidden bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:px-10" id="care-services">
      <div className="care-dots absolute left-8 top-24 h-64 w-64 opacity-50" />
      <div className="mx-auto max-w-7xl">
        <h2 className="text-center text-3xl font-black tracking-[0.18em] text-[#F46F45] md:text-4xl">我们的服务</h2>
        <div className="mt-16 grid gap-7 md:grid-cols-3">
          {careServices.map((service, index) => (
            <article
              className={`overflow-hidden rounded-2xl bg-white shadow-[0_16px_34px_rgba(80,95,86,0.10)] ${index === 1 ? "md:mt-12" : ""} ${index === 2 ? "md:mt-5" : ""}`}
              id={`care-${service.id}`}
              key={service.title}
            >
              <div className="relative h-72 overflow-hidden">
                <CareImagePlaceholder className="h-full w-full" label={`${service.title}插图占位`} />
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
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CareFeatureBlock({ feature, index }: { feature: (typeof careFeatures)[number]; index: number }) {
  const reverse = index % 2 === 1;

  return (
    <article className={`relative grid gap-10 lg:grid-cols-2 lg:items-center ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div className="relative mx-auto h-80 w-80 max-w-full md:h-[420px] md:w-[420px]">
        <div className="absolute inset-0 rounded-full bg-white shadow-[0_18px_42px_rgba(80,95,86,0.12)]" />
        <CareImagePlaceholder
          className="absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] rounded-full"
          label={`${feature.title}插图占位`}
        />
        <span className="absolute bottom-8 right-10 flex h-20 w-20 items-center justify-center rounded-full bg-white text-xl font-black text-[#F46F45] shadow-[0_12px_24px_rgba(80,95,86,0.14)]">
          {feature.icon}
        </span>
      </div>
      <div>
        <h3 className="text-3xl font-black leading-[1.25] tracking-[-0.02em] text-[#1F2F2A] md:text-4xl">
          {feature.title.split(feature.highlight)[0]}
          <span className="text-[#F46F45]">{feature.highlight}</span>
        </h3>
        <p className="mt-6 max-w-xl text-sm leading-8 text-[#5A6A63] md:text-base">{feature.body}</p>
      </div>
    </article>
  );
}

function CareFeatures() {
  return (
    <section className="relative overflow-hidden bg-white px-5 py-20 sm:px-8 lg:px-10" id="care-cases">
      <div className="absolute left-8 top-20 h-20 w-20 rounded-full bg-[#F46F45]/18" />
      <div className="absolute bottom-24 right-12 h-24 w-24 rounded-full bg-[#A98BD2]/35" />
      <div className="care-dots absolute bottom-16 left-12 h-72 w-72 opacity-40" />
      <div className="mx-auto grid max-w-6xl gap-24">
        {careFeatures.map((feature, index) => (
          <CareFeatureBlock feature={feature} index={index} key={feature.title} />
        ))}
      </div>
    </section>
  );
}

function CareContact() {
  return (
    <section className="bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:px-10" id="care-contact">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white p-8 shadow-[0_16px_34px_rgba(80,95,86,0.10)] md:p-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-black text-[#8BC34A]">杭州暖益科技有限公司</p>
            <h2 className="mt-4 text-3xl font-black leading-tight text-[#1F2F2A] md:text-5xl">把岗位和反馈都留住</h2>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-[#5A6A63] md:text-base">
              岗位、投递、跟进，都留在暖益。下一次匹配，不用从头问起。
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[360px] lg:grid-cols-1">
            {loginLinks.map((link) => (
              <a
                className="rounded-full bg-[#F5F3ED] px-6 py-3 text-center text-sm font-black text-[#2E4039] transition-colors duration-200 hover:bg-[#EDE8DE]"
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
  );
}

function CareVariant() {
  return (
    <main className="min-h-screen bg-[#FAFAF7] font-sans text-[#1F2F2A]">
      <CareHeader />
      <CareHero />
      <CareIntro />
      <CareServices />
      <CareFeatures />
      <CareContact />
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
