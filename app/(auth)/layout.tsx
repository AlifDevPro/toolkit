import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-[#d2d2d7] bg-white/95 backdrop-blur-xl">
        <nav className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-[18px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
            DIU Toolkit
          </Link>
          <Link href="/" className="text-[14px] font-medium text-[#1d1d1f] hover:text-[#0071e3]">
            Home
          </Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
