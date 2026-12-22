import { Suspense } from "react";
import { AdminManager } from "@/components/admin/admin-manager";
import { getRequestDictionary } from "@/lib/locale";

async function AdminContent() {
  const { dict } = await getRequestDictionary();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-semibold">{dict.admin.title}</h1>
        <p className="mt-2 text-muted-foreground">{dict.admin.subtitle}</p>
        <p className="mt-1 text-sm text-muted-foreground">{dict.admin.phaseNote}</p>
      </div>
      <AdminManager />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <AdminContent />
    </Suspense>
  );
}
