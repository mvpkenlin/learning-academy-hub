"use client";

import { usePathname } from "next/navigation";
import { DevBanner } from "@/components/layout/dev-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PwaRegister } from "@/components/layout/pwa-register";

export function AppChrome({
  children,
  localPreview,
}: {
  children: React.ReactNode;
  localPreview: boolean;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      <PwaRegister />
      {isAdmin ? (
        <div className="flex min-h-full flex-1 flex-col">{children}</div>
      ) : (
        <>
          <DevBanner show={localPreview} />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </>
      )}
    </>
  );
}
