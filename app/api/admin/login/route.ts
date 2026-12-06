import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const body = rawBody as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Please enter both your email address and password." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError || !data.user) {
    console.warn("[admin-login] signInWithPassword failed", {
      code: signInError?.code ?? "unknown",
      status: signInError?.status ?? 401,
    });
    return NextResponse.json(
      {
        error:
          signInError?.message === "Invalid login credentials"
            ? "Invalid email address or password."
            : signInError?.message ?? "Unable to sign in. Please try again.",
      },
      { status: 401 }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("id, full_name, role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[admin-login] admin_profiles query failed", {
      userId: data.user.id,
      code: profileError.code,
      message: profileError.message,
    });
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error:
          "Unable to verify administrator permissions. Please ensure database migrations and RLS policies are applied.",
      },
      { status: 500 }
    );
  }

  if (!profile) {
    console.warn("[admin-login] no admin_profiles row found for user", {
      userId: data.user.id,
    });
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error:
          "This account is not authorised to access the LDIT admin portal.",
      },
      { status: 403 }
    );
  }

  const normalizedRole =
    typeof profile.role === "string" ? profile.role.trim() : "";

  if (normalizedRole !== "ADMIN" && normalizedRole !== "SUPER_ADMIN") {
    console.warn("[admin-login] unsupported admin role", {
      userId: data.user.id,
      role: normalizedRole,
    });
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error:
          "This account is not authorised to access the LDIT admin portal.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    ok: true,
    role: normalizedRole,
  });
}
