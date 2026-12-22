import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRequestDictionary } from "@/lib/locale";
import { cn } from "cn";

export async function GuestStartCard({
  nextPath,
  moduleId,
}: {
  nextPath: string;
  moduleId: string;
}) {
  const { dict } = await getRequestDictionary();
  const query = `next=${encodeURIComponent(nextPath)}&moduleId=${encodeURIComponent(moduleId)}`;
  return (
    <Card className="surface-card mx-auto max-w-xl">
      <CardHeader>
        <CardTitle>{dict.access.signInToStart}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">{dict.access.guestLesson}</p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/register?${query}`} className={cn(buttonVariants())}>
            {dict.nav.register}
          </Link>
          <Link href={`/login?${query}`} className={cn(buttonVariants({ variant: "outline" }))}>
            {dict.nav.signIn}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
