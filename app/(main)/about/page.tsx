import { Metadata } from "next";
import Link from "next/link";
import { DEVELOPER } from "@/lib/developer";
import DeveloperAvatar from "@/components/about/DeveloperAvatar";
import { Github, Linkedin, Mail, Globe, Twitter } from "lucide-react";

export const metadata: Metadata = {
  title: "About DIU Toolkit",
  description:
    "About DIU Toolkit — free student productivity platform for Daffodil International University. Cover page generator, PDF merger, and more.",
};

export default function AboutPage() {
  const { name, role, image, bio, email, github, linkedin, twitter, website } = DEVELOPER;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      {/* About CoverPage */}
      <section className="mb-16">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#4f39f6]/20 bg-[#4f39f6]/5 px-4 py-1.5 text-sm font-medium text-[#4f39f6]">
          About the project
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          About{" "}
          <span className="bg-gradient-to-r from-[#4f39f6] to-indigo-600 bg-clip-text text-transparent">
            DIU Toolkit
          </span>
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          DIU Toolkit is a free student productivity platform built specifically for Daffodil
          International University (DIU) students. It helps you generate professional DIU cover
          pages for assignments, lab reports, and final lab reports—with smart profiles, instant
          teacher search, and built-in PDF merging. No more re-typing, no paid tools, just one place
          for your academic documents.
        </p>
      </section>

      {/* Developer / Creator */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#4f39f6]/20 bg-[#4f39f6]/5 px-4 py-1.5 text-sm font-medium text-[#4f39f6]">
          Created by
        </div>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
          <DeveloperAvatar src={image} name={name} />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-heading text-2xl font-semibold text-slate-900">{name}</h2>
            <p className="mt-1 text-slate-500">{role}</p>
            <p className="mt-4 text-slate-600">{bio}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#4f39f6]/40 hover:bg-[#4f39f6]/5 hover:text-[#4f39f6]"
                  aria-label="GitHub"
                >
                  <Github className="size-5" />
                </a>
              )}
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#4f39f6]/40 hover:bg-[#4f39f6]/5 hover:text-[#4f39f6]"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="size-5" />
                </a>
              )}
              {twitter && (
                <a
                  href={twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#4f39f6]/40 hover:bg-[#4f39f6]/5 hover:text-[#4f39f6]"
                  aria-label="Twitter"
                >
                  <Twitter className="size-5" />
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#4f39f6]/40 hover:bg-[#4f39f6]/5 hover:text-[#4f39f6]"
                  aria-label="Email"
                >
                  <Mail className="size-5" />
                </a>
              )}
              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#4f39f6]/40 hover:bg-[#4f39f6]/5 hover:text-[#4f39f6]"
                  aria-label="Website"
                >
                  <Globe className="size-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <p className="mt-8 text-center text-sm text-slate-500">
        <Link href="/" className="hover:text-[#4f39f6] hover:underline">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
