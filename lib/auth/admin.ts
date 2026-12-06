import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AdminProfile } from "@/types/database";

export interface AdminContext {
  userId: string;
  userEmail: string;
  adminProfile: AdminProfile;
  supabase: Awaited<ReturnType<typeof createClient>>;
}

/**
 * Verifies on the server that the current request has a valid Supabase Auth
 * session AND that the authenticated user's UUID exists in `admin_profiles`
 * with an ADMIN or SUPER_ADMIN role.
 */
export async function requireAdmin(): Promise<AdminContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("id, full_name, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[requireAdmin] admin_profiles query failed", {
      userId: user.id,
      code: profileError.code,
      message: profileError.message,
    });
    redirect("/admin/login?error=unauthorized");
  }

  const normalizedRole =
    typeof profile?.role === "string" ? profile.role.trim() : "";

  if (
    !profile ||
    (normalizedRole !== "ADMIN" && normalizedRole !== "SUPER_ADMIN")
  ) {
    console.warn("[requireAdmin] user not authorised", {
      userId: user.id,
      hasProfile: Boolean(profile),
      role: normalizedRole || null,
    });
    redirect("/admin/login?error=unauthorized");
  }

  return {
    userId: user.id,
    userEmail: user.email ?? "",
    adminProfile: profile as AdminProfile,
    supabase,
  };
}

export type AdminApiAuthResult =
  | ({ ok: true } & AdminContext)
  | { ok: false; status: 401 | 403; error: string };

/**
 * Verifies admin authentication and `admin_profiles` membership for API routes,
 * returning structured 401/403 errors instead of redirecting.
 */
export async function requireAdminApi(): Promise<AdminApiAuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("id, full_name, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[requireAdminApi] admin_profiles query failed", {
      userId: user.id,
      code: profileError.code,
      message: profileError.message,
    });
    return {
      ok: false,
      status: 403,
      error: "Unable to verify administrator permissions.",
    };
  }

  const normalizedRole =
    typeof profile?.role === "string" ? profile.role.trim() : "";

  if (
    !profile ||
    (normalizedRole !== "ADMIN" && normalizedRole !== "SUPER_ADMIN")
  ) {
    console.warn("[requireAdminApi] user not authorised", {
      userId: user.id,
      hasProfile: Boolean(profile),
      role: normalizedRole || null,
    });
    return {
      ok: false,
      status: 403,
      error: "You do not have administrator permissions for this action.",
    };
  }

  return {
    ok: true,
    userId: user.id,
    userEmail: user.email ?? "",
    adminProfile: profile as AdminProfile,
    supabase,
  };
}
