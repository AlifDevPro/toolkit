import { ReactNode } from "react";

export default function CoverPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 md:px-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
        {children}
      </div>
    </div>
  );
}
