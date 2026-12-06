import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  type ApplicationFormValues,
  sanitizeOptionalUrl,
  sanitizeText,
  validateAllSteps,
} from "@/lib/applications/validation";

interface SupabaseErrorLike {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
}

function classifyDatabaseError(err: SupabaseErrorLike): {
  status: number;
  category: string;
  clientMessage: string;
} {
  const code = err.code ?? "";
  const msg = (err.message ?? "").toLowerCase();

  // Duplicate email unique constraint
  if (code === "23505" && msg.includes("email")) {
    return {
      status: 409,
      category: "duplicate_email",
      clientMessage:
        "An application with this email address has already been submitted. For assistance, please contact learndepthacademy@gmail.com.",
    };
  }

  // Application number generation collision or missing sequence/function
  if (
    (code === "23505" && msg.includes("application_number")) ||
    msg.includes("next_application_number") ||
    msg.includes("litf_application_seq")
  ) {
    return {
      status: 500,
      category: "application_number_generation",
      clientMessage:
        "Unable to generate a unique application number right now. Please try again in a moment.",
    };
  }

  // Missing table, column, function, or PostgREST schema cache miss
  if (
    code === "42P01" ||
    code === "42703" ||
    code === "42883" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  ) {
    return {
      status: 500,
      category: "missing_schema_or_migration",
      clientMessage:
        "Application submission is temporarily unavailable while database setup is being finalized. Please try again later.",
    };
  }

  // Invalid API key, permission denied, or network/connection error
  if (
    code === "42501" ||
    msg.includes("invalid api key") ||
    msg.includes("jwt") ||
    msg.includes("permission denied") ||
    msg.includes("fetch failed") ||
    msg.includes("econnrefused") ||
    msg.includes("enotfound")
  ) {
    return {
      status: 503,
      category: "database_connection_or_config",
      clientMessage:
        "Application service is temporarily unavailable due to a server configuration or connection issue. Please try again later.",
    };
  }

  return {
    status: 500,
    category: "unexpected_database_error",
    clientMessage:
      "We could not process your application right now. Please try again in a moment.",
  };
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`apply:${clientIp}`, 10, 10 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many submission attempts. Please wait a few minutes before trying again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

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

    const rawSkills = Array.isArray(body.skills)
      ? body.skills
          .map((item) => sanitizeText(item, 80))
          .filter((item) => item.length > 0)
      : [];

    const uniqueSkills = Array.from(new Set(rawSkills)).slice(0, 30);

    const sanitizedValues: ApplicationFormValues = {
      full_name: sanitizeText(body.full_name, 150),
      email: sanitizeText(body.email, 254).toLowerCase(),
      phone: sanitizeText(body.phone, 30),
      city: sanitizeText(body.city, 100),
      state: sanitizeText(body.state, 100),
      college_name: sanitizeText(body.college_name, 200),
      degree: sanitizeText(body.degree, 120),
      branch: sanitizeText(body.branch, 150),
      current_year_of_study: sanitizeText(body.current_year_of_study, 60),
      graduation_year: sanitizeText(String(body.graduation_year ?? ""), 10),
      preferred_domain: sanitizeText(body.preferred_domain, 120),
      secondary_domain: sanitizeText(body.secondary_domain, 120),
      skills: uniqueSkills,
      tools_used: sanitizeText(body.tools_used, 1000),
      experience: sanitizeText(body.experience, 3000),
      linkedin_url: sanitizeOptionalUrl(body.linkedin_url) ?? "",
      github_url: sanitizeOptionalUrl(body.github_url) ?? "",
      portfolio_url: sanitizeOptionalUrl(body.portfolio_url) ?? "",
      motivation: sanitizeText(body.motivation, 4000),
      learning_goals: sanitizeText(body.learning_goals, 4000),
      weekly_availability: sanitizeText(
        String(body.weekly_availability ?? ""),
        10
      ),
      availability_start: sanitizeText(body.availability_start, 80),
      declaration_accepted: body.declaration_accepted === true,
    };

    const fieldErrors = validateAllSteps(sanitizedValues);
    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        {
          error: "Please review the highlighted fields and try again.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    let supabaseAdmin;
    try {
      supabaseAdmin = createAdminClient();
    } catch (configError) {
      console.error("[applications-submit] admin client configuration error", {
        message:
          configError instanceof Error ? configError.message : "Unknown error",
      });
      return NextResponse.json(
        {
          error:
            "Application service is temporarily unavailable due to a server configuration issue. Please try again later.",
        },
        { status: 503 }
      );
    }

    // Escape LIKE wildcards so exact email lookup is safe
    const escapedEmailForLike = sanitizedValues.email.replace(/([%_\\])/g, "\\$1");

    // Check for an existing application with the same email (case-insensitive)
    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("applications")
      .select("id")
      .ilike("email", escapedEmailForLike)
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      const classified = classifyDatabaseError(lookupError);
      console.error("[applications-submit] duplicate-email lookup failed", {
        category: classified.category,
        code: lookupError.code ?? null,
        message: lookupError.message ?? null,
        hint: lookupError.hint ?? null,
      });
      return NextResponse.json(
        { error: classified.clientMessage },
        { status: classified.status }
      );
    }

    if (existing) {
      return NextResponse.json(
        {
          error:
            "An application with this email address has already been submitted. For assistance, please contact learndepthacademy@gmail.com.",
        },
        { status: 409 }
      );
    }

    // Insert trusted record; application_number is generated atomically by the DB sequence
    // and status is forced to 'NEW' on the server.
    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("applications")
      .insert({
        full_name: sanitizedValues.full_name,
        email: sanitizedValues.email,
        phone: sanitizedValues.phone,
        city: sanitizedValues.city,
        state: sanitizedValues.state,
        college_name: sanitizedValues.college_name,
        degree: sanitizedValues.degree,
        branch: sanitizedValues.branch,
        current_year_of_study: sanitizedValues.current_year_of_study,
        graduation_year: Number(sanitizedValues.graduation_year),
        preferred_domain: sanitizedValues.preferred_domain,
        secondary_domain: sanitizedValues.secondary_domain || null,
        skills: sanitizedValues.skills,
        tools_used: sanitizedValues.tools_used || null,
        experience: sanitizedValues.experience,
        linkedin_url: sanitizedValues.linkedin_url || null,
        github_url: sanitizedValues.github_url || null,
        portfolio_url: sanitizedValues.portfolio_url || null,
        motivation: sanitizedValues.motivation,
        learning_goals: sanitizedValues.learning_goals,
        weekly_availability: Number(sanitizedValues.weekly_availability),
        availability_start: sanitizedValues.availability_start,
        declaration_accepted: true,
        status: "NEW",
      })
      .select("application_number, full_name")
      .single();

    if (insertError) {
      const classified = classifyDatabaseError(insertError);
      console.error("[applications-submit] insert failed", {
        category: classified.category,
        code: insertError.code ?? null,
        message: insertError.message ?? null,
        hint: insertError.hint ?? null,
      });
      return NextResponse.json(
        { error: classified.clientMessage },
        { status: classified.status }
      );
    }

    return NextResponse.json(
      {
        applicationNumber: inserted.application_number,
        fullName: inserted.full_name,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[applications-submit] unexpected error", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred while submitting your application. Please try again.",
      },
      { status: 500 }
    );
  }
}
