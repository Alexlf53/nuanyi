import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a.mp4";

const navItems = ["首页", "业务", "企业服务", "平台服务", "求职服务", "案例"];

const navTargets: Record<string, string> = {
  首页: "#home",
  业务: "#services",
  企业服务: "#enterprise",
  平台服务: "#platform",
  求职服务: "#miniapp",
  案例: "#cases",
};

const businessCards = [
  {
    eyebrow: "企业服务",
    title: "企业包容招聘工作台",
    body: "面向有残障人才招聘需求的企业，提供岗位梳理、无障碍信息补充、投递处理、面试安排和录用跟进。企业不需要重新搭一套流程，只需在暖益工作台完成从发布到录用的关键动作。",
    points: ["岗位发布与上下架", "候选人投递看板", "面试与录用记录"],
  },
  {
    eyebrow: "平台服务",
    title: "平台审核与客服协同",
    body: "为运营团队提供审核队列、客服跟进、平台代录、状态流转和操作留痕。每个岗位、每次投递、每条沟通记录都有清晰状态，方便平台持续提升服务质量。",
    points: ["资质与职位审核", "客服催办与代录", "风险记录与追踪"],
  },
  {
    eyebrow: "求职服务",
    title: "求职者小程序体验",
    body: "面向残障求职者提供更轻量的移动端求职体验，包含岗位浏览、简历维护、投递进度、面试通知和客服协助，让求职者更容易看到适合自己的真实机会。",
    points: ["岗位与无障碍信息", "简历与投递进度", "通知与客服协助"],
  },
];

const audienceCards = [
  {
    title: "用人企业",
    body: "希望建立稳定残障人才招聘渠道，同时需要平台协助处理岗位适配、候选人沟通和合规留痕。",
  },
  {
    title: "就业服务机构",
    body: "需要把线下服务搬到线上，统一管理企业资源、求职者档案、客服记录和服务进展。",
  },
  {
    title: "残障求职者",
    body: "希望用更低门槛的方式找到岗位，了解工作环境、岗位要求、面试安排和投递反馈。",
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
    title: "线上招聘会与直播带岗",
    source: "岗位聚合",
    image: "https://images.pexels.com/photos/4064233/pexels-photo-4064233.jpeg?auto=compress&cs=tinysrgb&w=1200",
    body: "某地就业服务中心将企业岗位集中上线，并安排直播讲岗、政策解读和客服答疑。暖益将这种模式做成常态化服务：企业发布岗位，平台审核确认，小程序同步展示报名和投递进度。",
    result: "适合招聘会、园区专场、政企联合活动",
  },
  {
    title: "辅助性就业项目承接",
    source: "岗位适配",
    image: "https://images.pexels.com/photos/8127981/pexels-photo-8127981.jpeg?auto=compress&cs=tinysrgb&w=1200",
    body: "服务机构把适合残障劳动者的岗位拆成可培训、可评估、可交付的任务包，并持续记录工作支持与企业反馈。暖益将岗位要求、辅助支持和跟进记录结构化，方便更多企业复用。",
    result: "适合辅助性就业、灵活就业、长期岗位维护",
  },
  {
    title: "校企共建技能通道",
    source: "人才培养",
    image: "https://images.pexels.com/photos/8127631/pexels-photo-8127631.jpeg?auto=compress&cs=tinysrgb&w=1200",
    body: "特殊教育院校、职业培训机构和企业共同定义技能要求，把实习、面试和录用反馈沉淀为人才画像。暖益承接这条链路，让求职者能力更清楚，也让企业岗位更容易匹配。",
    result: "适合校企合作、技能培训、定向推荐",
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
          <a
            className="group flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/80 transition-colors duration-300 hover:text-white"
            href="#contact"
          >
            联系我们
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </nav>

        <HamburgerButton open={open} onClick={() => setOpen((current) => !current)} />
      </div>

      <div
        className={`absolute left-5 right-5 top-20 z-30 rounded-3xl border border-gray-700 bg-black/85 p-4 backdrop-blur-xl transition-all duration-300 sm:left-6 sm:right-6 lg:hidden ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <nav className="grid gap-1">
          {[...navItems, "联系我们"].map((item) => (
            <a
              className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-white/80 transition-colors duration-300 hover:bg-white/10 hover:text-white"
              href={item === "联系我们" ? "#contact" : navTargets[item]}
              key={item}
              onClick={() => setOpen(false)}
            >
              {item}
              {item === "联系我们" ? <ArrowRight className="h-4 w-4" /> : null}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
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
            <div className="grid gap-5 pt-4 lg:grid-cols-2 lg:items-start">
              <p className="max-w-xl text-sm leading-6 text-white/80 md:text-base md:leading-7">
                杭州暖益科技有限公司连接企业、平台与残障求职者，把岗位发布、审核流转、投递跟进和客服协同放进同一条可追踪的招聘闭环。
              </p>
              <p className="max-w-sm text-sm leading-6 text-white/80 md:text-base md:leading-7 lg:ml-auto lg:text-right">
                企业端、平台端、微信小程序协同服务残障就业全流程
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
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/60">Inclusive hiring</p>
              <h2 className="text-4xl font-medium leading-none tracking-tighter text-white md:text-6xl">
                从企业招聘到求职跟进，一套系统串起三类角色。
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              暖益面向残障就业服务中的真实协作难题，把岗位、候选人、审核、客服、进度和反馈都放到统一工作流里。企业知道招什么人，平台知道服务推进到哪一步，求职者知道自己的机会是否真实可达。
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {businessCards.map((card) => (
              <article
                className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md transition-colors duration-300 hover:bg-white/[0.1]"
                id={
                  card.eyebrow === "Enterprise" ? "enterprise" : card.eyebrow === "Platform" ? "platform" : "miniapp"
                }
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
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/60">Reference cases</p>
              <h2 className="max-w-3xl text-4xl font-medium leading-none tracking-tighter text-white md:text-6xl">
                三类典型场景，展示暖益可以怎样落地。
              </h2>
            </div>
            <a
              className="group inline-flex w-fit items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform duration-300 hover:scale-105"
              href="#contact"
            >
              讨论落地场景
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {caseCards.map((caseItem) => (
              <article className="overflow-hidden rounded-[2rem] border border-white/10 bg-black" key={caseItem.title}>
                <div className="h-52 overflow-hidden">
                  <img alt={caseItem.title} className="h-full w-full object-cover opacity-90" src={caseItem.image} />
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">{caseItem.source}</p>
                  <h3 className="mt-8 text-2xl font-semibold leading-tight text-white">{caseItem.title}</h3>
                  <p className="mt-5 text-sm leading-7 text-white/65">{caseItem.body}</p>
                  <p className="mt-6 rounded-full bg-white/10 px-4 py-3 text-sm font-semibold text-white/80">
                    {caseItem.result}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6" id="contact">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <h3 className="text-2xl font-semibold text-white">让每一次招聘服务都留下清晰进度。</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">
                  无论是企业集中招聘、就业服务机构项目承接，还是残障求职者日常投递，暖益都可以把岗位、材料、沟通和结果沉淀下来，让后续服务有依据、可追踪、能复盘。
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
