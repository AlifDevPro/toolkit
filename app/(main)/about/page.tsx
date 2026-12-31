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
    <div className="bg-white">
      <section className="px-4 pb-16 pt-20 text-center md:pt-28">
        <p className="text-[17px] font-semibold text-[#1d1d1f]">About</p>
        <h1 className="apple-headline mx-auto mt-2 max-w-3xl text-[40px] sm:text-[56px] md:text-[64px]">
          Made for DIU students.
        </h1>
        <p className="apple-subhead mx-auto mt-5 max-w-2xl">
          DIU Toolkit is a free academic workspace for Daffodil International University.
          Cover pages, teacher search, saved profiles, and PDF tools — in one calm place.
        </p>
      </section>

      <section className="bg-[#f5f5f7] px-4 py-20">
        <div className="mx-auto flex max-w-[720px] flex-col items-center text-center">
          <DeveloperAvatar src={image} name={name} className="size-28" />
          <h2 className="apple-headline mt-8 text-[32px]">{name}</h2>
          <p className="mt-2 text-[17px] text-[#6e6e73]">{role}</p>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[#6e6e73]">{bio}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="flex size-11 items-center justify-center rounded-full bg-white text-[#1d1d1f] transition-colors hover:bg-[#e8e8ed]" aria-label="GitHub">
                <Github className="size-5" />
              </a>
            )}
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className="flex size-11 items-center justify-center rounded-full bg-white text-[#1d1d1f] transition-colors hover:bg-[#e8e8ed]" aria-label="LinkedIn">
                <Linkedin className="size-5" />
              </a>
            )}
            {twitter && (
              <a href={twitter} target="_blank" rel="noopener noreferrer" className="flex size-11 items-center justify-center rounded-full bg-white text-[#1d1d1f] transition-colors hover:bg-[#e8e8ed]" aria-label="Twitter">
                <Twitter className="size-5" />
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className="flex size-11 items-center justify-center rounded-full bg-white text-[#1d1d1f] transition-colors hover:bg-[#e8e8ed]" aria-label="Email">
                <Mail className="size-5" />
              </a>
            )}
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" className="flex size-11 items-center justify-center rounded-full bg-white text-[#1d1d1f] transition-colors hover:bg-[#e8e8ed]" aria-label="Website">
                <Globe className="size-5" />
              </a>
            )}
          </div>
        </div>
      </section>

      <p className="py-10 text-center text-[14px]">
        <Link href="/" className="apple-link">
          Back to home &gt;
        </Link>
      </p>
    </div>
  );
}
