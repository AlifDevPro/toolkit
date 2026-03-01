import {
  Save,
  Zap,
  FileCheck,
  Shield,
  Smartphone,
  Clock,
} from "lucide-react";

const features = [
  {
    icon: Save,
    title: "Smart Profiles",
    description: "Your info saved locally and in cloud—zero re-entry.",
  },
  {
    icon: Zap,
    title: "Instant Teacher Search",
    description: "Debounced autocomplete with DB caching.",
  },
  {
    icon: FileCheck,
    title: "Professional Output",
    description: "University-approved cover page formats.",
  },
  {
    icon: Shield,
    title: "Free Forever",
    description: "No subscriptions, no paywalls.",
  },
  {
    icon: Smartphone,
    title: "Mobile Friendly",
    description: "Works on any device, any screen size.",
  },
  {
    icon: Clock,
    title: "Save Time",
    description: "Generate in seconds, not minutes.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="animate-fadeIn py-16">
      <h2 className="font-heading mb-12 text-center text-3xl font-semibold">
        Why CoverPage?
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="flex gap-4 rounded-xl border border-border bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <feature.icon className="size-10 shrink-0 text-primary" aria-hidden />
            <div>
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
