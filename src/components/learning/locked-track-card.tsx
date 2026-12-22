import Link from "next/link";
import { Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRequestDictionary } from "@/lib/locale";
import { cn } from "cn";

export async function LockedTrackCard({
  nextPath,
  guest,
}: {
  nextPath: string;
  guest: boolean;
}) {
  const { dict } = await getRequestDictionary();
  return (
    <Card className="surface-card mx-auto max-w-xl">
      <CardHeader>
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Lock className="size-4" />
        </div>
        <CardTitle>{dict.access.lockedTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">{dict.access.lockedBody}</p>
        {guest ? (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className={cn(buttonVariants())}
            >
              {dict.nav.signIn}
            </Link>
            <Link
              href={`/register?next=${encodeURIComponent(nextPath)}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              {dict.nav.register}
            </Link>
          </div>
        ) : (
          <p className="text-sm font-medium">{dict.access.requestAccess}</p>
        )}
      </CardContent>
    </Card>
  );
}

export { LockedTrackCard as LockedModuleCard };
