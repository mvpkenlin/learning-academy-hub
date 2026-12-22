"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/layout/locale-provider";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { dict } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  const moduleId = searchParams.get("moduleId");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function messageFor(code: string | undefined) {
    switch (code) {
      case "invalid_credentials":
        return dict.auth.invalidCredentials;
      case "email_taken":
        return dict.auth.emailTaken;
      case "password_short":
        return dict.auth.passwordShort;
      case "password_mismatch":
        return dict.auth.passwordMismatch;
      case "email_invalid":
        return dict.auth.emailInvalid;
      case "name_required":
        return dict.auth.nameRequired;
      case "suspended":
        return dict.auth.suspended;
      default:
        return dict.auth.genericError;
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, confirmPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setError(messageFor(data.error));
      setPending(false);
      return;
    }
    if (moduleId) {
      await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId }),
      });
    }
    router.push(next);
    router.refresh();
  }

  return (
    <Card className="surface-card mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">
          {mode === "register" ? dict.auth.registerTitle : dict.auth.loginTitle}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {mode === "register" ? dict.auth.registerSubtitle : dict.auth.loginSubtitle}
        </p>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={(event) => void onSubmit(event)}>
          {mode === "register" ? (
            <div className="space-y-1.5">
              <Label htmlFor="name">{dict.auth.name}</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
              />
            </div>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="email">{dict.auth.email}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">{dict.auth.password}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              minLength={8}
              required
            />
            {mode === "register" ? (
              <p className="text-xs text-muted-foreground">{dict.auth.passwordHint}</p>
            ) : null}
          </div>
          {mode === "register" ? (
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">{dict.auth.confirmPassword}</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={pending}>
            {mode === "register" ? dict.auth.createAccount : dict.auth.signIn}
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          {mode === "register" ? dict.auth.haveAccount : dict.auth.needAccount}{" "}
          <Link
            href={`${mode === "register" ? "/login" : "/register"}?next=${encodeURIComponent(next)}${moduleId ? `&moduleId=${encodeURIComponent(moduleId)}` : ""}`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            {mode === "register" ? dict.nav.signIn : dict.nav.register}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
