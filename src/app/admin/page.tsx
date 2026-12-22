import { Suspense } from "react";
import { AdminManager } from "@/components/admin/admin-manager";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <AdminManager />
    </Suspense>
  );
}
