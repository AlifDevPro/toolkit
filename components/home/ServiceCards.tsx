import Link from "next/link";

const services = [
  {
    href: "/assignment",
    eyebrow: "Assignment",
    title: "A cover page that looks official.",
    description: "Generate a correctly formatted DIU assignment cover in seconds.",
    tone: "light" as const,
  },
  {
    href: "/lab-report",
    eyebrow: "Lab Report",
    title: "Experiment details, already in place.",
    description: "Lab covers with course, experiment, and partner fields.",
    tone: "dark" as const,
  },
  {
    href: "/final-lab-report",
    eyebrow: "Final Lab Report",
    title: "The last page before submission.",
    description: "Final lab and project covers, formatted for DIU.",
    tone: "light" as const,
  },
  {
    href: "/pdf-tools",
    eyebrow: "PDF Tools",
    title: "Merge. Reorder. Download.",
    description: "Combine assignment files into one PDF. Free, in the browser.",
    tone: "dark" as const,
  },
];

export default function ServiceCards() {
  return (
    <section className="bg-white px-3 py-3 sm:px-4">
      <div className="mx-auto grid max-w-[1260px] grid-cols-1 gap-3 md:grid-cols-2">
        {services.map((service) => {
          const dark = service.tone === "dark";
          return (
            <Link
              key={service.href}
              href={service.href}
              className={`group relative flex min-h-[420px] flex-col overflow-hidden rounded-[28px] px-8 py-12 text-center transition-transform duration-500 hover:scale-[1.01] sm:min-h-[480px] sm:px-12 ${
                dark ? "bg-[#000000] text-white" : "bg-[#f5f5f7] text-[#1d1d1f]"
              }`}
            >
              <p className={`text-[17px] font-semibold ${dark ? "text-white" : "text-[#1d1d1f]"}`}>
                {service.eyebrow}
              </p>
              <h2 className="apple-headline mx-auto mt-2 max-w-[16ch] text-[32px] sm:text-[40px]" style={{ color: dark ? "#f5f5f7" : undefined }}>
                {service.title}
              </h2>
              <p className={`mx-auto mt-3 max-w-[34ch] text-[17px] ${dark ? "text-[#a1a1a6]" : "text-[#6e6e73]"}`}>
                {service.description}
              </p>
              <span className={`mt-5 text-[17px] ${dark ? "text-[#2997ff]" : "text-[#0066cc]"}`}>
                Learn more &gt;
              </span>
              <div
                className={`mx-auto mt-auto h-36 w-28 rounded-[8px] shadow-[0_18px_40px_rgba(0,0,0,0.12)] ${
                  dark ? "bg-[#1d1d1f]" : "bg-white"
                }`}
              >
                <div className="flex h-full flex-col items-center px-4 pt-6">
                  <div className={`h-6 w-6 rounded-full ${dark ? "bg-white/80" : "bg-[#1d1d1f]"}`} />
                  <div className={`mt-4 h-1 w-12 rounded-full ${dark ? "bg-white/40" : "bg-[#1d1d1f]/70"}`} />
                  <div className={`mt-6 h-1 w-full rounded-full ${dark ? "bg-white/15" : "bg-[#e8e8ed]"}`} />
                  <div className={`mt-2 h-1 w-[80%] rounded-full ${dark ? "bg-white/10" : "bg-[#e8e8ed]"}`} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
