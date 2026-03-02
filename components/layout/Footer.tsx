import Link from "next/link";
import { DEVELOPER } from "@/lib/developer";
import { Github, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  const { name, email, github, linkedin } = DEVELOPER;

  return (
    <footer className="border-t border-border bg-[var(--surface)] py-12">
      <div className="mx-auto max-w-screen-xl px-4 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Link href="/" className="font-heading text-lg font-semibold">
              DIU Toolkit
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              Free tools for Daffodil International University students.
            </p>
          </div>
          <nav className="flex flex-wrap gap-6">
            <Link href="/assignment" className="text-sm text-muted-foreground hover:text-foreground">
              Assignment
            </Link>
            <Link href="/lab-report" className="text-sm text-muted-foreground hover:text-foreground">
              Lab Report
            </Link>
            <Link href="/final-lab-report" className="text-sm text-muted-foreground hover:text-foreground">
              Final Lab Report
            </Link>
            <Link href="/pdf-tools" className="text-sm text-muted-foreground hover:text-foreground">
              PDF Tools
            </Link>
            <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground">
              About
            </Link>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
              Login
            </Link>
          </nav>
        </div>

        {/* Developer credit */}
        <div className="mt-8 flex flex-col items-center gap-4 border-t border-border pt-8 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Built by</span>
            <Link href="/about" className="text-sm font-medium hover:text-[#4f39f6] hover:underline">
              {name}
            </Link>
            <div className="flex gap-2">
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-[#4f39f6]"
                  aria-label="GitHub"
                >
                  <Github className="size-4" />
                </a>
              )}
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-[#4f39f6]"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="size-4" />
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="text-muted-foreground hover:text-[#4f39f6]"
                  aria-label="Email"
                >
                  <Mail className="size-4" />
                </a>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} DIU Toolkit. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
