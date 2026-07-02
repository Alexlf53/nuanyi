import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a.mp4";

const navItems = ["Home", "About Us", "Courses", "Instructors", "Testimonials", "Blog"];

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
      <span className="text-lg font-semibold tracking-tight">DesignPro</span>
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
              href="#home"
              key={item}
            >
              {item}
            </a>
          ))}
          <a
            className="group flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/80 transition-colors duration-300 hover:text-white"
            href="#contact"
          >
            Contact us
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
          {[...navItems, "Contact us"].map((item) => (
            <a
              className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-white/80 transition-colors duration-300 hover:bg-white/10 hover:text-white"
              href="#home"
              key={item}
              onClick={() => setOpen(false)}
            >
              {item}
              {item === "Contact us" ? <ArrowRight className="h-4 w-4" /> : null}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <main className="h-screen overflow-hidden bg-black font-sans text-white" id="home">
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

        <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-8 pt-4 sm:px-6 md:pb-10 lg:px-8">
          <div className="grid gap-5 pt-4 lg:grid-cols-2 lg:items-start">
            <p className="max-w-xl text-sm leading-6 text-white/80 md:text-base md:leading-7">
              We deliver transformative programs that empower emerging product designers with cutting-edge expertise
              and vision to thrive globally.
            </p>
            <p className="max-w-sm text-sm leading-6 text-white/80 md:text-base md:leading-7 lg:ml-auto lg:text-right">
              8000+ Talented Designers Launched !
            </p>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-white/80 md:text-sm">
              Seats for Next Program Opening Soon
            </p>
            <h1 className="text-5xl font-medium leading-[0.85] tracking-tighter sm:text-6xl md:text-8xl xl:text-9xl">
              <span className="block text-white">Become</span>
              <ShinyText>Product Leader.</ShinyText>
            </h1>

            <a
              className="group mt-9 inline-flex items-center gap-3 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white shadow-2xl shadow-black/30 transition-all duration-300 hover:bg-gray-900 md:px-8 md:py-4 md:text-base"
              href="#contact"
            >
              Apply for Next Enrollment
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 md:h-5 md:w-5" />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
