import { Suspense, type ReactNode } from "react";

import { AdminSidebar } from "@/components/ferreteria/admin/admin-sidebar";
import { requireAdmin } from "@/lib/auth/require-admin";

function AdminLoading() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-20" role="status">
      <div className="text-center">
        <div className="mx-auto size-9 animate-pulse rounded-full bg-field" />
        <p className="mt-4 text-sm font-semibold text-muted">Validando acceso…</p>
      </div>
    </div>
  );
}

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="flex flex-1 flex-col bg-background lg:flex-row">
      <AdminSidebar adminName={admin.name} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}
