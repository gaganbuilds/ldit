import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Sign in to the LearnDepth Innovation and Technology (LDIT) Administration Portal.",
};

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("id, role")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profile &&
      (profile.role === "ADMIN" || profile.role === "SUPER_ADMIN")
    ) {
      redirect("/admin/dashboard");
    }
  }

  const initialError =
    params.error === "unauthorized"
      ? "Your account does not have administrator permissions for the LDIT portal."
      : null;

  return <AdminLoginForm initialError={initialError} />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mb-8 flex flex-col items-center space-y-2 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white">
          LD
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          LDIT Admin Portal
        </h1>
        <p className="text-sm text-foreground-muted">
          LearnDepth Innovation and Technology Fellowship
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-80 w-full max-w-md animate-pulse rounded-xl border border-border bg-surface" />
        }
      >
        <AdminLoginContent searchParams={searchParams} />
      </Suspense>

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-foreground-muted transition-colors hover:text-accent"
        >
          &larr; Return to public website
        </Link>
      </div>
    </div>
  );
}
