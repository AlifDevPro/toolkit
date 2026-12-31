import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to DIU Toolkit with Google",
};

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-[calc(100vh-48px)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-[420px] animate-fadeIn text-center">
        <h1 className="apple-headline text-[40px] sm:text-[48px]">Sign in.</h1>
        <p className="apple-subhead mt-3">
          Save profiles and courses across devices. Everything else stays free without an account.
        </p>
        <div className="mt-10">
          <LoginForm />
        </div>
        <p className="mt-8 text-[12px] leading-relaxed text-[#86868b]">
          By signing in, you agree to use DIU Toolkit for academic purposes only.
        </p>
      </div>
    </div>
  );
}
