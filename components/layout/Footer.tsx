import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-[var(--surface)] py-12">
      <div className="mx-auto max-w-screen-xl px-4 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="font-heading text-lg font-semibold">
              CoverPage
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              Academic document platform for university students.
            </p>
          </div>
          <nav className="flex flex-wrap gap-6">
            <Link href="/assignment" className="text-sm text-muted-foreground hover:text-foreground">
              Assignment
            </Link>
            <Link href="/lab-report" className="text-sm text-muted-foreground hover:text-foreground">
              Lab Report
            </Link>
            <Link href="/project-report" className="text-sm text-muted-foreground hover:text-foreground">
              Project Report
            </Link>
            <Link href="/pdf-tools" className="text-sm text-muted-foreground hover:text-foreground">
              PDF Tools
            </Link>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
              Login
            </Link>
          </nav>
        </div>
        <div className="mt-8 border-t border-border pt-8">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} CoverPage. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
