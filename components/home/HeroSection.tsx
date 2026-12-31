import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white px-4 pb-8 pt-16 text-center sm:pt-20 md:pt-24">
      <div className="animate-rise mx-auto max-w-[780px]">
        <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f] sm:text-[21px]">
          DIU Toolkit
        </p>
        <h1 className="apple-headline mt-2 text-[40px] sm:text-[56px] md:text-[72px] lg:text-[80px]">
          Cover pages.
          <br />
          Done in seconds.
        </h1>
        <p className="apple-subhead mx-auto mt-5 max-w-[560px]">
          Fill your details once. Find your teacher instantly. Download a ready-to-submit PDF —
          free for every Daffodil International University student.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
          <Link
            href="/assignment"
            className="inline-flex h-11 items-center rounded-full bg-[#0071e3] px-6 text-[17px] text-white transition-colors hover:bg-[#0077ed]"
          >
            Get started
          </Link>
          <Link href="/pdf-tools" className="apple-link text-[17px]">
            Edit a PDF &gt;
          </Link>
        </div>
      </div>

      <div className="animate-rise mx-auto mt-14 max-w-[920px] px-2" style={{ animationDelay: "120ms" }}>
        <div className="relative mx-auto aspect-[16/10] max-w-[760px] overflow-hidden rounded-[28px] bg-[#f5f5f7]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#ffffff_0%,_#f5f5f7_62%)]" />
          <div className="absolute left-1/2 top-[18%] w-[58%] -translate-x-1/2 rotate-[-6deg] rounded-[10px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
            <div className="aspect-[3/4] p-6 text-left">
              <div className="mx-auto mb-6 h-8 w-8 rounded-full bg-[#1d1d1f]" />
              <div className="mx-auto h-2 w-28 rounded-full bg-[#1d1d1f]" />
              <div className="mx-auto mt-2 h-1.5 w-20 rounded-full bg-[#d2d2d7]" />
              <div className="mt-8 space-y-2">
                <div className="h-1.5 w-full rounded-full bg-[#e8e8ed]" />
                <div className="h-1.5 w-[88%] rounded-full bg-[#e8e8ed]" />
                <div className="h-1.5 w-[76%] rounded-full bg-[#e8e8ed]" />
              </div>
              <div className="mt-10 h-1.5 w-24 rounded-full bg-[#0071e3]/40" />
            </div>
          </div>
          <div className="absolute left-[18%] top-[28%] hidden w-[42%] rotate-[8deg] rounded-[10px] bg-white/90 shadow-[0_16px_40px_rgba(0,0,0,0.06)] sm:block">
            <div className="aspect-[3/4] p-5">
              <div className="h-1.5 w-16 rounded-full bg-[#d2d2d7]" />
              <div className="mt-4 space-y-2">
                <div className="h-1.5 w-full rounded-full bg-[#ececf0]" />
                <div className="h-1.5 w-[80%] rounded-full bg-[#ececf0]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
