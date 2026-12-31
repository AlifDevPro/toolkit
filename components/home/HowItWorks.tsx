const steps = [
  {
    step: "01",
    title: "Fill once.",
    description: "Your name, ID, and department stay saved. Next time, the form is already yours.",
  },
  {
    step: "02",
    title: "Find your teacher.",
    description: "Start typing. Verified faculty details fill in, so the cover stays accurate.",
  },
  {
    step: "03",
    title: "Download.",
    description: "Preview the cover, attach your file, and take a single PDF ready to submit.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white px-4 py-24 md:py-32">
      <div className="mx-auto max-w-[980px] text-center">
        <h2 className="apple-headline text-[32px] sm:text-[48px] md:text-[56px]">
          Three steps.
          <br />
          Then you are done.
        </h2>
        <p className="apple-subhead mx-auto mt-4 max-w-xl">
          From a blank form to a submission-ready PDF, without the usual retyping.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-[980px] grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
        {steps.map((step) => (
          <div key={step.step} className="text-center md:text-left">
            <p className="text-[13px] font-medium tracking-[0.12em] text-[#86868b]">{step.step}</p>
            <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              {step.title}
            </h3>
            <p className="mt-3 text-[17px] leading-relaxed text-[#6e6e73]">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
