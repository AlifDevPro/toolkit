import { auth } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await headers();

  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f5f7]">
      <Navbar session={session} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
