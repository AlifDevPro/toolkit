import Link from "next/link";
import { FileText, FlaskConical, BarChart3, Scissors } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

const services = [
  {
    href: "/assignment",
    icon: FileText,
    title: "Assignment Cover Page",
    description: "Professional cover pages for your assignments with auto-filled teacher info.",
  },
  {
    href: "/lab-report",
    icon: FlaskConical,
    title: "Lab Report Cover Page",
    description: "Lab report covers with experiment details and partner names.",
  },
  {
    href: "/project-report",
    icon: BarChart3,
    title: "Project Report Cover Page",
    description: "Project reports with group members and supervisor info.",
  },
  {
    href: "/pdf-tools",
    icon: Scissors,
    title: "PDF Edit & Merge",
    description: "Merge, reorder, and edit PDF pages—completely free.",
  },
];

export default function ServiceCards() {
  return (
    <section className="animate-fadeIn">
      <h2 className="font-heading mb-8 text-3xl font-semibold">Services</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <Link key={service.href} href={service.href}>
            <Card className="h-full rounded-xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
              <CardHeader className="pb-2">
                <service.icon className="size-10 text-primary" aria-hidden />
                <h3 className="font-heading mt-2 text-xl font-semibold">{service.title}</h3>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-muted-foreground">{service.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Get started
                  <ArrowRight className="size-4" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
