import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { LoadingState } from "@/components/ui";
import { requireAdmin } from "@/lib/auth/admin";

async function ProtectedAdminGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { adminProfile } = await requireAdmin();
  return <AdminShell adminProfile={adminProfile}>{children}</AdminShell>;
}

export default function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<LoadingState variant="page" label="Verifying admin session..." />}>
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
