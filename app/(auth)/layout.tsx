import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--surface)]">
      <header className="border-b border-border bg-white/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" className="font-heading text-xl font-semibold">
            CoverPage
          </Link>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to home
          </Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
