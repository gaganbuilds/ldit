import { NextResponse } from "next/server";
import { UUID_REGEX } from "@/lib/admin/constants";
import { sanitizeText } from "@/lib/applications/validation";
import { requireAdminApi } from "@/lib/auth/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { error: "Invalid application ID." },
      { status: 400 }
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
  const rating = Number(body.rating);
  const notes = sanitizeText(body.notes, 4000);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be an integer between 1 and 5." },
      { status: 400 }
    );
  }

  if (!notes) {
    return NextResponse.json(
      { error: "Review notes cannot be empty." },
      { status: 400 }
    );
  }

  const { supabase, userId } = auth;

  const { data: appExists, error: appError } = await supabase
    .from("applications")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (appError) {
    return NextResponse.json(
      { error: "Unable to verify application." },
      { status: 500 }
    );
  }

  if (!appExists) {
    return NextResponse.json(
      { error: "Application not found." },
      { status: 404 }
    );
  }

  const { data: review, error: insertError } = await supabase
    .from("application_reviews")
    .insert({
      application_id: id,
      reviewer_id: userId,
      rating,
      notes,
    })
    .select("id, application_id, reviewer_id, rating, notes, created_at, updated_at")
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: "Failed to save internal review." },
      { status: 500 }
    );
  }

  return NextResponse.json({ review }, { status: 201 });
}
