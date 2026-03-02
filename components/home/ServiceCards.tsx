import Link from "next/link";
import { ArrowRight } from "lucide-react";

const services = [
  {
    href: "/assignment",
    title: "Assignment Cover Page",
    description: "Professional cover pages for your assignments with auto-filled teacher info.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-10 shrink-0" aria-hidden>
        <rect x="10" y="6" width="24" height="32" rx="2" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <path d="M16 16h14M16 22h12M16 28h8" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" />
        <circle cx="34" cy="34" r="6" fill="#4f39f6" fillOpacity="0.2" />
        <path d="M32 34l1.5 1.5 3-3" stroke="#4f39f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/lab-report",
    title: "Lab Report Cover Page",
    description: "Lab report covers with experiment details and partner names.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-10 shrink-0" aria-hidden>
        <path d="M24 6v6l-10 20v6h20v-6l-10-20V6" fill="#fff" stroke="#4f39f6" strokeWidth="2" strokeLinejoin="round" />
        <path d="M20 6h8" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="24" cy="30" rx="8" ry="4" fill="#4f39f6" fillOpacity="0.12" />
      </svg>
    ),
  },
  {
    href: "/final-lab-report",
    title: "Final Lab Report Cover Page",
    description: "Project reports with group members and supervisor info.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-10 shrink-0" aria-hidden>
        <rect x="10" y="8" width="24" height="28" rx="2" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <path d="M10 16h24" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" />
        <rect x="14" y="24" width="4" height="8" rx="1" fill="#4f39f6" fillOpacity="0.25" />
        <rect x="22" y="20" width="4" height="12" rx="1" fill="#4f39f6" fillOpacity="0.3" />
        <rect x="30" y="22" width="4" height="10" rx="1" fill="#4f39f6" fillOpacity="0.25" />
        <path d="M14 40h16" stroke="#4f39f6" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/pdf-tools",
    title: "PDF Edit & Merge",
    description: "Merge, reorder, and edit PDF pages—completely free.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-10 shrink-0" aria-hidden>
        <rect x="8" y="8" width="14" height="20" rx="2" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <rect x="22" y="14" width="14" height="20" rx="2" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <path d="M19 26l6 4 6-4" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function ServiceCards() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 px-6 py-16 sm:px-12 sm:py-20">
      {/* Subtle background elements */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#4f39f6]/5 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-48 w-48 rounded-full bg-indigo-300/10 blur-2xl" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234f39f6'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative">
        {/* Section header */}
        <div className="mb-12 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#4f39f6]/20 bg-[#4f39f6]/5 px-4 py-1.5 text-sm font-medium text-[#4f39f6]">
            What we offer
          </div>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Choose Your{" "}
            <span className="bg-gradient-to-r from-[#4f39f6] to-indigo-600 bg-clip-text text-transparent">
              Document Type
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Professional cover pages for every academic need — quick, smart, and free.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <Link
              key={service.href}
              href={service.href}
              className="group relative flex flex-col rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#4f39f6]/30 hover:shadow-lg hover:shadow-[#4f39f6]/10"
            >
              {/* Icon container */}
              <div
                className="mb-4 flex size-14 items-center justify-center rounded-2xl transition-colors duration-300 group-hover:bg-[#4f39f6]/10"
                style={{ color: "#4f39f6", backgroundColor: "rgba(79, 57, 246, 0.08)" }}
              >
                {service.icon}
              </div>

              <h3 className="font-heading text-base font-semibold text-slate-900 sm:text-lg">
                {service.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#4f39f6] transition-all group-hover:gap-3">
                Get started
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
