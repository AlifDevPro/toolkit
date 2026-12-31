import Link from "next/link";

const features = [
  {
    title: "Smart profiles",
    description: "Save your details locally, and in the cloud when you sign in.",
  },
  {
    title: "Teacher search",
    description: "Autocomplete with cached faculty data, so names stay exact.",
  },
  {
    title: "University format",
    description: "Cover layouts built for Daffodil International University.",
  },
  {
    title: "Free, always",
    description: "No subscriptions. No watermarks. No account required to start.",
  },
  {
    title: "Works everywhere",
    description: "Phone, tablet, or laptop — the same calm workspace.",
  },
  {
    title: "Seconds, not minutes",
    description: "Generate, merge, and download without leaving the page.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="bg-[#f5f5f7] px-4 py-24 md:py-32">
      <div className="mx-auto max-w-[980px] text-center">
        <h2 className="apple-headline text-[32px] sm:text-[48px]">
          Built to stay out of your way.
        </h2>
        <p className="apple-subhead mx-auto mt-4 max-w-xl">
          Every detail is there when you need it. Nothing extra when you don’t.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-[980px] grid-cols-1 gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title}>
            <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              {feature.title}
            </h3>
            <p className="mt-2 text-[17px] leading-relaxed text-[#6e6e73]">{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-24 max-w-[720px] text-center">
        <h2 className="apple-headline text-[32px] sm:text-[40px]">Ready when you are.</h2>
        <p className="apple-subhead mt-3">Start with an assignment cover. It takes less than a minute.</p>
        <Link
          href="/assignment"
          className="mt-8 inline-flex h-11 items-center rounded-full bg-[#0071e3] px-6 text-[17px] text-white transition-colors hover:bg-[#0077ed]"
        >
          Generate a cover page
        </Link>
      </div>
    </section>
  );
}
