import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileEdit, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/80 px-6 py-16 sm:px-12 sm:py-24 lg:py-28">
      {/* Decorative grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234f39f6' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      {/* Gradient orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#4f39f6]/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl" />
        <div className="absolute right-1/3 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-violet-300/10 blur-2xl" />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Text content */}
        <div className="flex-1 text-center lg:text-left">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#4f39f6]/20 bg-[#4f39f6]/5 px-4 py-1.5 text-sm font-medium text-[#4f39f6]">
            <Sparkles className="size-4" />
            <span>Free tools for Daffodil International University</span>
          </div>

          <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl">
            DIU Toolkit – Free Tools for{" "}
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-[#4f39f6] to-indigo-600 bg-clip-text text-transparent">
                DIU Students
              </span>
              <svg
                className="absolute -bottom-1 left-0 w-full"
                viewBox="0 0 200 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 10C50 4 150 4 198 10"
                  stroke="rgba(79, 57, 246, 0.35)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
            DIU Toolkit is the all-in-one platform for Daffodil International University students.
            <strong className="text-slate-800"> DIU cover page</strong> generator,{" "}
            <strong className="text-slate-800">PDF merger</strong>,{" "}
            <strong className="text-slate-800">assignment editor</strong> — free tools, no signup.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:items-start">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-xl px-8 text-base font-semibold shadow-lg shadow-[#4f39f6]/25 transition-all hover:shadow-xl hover:shadow-[#4f39f6]/30"
              style={{ backgroundColor: "#4f39f6" }}
            >
              <Link href="/assignment" className="gap-2">
                Generate Cover Page
                <ArrowRight className="size-5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-xl border-2 border-slate-200 px-8 text-base font-semibold text-slate-700 hover:border-[#4f39f6]/40 hover:bg-[#4f39f6]/5 hover:text-[#4f39f6]"
            >
              <Link href="/pdf-tools" className="gap-2">
                <FileEdit className="size-5" style={{ color: "#4f39f6" }} />
                Edit PDF Free
              </Link>
            </Button>
          </div>
        </div>

        {/* Right: Cover page SVG illustration */}
        <div className="relative flex-shrink-0 lg:w-[420px]">
          <div className="relative w-full max-w-[320px] mx-auto animate-float lg:max-w-none">
            {/* Floating document stack - cover page peeking */}
            <svg
              viewBox="0 0 320 280"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full drop-shadow-2xl"
            >
              {/* Back document shadow */}
              <g transform="translate(45, 55) rotate(-8)">
                <rect
                  x="0"
                  y="0"
                  width="220"
                  height="280"
                  rx="4"
                  fill="#e2e8f0"
                  opacity="0.9"
                />
              </g>

              {/* Middle document */}
              <g transform="translate(55, 35) rotate(-4)">
                <rect
                  x="0"
                  y="0"
                  width="220"
                  height="280"
                  rx="4"
                  fill="#f8fafc"
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <rect
                  x="20"
                  y="20"
                  width="180"
                  height="4"
                  rx="2"
                  fill="#e2e8f0"
                />
                <rect
                  x="20"
                  y="36"
                  width="120"
                  height="3"
                  rx="1.5"
                  fill="#cbd5e1"
                  opacity="0.7"
                />
              </g>

              {/* Front cover page - peeking, main focus */}
              <g transform="translate(75, 15) rotate(2)">
                <defs>
                  <linearGradient id="coverGradient" x1="0" y1="0" x2="220" y2="280" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" />
                    <stop offset="1" stopColor="#f8fafc" />
                  </linearGradient>
                  <linearGradient id="accentBar" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
                    <stop stopColor="#4f39f6" />
                    <stop offset="1" stopColor="#6d5bf7" />
                  </linearGradient>
                  <filter id="coverShadow" x="-20%" y="-10%" width="140%" height="120%">
                    <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#4f39f6" floodOpacity="0.15" />
                    <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.08" />
                  </filter>
                </defs>
                <rect
                  x="0"
                  y="0"
                  width="220"
                  height="280"
                  rx="6"
                  fill="url(#coverGradient)"
                  stroke="#e2e8f0"
                  strokeWidth="1.5"
                  filter="url(#coverShadow)"
                />
                {/* Top accent bar */}
                <rect
                  x="0"
                  y="0"
                  width="220"
                  height="8"
                  rx="6 6 0 0"
                  fill="url(#accentBar)"
                />
                {/* Title block */}
                <rect
                  x="24"
                  y="40"
                  width="140"
                  height="5"
                  rx="2.5"
                  fill="#4f39f6"
                  opacity="0.9"
                />
                <rect
                  x="24"
                  y="58"
                  width="100"
                  height="3"
                  rx="1.5"
                  fill="#94a3b8"
                />
                <rect
                  x="24"
                  y="72"
                  width="80"
                  height="3"
                  rx="1.5"
                  fill="#cbd5e1"
                  opacity="0.8"
                />
                {/* Divider */}
                <line x1="24" y1="100" x2="196" y2="100" stroke="#e2e8f0" strokeWidth="1" />
                {/* Body lines */}
                <rect x="24" y="120" width="172" height="3" rx="1.5" fill="#e2e8f0" />
                <rect x="24" y="132" width="160" height="3" rx="1.5" fill="#e2e8f0" opacity="0.9" />
                <rect x="24" y="144" width="145" height="3" rx="1.5" fill="#e2e8f0" opacity="0.8" />
                <rect x="24" y="156" width="130" height="3" rx="1.5" fill="#e2e8f0" opacity="0.7" />
                <rect x="24" y="168" width="155" height="3" rx="1.5" fill="#e2e8f0" opacity="0.6" />
                {/* Bottom info block */}
                <rect x="24" y="210" width="90" height="4" rx="2" fill="#4f39f6" opacity="0.3" />
                <rect x="24" y="228" width="120" height="3" rx="1.5" fill="#94a3b8" opacity="0.6" />
              </g>
            </svg>
          </div>
        </div>
      </div>

    </section>
  );
}
