import { NextResponse } from "next/server";
import {
  UUID_REGEX,
  VALID_APPLICATION_STATUSES,
} from "@/lib/admin/constants";
import { sanitizeText } from "@/lib/applications/validation";
import { requireAdminApi } from "@/lib/auth/admin";
import type { ApplicationStatus } from "@/types/database";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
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
  const rawIds = Array.isArray(body.ids) ? body.ids : [];

  const uniqueIds = Array.from(
    new Set(
      rawIds.filter(
        (item): item is string =>
          typeof item === "string" && UUID_REGEX.test(item)
      )
    )
  );

  if (uniqueIds.length === 0) {
    return NextResponse.json(
      { error: "Select at least one valid application." },
      { status: 400 }
    );
  }

  if (uniqueIds.length > 50) {
    return NextResponse.json(
      { error: "Bulk updates are limited to 50 applications at a time." },
      { status: 400 }
    );
  }

  if (!VALID_APPLICATION_STATUSES.has(newStatus)) {
    return NextResponse.json(
      { error: "Invalid application status." },
      { status: 400 }
    );
  }

  const { supabase, userId } = auth;

  const { data: existingRows, error: fetchError } = await supabase
    .from("applications")
    .select("id, status")
    .in("id", uniqueIds);

  if (fetchError) {
    return NextResponse.json(
      { error: "Unable to load selected applications." },
      { status: 500 }
    );
  }

  const rowsToUpdate = (existingRows ?? []).filter(
    (row) => row.status !== newStatus
  );

  if (rowsToUpdate.length === 0) {
    return NextResponse.json(
      {
        error: "All selected applications are already in that status.",
      },
      { status: 400 }
    );
  }

  const idsToUpdate = rowsToUpdate.map((r) => r.id);

  const { error: updateError } = await supabase
    .from("applications")
    .update({ status: newStatus })
    .in("id", idsToUpdate);

  if (updateError) {
    return NextResponse.json(
      { error: "Failed to update selected applications." },
      { status: 500 }
    );
  }

  const eventsPayload = rowsToUpdate.map((row) => ({
    application_id: row.id,
    changed_by: userId,
    old_status: row.status as ApplicationStatus,
    new_status: newStatus,
    remarks: remarks || null,
  }));

  const { error: eventError } = await supabase
    .from("application_events")
    .insert(eventsPayload);

  if (eventError) {
    // Compensating rollback per row to keep statuses and audit events consistent
    await Promise.all(
      rowsToUpdate.map((row) =>
        supabase
          .from("applications")
          .update({ status: row.status })
          .eq("id", row.id)
      )
    );

    return NextResponse.json(
      {
        error:
          "Unable to record audit events for the selected applications. Changes were reverted; please try again.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    updatedCount: rowsToUpdate.length,
    skippedCount: uniqueIds.length - rowsToUpdate.length,
  });
}
