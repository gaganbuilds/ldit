import { NextResponse } from "next/server";
import {
  UUID_REGEX,
  VALID_APPLICATION_STATUSES,
} from "@/lib/admin/constants";
import { sanitizeText } from "@/lib/applications/validation";
import { requireAdminApi } from "@/lib/auth/admin";
import type { ApplicationStatus } from "@/types/database";

export async function PATCH(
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
  const newStatus = sanitizeText(body.status, 40) as ApplicationStatus;
  const remarks = sanitizeText(body.remarks, 1000);

  if (!VALID_APPLICATION_STATUSES.has(newStatus)) {
    return NextResponse.json(
      { error: "Invalid application status." },
      { status: 400 }
    );
  }

  const { supabase, userId } = auth;

  const { data: existing, error: fetchError } = await supabase
    .from("applications")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json(
      { error: "Unable to load application." },
      { status: 500 }
    );
  }

  if (!existing) {
    return NextResponse.json(
      { error: "Application not found." },
      { status: 404 }
    );
  }

  const oldStatus = existing.status as ApplicationStatus;
  if (oldStatus === newStatus) {
    return NextResponse.json(
      { error: "Application is already in this status." },
      { status: 400 }
    );
  }

  const { error: updateError } = await supabase
    .from("applications")
    .update({ status: newStatus })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json(
      { error: "Failed to update application status." },
      { status: 500 }
    );
  }

  const { error: eventError } = await supabase
    .from("application_events")
    .insert({
      application_id: id,
      changed_by: userId,
      old_status: oldStatus,
      new_status: newStatus,
      remarks: remarks || null,
    });

  if (eventError) {
    // Compensating rollback so application status and audit log stay consistent
    await supabase
      .from("applications")
      .update({ status: oldStatus })
      .eq("id", id);

    return NextResponse.json(
      {
        error:
          "Unable to record the status audit event. The status change was reverted; please try again.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    id,
    oldStatus,
    newStatus,
  });
}
