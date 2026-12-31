import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import SettingsForm from "@/components/profile/SettingsForm";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your account settings",
};

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <CoverPageLayout>
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="apple-headline mb-10 text-center text-[40px]">Settings</h1>
        <SettingsForm session={session} />
      </div>
    </CoverPageLayout>
  );
}
