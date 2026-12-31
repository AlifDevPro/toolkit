import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <p className="text-[17px] font-semibold text-[#1d1d1f]">DIU Toolkit</p>
      <h1 className="apple-headline text-[48px] sm:text-[64px]">Page not found.</h1>
      <p className="apple-subhead max-w-md">The page you are looking for is not here.</p>
      <Link
        href="/"
        className="mt-4 inline-flex h-11 items-center rounded-full bg-[#0071e3] px-6 text-[17px] text-white hover:bg-[#0077ed]"
      >
        Go home
      </Link>
    </div>
  );
}
