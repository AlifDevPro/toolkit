
const steps = [
  {
    step: 1,
    title: "Fill your info once",
    description: "Saved forever in smart profiles—never re-enter your details.",
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-16 shrink-0" aria-hidden>
        <rect x="10" y="6" width="36" height="44" rx="4" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <path d="M18 18h22M18 26h18M18 34h14" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" />
        <circle cx="46" cy="46" r="8" fill="#4f39f6" fillOpacity="0.12" />
        <path d="M42 46l2.5 2.5 5-5" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    step: 2,
    title: "Search your teacher instantly",
    description: "Real-time autocomplete with verified faculty data.",
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-16 shrink-0" aria-hidden>
        <circle cx="24" cy="24" r="12" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <path d="M36 36l10 10" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    step: 3,
    title: "Download merged PDF",
    description: "Cover + assignment in one file, ready to submit.",
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-16 shrink-0" aria-hidden>
        <rect x="12" y="8" width="32" height="40" rx="3" fill="#fff" stroke="#4f39f6" strokeWidth="2" />
        <path d="M20 20h16M20 28h12M20 36h8" stroke="#4f39f6" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M32 48v-8M28 44l4 4 4-4" stroke="#4f39f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 px-6 py-16 sm:px-12 sm:py-20">
      {/* Background elements */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#4f39f6]/5 blur-3xl" />
        <div className="absolute -right-20 -bottom-20 h-48 w-48 rounded-full bg-indigo-300/10 blur-2xl" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%234f39f6'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative">
        {/* Section header */}
        <div className="mb-14 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#4f39f6]/20 bg-[#4f39f6]/5 px-4 py-1.5 text-sm font-medium text-[#4f39f6]">
            3 simple steps
          </div>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            How It{" "}
            <span className="bg-gradient-to-r from-[#4f39f6] to-indigo-600 bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-600">
            From blank page to ready-to-submit PDF in under a minute.
          </p>
        </div>

        {/* Steps - horizontal on desktop, stacked on mobile */}
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-12 md:flex-row md:items-stretch md:gap-6 lg:gap-8">
            {steps.map((step) => (
              <div key={step.step} className="flex flex-1 flex-col">
                {/* Step card */}
                <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-sm transition-all hover:border-[#4f39f6]/30 hover:shadow-lg hover:shadow-[#4f39f6]/5 md:items-start md:p-8">
                  {/* Step number badge */}
                  <span
                    className="mb-4 inline-flex size-9 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: "#4f39f6" }}
                  >
                    {step.step}
                  </span>

                  {/* SVG illustration */}
                  <div
                    className="mb-6 flex items-center justify-center rounded-2xl transition-colors"
                    style={{ backgroundColor: "rgba(79, 57, 246, 0.06)" }}
                  >
                    {step.icon}
                  </div>

                  <h3 className="font-heading text-lg font-semibold text-slate-900 md:text-xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>

              </div>
            ))}
          </div>

          {/* Step progress indicator */}
          <div className="mt-10 flex items-center justify-center gap-1 sm:gap-2">
            <div className="size-2.5 rounded-full bg-[#4f39f6]" aria-hidden />
            <div className="h-0.5 w-12 rounded bg-slate-200 sm:w-16" aria-hidden />
            <div className="size-2.5 rounded-full bg-[#4f39f6]" aria-hidden />
            <div className="h-0.5 w-12 rounded bg-slate-200 sm:w-16" aria-hidden />
            <div className="size-2.5 rounded-full bg-[#4f39f6]" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
