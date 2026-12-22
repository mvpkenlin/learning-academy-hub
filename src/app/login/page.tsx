import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { PageContainer } from "@/components/layout/page-container";

export default function LoginPage() {
  return (
    <PageContainer className="py-10">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <AuthForm mode="login" />
      </Suspense>
    </PageContainer>
  );
}
