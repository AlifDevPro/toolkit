import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Login | CoverPage",
  description: "Sign in to CoverPage with Google",
};

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md animate-fadeIn">
        <div className="rounded-xl border border-border bg-white p-8 shadow-sm">
          <h1 className="font-heading text-2xl font-semibold">Welcome to CoverPage</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to save your profiles and courses across devices.
          </p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            By signing in, you agree to use CoverPage for academic purposes only.
          </p>
        </div>
      </div>
    </div>
  );
}
