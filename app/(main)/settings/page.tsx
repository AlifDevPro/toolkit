import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import SettingsForm from "@/components/profile/SettingsForm";

export const metadata: Metadata = {
  title: "Settings | CoverPage",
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
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900">Settings</h1>
        <SettingsForm session={session} />
      </div>
    </CoverPageLayout>
  );
}
