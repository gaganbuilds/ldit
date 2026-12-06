import { requireAdmin } from "@/lib/auth/admin";
import type {
  AdminRole,
  Application,
  ApplicationEvent,
  ApplicationReview,
  ApplicationStatus,
} from "@/types/database";

export interface DashboardStats {
  total: number;
  newCount: number;
  underReview: number;
  shortlisted: number;
  selected: number;
  recentApplications: Pick<
    Application,
    | "id"
    | "application_number"
    | "full_name"
    | "email"
    | "preferred_domain"
    | "status"
    | "created_at"
  >[];
  domainDistribution: { domain: string; count: number; percentage: number }[];
  submissionTrend: { date: string; label: string; count: number }[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { supabase } = await requireAdmin();

  const [
    totalRes,
    newRes,
    underReviewRes,
    shortlistedRes,
    selectedRes,
    recentRes,
    aggRes,
  ] = await Promise.all([
    supabase.from("applications").select("id", { count: "exact", head: true }),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "NEW"),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "UNDER_REVIEW"),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "SHORTLISTED"),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "ACCEPTED"),
    supabase
      .from("applications")
      .select(
        "id, application_number, full_name, email, preferred_domain, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("applications")
      .select("preferred_domain, created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (totalRes.error) throw new Error(totalRes.error.message);
  if (recentRes.error) throw new Error(recentRes.error.message);
  if (aggRes.error) throw new Error(aggRes.error.message);

  const total = totalRes.count ?? 0;
  const rows = aggRes.data ?? [];

  // Domain distribution
  const domainMap = new Map<string, number>();
  for (const row of rows) {
    const domain = row.preferred_domain || "Unspecified";
    domainMap.set(domain, (domainMap.get(domain) ?? 0) + 1);
  }
  const domainDistribution = Array.from(domainMap.entries())
    .map(([domain, count]) => ({
      domain,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Submission trend (grouped by UTC date, latest 7 active dates or last 7 days)
  const dateMap = new Map<string, number>();
  for (const row of rows) {
    const dateKey = new Date(row.created_at).toISOString().slice(0, 10);
    dateMap.set(dateKey, (dateMap.get(dateKey) ?? 0) + 1);
  }

  const submissionTrend = Array.from(dateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, count]) => ({
      date,
      label: new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      count,
    }));

  return {
    total,
    newCount: newRes.count ?? 0,
    underReview: underReviewRes.count ?? 0,
    shortlisted: shortlistedRes.count ?? 0,
    selected: selectedRes.count ?? 0,
    recentApplications: (recentRes.data ?? []) as DashboardStats["recentApplications"],
    domainDistribution,
    submissionTrend,
  };
}

export interface ApplicationsQueryParams {
  search?: string;
  status?: ApplicationStatus | "";
  domain?: string;
  sort?: "newest" | "oldest";
  page?: number;
  pageSize?: number;
}

export interface ApplicationsListResult {
  items: Pick<
    Application,
    | "id"
    | "application_number"
    | "full_name"
    | "email"
    | "college_name"
    | "preferred_domain"
    | "status"
    | "created_at"
  >[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getApplicationsList(
  params: ApplicationsQueryParams
): Promise<ApplicationsListResult> {
  const { supabase } = await requireAdmin();

  const pageSize = Math.min(Math.max(params.pageSize ?? 10, 1), 50);
  const page = Math.max(params.page ?? 1, 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("applications")
    .select(
      "id, application_number, full_name, email, college_name, preferred_domain, status, created_at",
      { count: "exact" }
    );

  const search = params.search?.trim();
  if (search) {
    // Escape commas/wildcards safely for PostgREST .or() filter
    const cleanSearch = search.replace(/[%_,()]/g, "");
    if (cleanSearch) {
      query = query.or(
        `full_name.ilike.%${cleanSearch}%,email.ilike.%${cleanSearch}%,application_number.ilike.%${cleanSearch}%`
      );
    }
  }

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (params.domain) {
    query = query.eq("preferred_domain", params.domain);
  }

  query = query
    .order("created_at", { ascending: params.sort === "oldest" })
    .range(from, to);

  const { data, count, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(Math.ceil(totalCount / pageSize), 1);

  return {
    items: (data ?? []) as ApplicationsListResult["items"],
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

export async function getApplicationById(
  id: string
): Promise<Application | null> {
  const { supabase } = await requireAdmin();

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return null;
  }

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as Application | null) ?? null;
}

export interface ReviewWithAuthor extends ApplicationReview {
  reviewer_name: string;
  reviewer_role: AdminRole | null;
}

export interface EventWithActor extends ApplicationEvent {
  actor_name: string;
  actor_role: AdminRole | null;
}

export interface TimelineEntry {
  id: string;
  type: "submitted" | "status_change" | "review_added";
  timestamp: string;
  title: string;
  subtitle?: string;
  meta?: string;
}

export interface ApplicationDetailData {
  application: Application;
  reviews: ReviewWithAuthor[];
  events: EventWithActor[];
  timeline: TimelineEntry[];
}

export async function getApplicationDetailData(
  id: string
): Promise<ApplicationDetailData | null> {
  const { supabase } = await requireAdmin();

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return null;
  }

  const [appRes, reviewsRes, eventsRes] = await Promise.all([
    supabase.from("applications").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("application_reviews")
      .select(
        "id, application_id, reviewer_id, rating, notes, created_at, updated_at, reviewer:admin_profiles(full_name, role)"
      )
      .eq("application_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("application_events")
      .select(
        "id, application_id, changed_by, old_status, new_status, remarks, created_at, actor:admin_profiles(full_name, role)"
      )
      .eq("application_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (appRes.error) throw new Error(appRes.error.message);
  if (!appRes.data) return null;

  if (reviewsRes.error) throw new Error(reviewsRes.error.message);
  if (eventsRes.error) throw new Error(eventsRes.error.message);

  const application = appRes.data as Application;

  const reviews: ReviewWithAuthor[] = (reviewsRes.data ?? []).map((row) => {
    const reviewerObj = Array.isArray(row.reviewer)
      ? row.reviewer[0]
      : row.reviewer;
    return {
      id: row.id,
      application_id: row.application_id,
      reviewer_id: row.reviewer_id,
      rating: row.rating,
      notes: row.notes,
      created_at: row.created_at,
      updated_at: row.updated_at,
      reviewer_name: reviewerObj?.full_name ?? "Admin",
      reviewer_role: (reviewerObj?.role as AdminRole | undefined) ?? null,
    };
  });

  const events: EventWithActor[] = (eventsRes.data ?? []).map((row) => {
    const actorObj = Array.isArray(row.actor) ? row.actor[0] : row.actor;
    return {
      id: row.id,
      application_id: row.application_id,
      changed_by: row.changed_by,
      old_status: row.old_status as ApplicationStatus | null,
      new_status: row.new_status as ApplicationStatus,
      remarks: row.remarks,
      created_at: row.created_at,
      actor_name: actorObj?.full_name ?? "Admin",
      actor_role: (actorObj?.role as AdminRole | undefined) ?? null,
    };
  });

  const timeline: TimelineEntry[] = [
    {
      id: `submitted-${application.id}`,
      type: "submitted" as const,
      timestamp: application.created_at,
      title: "Application submitted",
      subtitle: `${application.full_name} (${application.application_number})`,
    },
    ...events.map((ev) => ({
      id: `event-${ev.id}`,
      type: "status_change" as const,
      timestamp: ev.created_at,
      title: ev.old_status
        ? `Status changed from ${ev.old_status} to ${ev.new_status}`
        : `Status set to ${ev.new_status}`,
      subtitle: ev.remarks ?? undefined,
      meta: `By ${ev.actor_name}`,
    })),
    ...reviews.map((rev) => ({
      id: `review-${rev.id}`,
      type: "review_added" as const,
      timestamp: rev.created_at,
      title: `Internal review added (${rev.rating}/5)`,
      subtitle: rev.notes ?? undefined,
      meta: `By ${rev.reviewer_name}`,
    })),
  ].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return {
    application,
    reviews,
    events,
    timeline,
  };
}
