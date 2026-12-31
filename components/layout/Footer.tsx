import Link from "next/link";
import { DEVELOPER } from "@/lib/developer";

export default function Footer() {
  const { name } = DEVELOPER;

  return (
    <footer className="bg-[#f5f5f7] text-[#6e6e73]">
      <div className="mx-auto max-w-[1024px] px-4 py-10 md:px-6">
        <p className="border-b border-[#d2d2d7] pb-4 text-[12px] leading-relaxed">
          DIU Toolkit is a free academic workspace for Daffodil International University students.
          Cover pages, lab reports, and PDF tools — no signup required.
        </p>

        <div className="grid grid-cols-2 gap-8 py-8 sm:grid-cols-4">
          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Tools</p>
            <ul className="space-y-2 text-[12px]">
              <li><Link href="/assignment" className="hover:underline">Assignment</Link></li>
              <li><Link href="/lab-report" className="hover:underline">Lab Report</Link></li>
              <li><Link href="/final-lab-report" className="hover:underline">Final Lab Report</Link></li>
              <li><Link href="/pdf-tools" className="hover:underline">PDF Tools</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Account</p>
            <ul className="space-y-2 text-[12px]">
              <li><Link href="/login" className="hover:underline">Sign in</Link></li>
              <li><Link href="/profile" className="hover:underline">Profile</Link></li>
              <li><Link href="/settings" className="hover:underline">Settings</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">DIU Toolkit</p>
            <ul className="space-y-2 text-[12px]">
              <li><Link href="/about" className="hover:underline">About</Link></li>
              <li><Link href="/" className="hover:underline">Home</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#1d1d1f]">Made for</p>
            <p className="text-[12px] leading-relaxed">
              Students at Daffodil International University who want documents ready, without the busywork.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#d2d2d7] pt-4 text-[12px] sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright © {new Date().getFullYear()} DIU Toolkit. All rights reserved.</p>
          <p>
            Built by{" "}
            <Link href="/about" className="text-[#1d1d1f] hover:underline">
              {name}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
