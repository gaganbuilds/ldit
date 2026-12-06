"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CloseIcon,
  LayoutIcon,
  LayersIcon,
  MenuIcon,
} from "@/components/ui/Icons";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { AdminProfile } from "@/types/database";

export interface AdminShellProps {
  adminProfile: AdminProfile;
  children: React.ReactNode;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutIcon,
  },
  {
    label: "Applications",
    href: "/admin/applications",
    icon: LayersIcon,
  },
];

export function AdminShell({ adminProfile, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-white">
            LD
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">LDIT Admin</p>
            <p className="text-[11px] text-foreground-muted">
              LDIT Fellowship
            </p>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                )}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div
            aria-disabled="true"
            className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-foreground-muted/70 cursor-not-allowed"
          >
            <span>Settings</span>
            <span className="rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground-muted">
              Soon
            </span>
          </div>
        </nav>
      </div>

      <div className="border-t border-border p-4 space-y-3">
        <div className="rounded-lg border border-border bg-background px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-foreground">
            {adminProfile.full_name}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-accent">
            {adminProfile.role}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center rounded-lg border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50 cursor-pointer"
        >
          {loggingOut ? "Signing out..." : "Log out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-foreground/20 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-border bg-surface shadow-lg">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 rounded-md p-1.5 text-foreground-muted hover:bg-surface-muted cursor-pointer"
            >
              <CloseIcon size={18} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-white">
              LD
            </span>
            <span className="text-sm font-semibold text-foreground">
              LDIT Admin
            </span>
          </div>
          <button
            type="button"
            aria-label="Open sidebar"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface text-foreground hover:bg-surface-muted cursor-pointer"
          >
            <MenuIcon size={18} />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
