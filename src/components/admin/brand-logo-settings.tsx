"use client";

import { useRef, useState } from "react";
import { ImagePlus, RotateCcw, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/layout/brand-mark";
import { useBranding } from "@/components/layout/branding-provider";
import { useLocale } from "@/components/layout/locale-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BRAND_LOGO_MAX_BYTES,
  validateBrandLogoFile,
  type BrandLogoErrorCode,
} from "@/lib/branding";
import { cn } from "cn";

function errorMessage(
  error: BrandLogoErrorCode,
  dict: ReturnType<typeof useLocale>["dict"],
): string {
  if (error === "too_large") return dict.admin.logoTooLarge;
  if (error === "invalid_type") return dict.admin.logoInvalidType;
  if (error === "missing_file") return dict.admin.logoMissingFile;
  return dict.admin.logoInvalidFile;
}

export function BrandLogoSettings() {
  const { dict } = useLocale();
  const { logoDataUrl, setLogoDataUrl } = useBranding();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string>("");

  const previewLogo = pendingPreview ?? logoDataUrl;

  async function stageFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setStatus("");
    const result = await validateBrandLogoFile(file);
    if (!result.ok) {
      setPendingFile(null);
      setPendingPreview(null);
      setError(errorMessage(result.error, dict));
      return;
    }
    setPendingFile(file);
    setPendingPreview(result.dataUrl);
  }

  async function saveLogo() {
    if (!pendingFile) {
      setError(dict.admin.logoMissingFile);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", pendingFile);
      const res = await fetch("/api/admin/branding/logo", {
        method: "POST",
        body: form,
      });
      const body = (await res.json()) as {
        ok?: boolean;
        error?: BrandLogoErrorCode;
        logoDataUrl?: string;
      };
      if (!res.ok || !body.logoDataUrl) {
        setError(errorMessage(body.error ?? "invalid_file", dict));
        return;
      }
      setLogoDataUrl(body.logoDataUrl);
      setPendingFile(null);
      setPendingPreview(null);
      setStatus(dict.admin.logoSaved);
      router.refresh();
    } catch {
      setError(dict.common.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  async function resetLogo() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/branding/logo", { method: "DELETE" });
      if (!res.ok) {
        setError(dict.common.saveFailed);
        return;
      }
      setLogoDataUrl(null);
      setPendingFile(null);
      setPendingPreview(null);
      setStatus(dict.admin.logoReset);
      router.refresh();
    } catch {
      setError(dict.common.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="surface-card">
      <CardHeader>
        <CardTitle>{dict.admin.brandLogo}</CardTitle>
        <p className="text-sm text-muted-foreground">{dict.admin.brandLogoHelp}</p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-medium">{dict.admin.brandLogoPreview}</p>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-[#f7f6f1] p-4 text-[#1c2430]">
              <p className="mb-3 text-xs font-medium tracking-wide uppercase opacity-70">
                {dict.admin.brandLogoLight}
              </p>
              <div className="flex items-center gap-2.5">
                <BrandMark logoDataUrl={previewLogo} />
                <span>
                  <p className="text-sm font-semibold">{dict.brand.org}</p>
                  <p className="text-xs opacity-70">{dict.brand.name}</p>
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#1b1f27] p-4 text-[#f4f1ea]">
              <p className="mb-3 text-xs font-medium tracking-wide uppercase opacity-70">
                {dict.admin.brandLogoDark}
              </p>
              <div className="flex items-center gap-2.5">
                <BrandMark logoDataUrl={previewLogo} />
                <span>
                  <p className="text-sm font-semibold">{dict.brand.org}</p>
                  <p className="text-xs opacity-70">{dict.brand.name}</p>
                </span>
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {previewLogo ? dict.admin.logoCurrentCustom : dict.admin.logoCurrentDefault}
          </p>
        </div>

        <div
          className={cn(
            "rounded-xl border border-dashed p-5 text-center transition-colors",
            dragOver ? "border-primary bg-accent/50" : "border-border bg-muted/30",
          )}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            void stageFile(event.dataTransfer.files[0]);
          }}
        >
          <ImagePlus className="mx-auto mb-2 size-6 text-muted-foreground" />
          <p className="text-sm font-medium">{dict.admin.dropLogo}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dict.admin.logoConstraints.replace(
              "{max}",
              String(Math.round(BRAND_LOGO_MAX_BYTES / (1024 * 1024))),
            )}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(event) => {
              void stageFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            onClick={() => inputRef.current?.click()}
          >
            <Upload />
            {dict.admin.chooseFile}
          </Button>
        </div>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        {status ? (
          <p className="text-sm text-muted-foreground" role="status">
            {status}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => void saveLogo()} disabled={busy || !pendingFile}>
            {dict.admin.saveLogo}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void resetLogo()}
            disabled={busy || (!logoDataUrl && !pendingPreview)}
          >
            <RotateCcw />
            {dict.admin.resetLogo}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
