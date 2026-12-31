import { ReactNode } from "react";

export default function CoverPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[#f5f5f7]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-16">{children}</div>
    </div>
  );
}
