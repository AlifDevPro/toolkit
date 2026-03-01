import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import CoverPageLayout from "@/components/coverpage/CoverPageLayout";
import ProfileForm from "@/components/profile/ProfileForm";

export const metadata: Metadata = {
  title: "Profile | CoverPage",
  description: "Manage your student profile",
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <CoverPageLayout>
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="font-heading mb-8 text-2xl font-semibold text-gray-900">Profile</h1>
        <ProfileForm />
      </div>
    </CoverPageLayout>
  );
}
