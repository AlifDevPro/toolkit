import { User, Search, Download } from "lucide-react";

const steps = [
  {
    icon: User,
    title: "Fill your info once",
    description: "Saved forever in smart profiles—never re-enter.",
  },
  {
    icon: Search,
    title: "Search your teacher instantly",
    description: "Real-time autocomplete with verified faculty data.",
  },
  {
    icon: Download,
    title: "Download merged PDF",
    description: "Cover + assignment in one file, ready to submit.",
  },
];

export default function HowItWorks() {
  return (
    <section className="animate-fadeIn rounded-2xl bg-surface/50 px-6 py-16">
      <h2 className="font-heading mb-12 text-center text-3xl font-semibold">
        How It Works
      </h2>
      <div className="mx-auto flex max-w-4xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        {steps.map((step, index) => (
          <div key={step.title} className="flex flex-col items-center text-center md:flex-1">
            <div className="relative">
              <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
                <step.icon className="size-8 text-primary" aria-hidden />
              </div>
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-1/2 hidden h-0.5 w-full bg-border md:block md:w-[calc(100%+2rem)]" style={{ transform: "translate(50%, -50%)" }} aria-hidden />
              )}
            </div>
            <div className="mt-4">
              <span className="text-sm font-medium text-primary">Step {index + 1}</span>
              <h3 className="font-heading mt-1 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
