import { NextResponse } from "next/server";
import { VALID_APPLICATION_STATUSES } from "@/lib/admin/constants";
import { requireAdminApi } from "@/lib/auth/admin";

function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);

  // Neutralize CSV formula injection (OWASP) for values starting with =, +, -, @, tab, or CR
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (
    str.includes(",") ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const status = url.searchParams.get("status")?.trim() ?? "";
  const domain = url.searchParams.get("domain")?.trim() ?? "";
  const sort = url.searchParams.get("sort") === "oldest" ? "oldest" : "newest";

  const { supabase } = auth;

  let query = supabase
    .from("applications")
    .select(
      "application_number, full_name, email, phone, college_name, degree, preferred_domain, status, created_at"
    );

  if (search) {
    const cleanSearch = search.replace(/[%_,()]/g, "");
    if (cleanSearch) {
      query = query.or(
        `full_name.ilike.%${cleanSearch}%,email.ilike.%${cleanSearch}%,application_number.ilike.%${cleanSearch}%`
      );
    }
  }

  if (status && VALID_APPLICATION_STATUSES.has(status)) {
    query = query.eq("status", status);
  }

  if (domain) {
    query = query.eq("preferred_domain", domain);
  }

  query = query.order("created_at", { ascending: sort === "oldest" });

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Failed to export applications." },
      { status: 500 }
    );
  }

  const headers = [
    "Application Number",
    "Name",
    "Email",
    "Phone",
    "College",
    "Degree",
    "Domain",
    "Status",
    "Submission Date",
  ];

  const rows = (data ?? []).map((row) => [
    escapeCsvValue(row.application_number),
    escapeCsvValue(row.full_name),
    escapeCsvValue(row.email),
    escapeCsvValue(row.phone),
    escapeCsvValue(row.college_name),
    escapeCsvValue(row.degree),
    escapeCsvValue(row.preferred_domain),
    escapeCsvValue(row.status),
    escapeCsvValue(new Date(row.created_at).toISOString()),
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
    "\r\n"
  );

  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ldit-applications-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
