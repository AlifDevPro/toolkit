import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileEdit } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/5 via-surface to-accent/5 px-6 py-20 sm:px-12 sm:py-28">
      {/* Subtle animated background shapes */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-2xl" />
      </div>

      <div className="relative animate-fadeIn">
        <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Generate Academic Cover Pages in Seconds
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          Stop wasting time. Smart profiles, instant teacher search, free PDF
          merging — all in one place.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Button asChild size="lg" className="rounded-lg px-6 py-2.5 font-medium">
            <Link href="/assignment" className="gap-2">
              Generate Cover Page
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-lg border-primary px-6 py-2.5 font-medium text-primary hover:bg-surface"
          >
            <Link href="/pdf-tools" className="gap-2">
              <FileEdit className="size-4" />
              Edit PDF Free
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
