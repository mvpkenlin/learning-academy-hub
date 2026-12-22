import {
  parseBrandLogoDataUrl,
  validateBrandLogoBytes,
  type BrandLogoErrorCode,
  type BrandLogoValidationResult,
} from "@/lib/branding";

export async function readBrandLogoFromRequest(
  request: Request,
): Promise<BrandLogoValidationResult> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = form.get("file") ?? form.get("logo");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "missing_file" };
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    return validateBrandLogoBytes(bytes, file.type, file.size);
  }

  try {
    const body = (await request.json()) as { dataUrl?: unknown };
    if (typeof body?.dataUrl !== "string" || !body.dataUrl.trim()) {
      return { ok: false, error: "missing_file" };
    }
    return parseBrandLogoDataUrl(body.dataUrl);
  } catch {
    return { ok: false, error: "invalid_file" };
  }
}

export function brandLogoErrorStatus(error: BrandLogoErrorCode): number {
  if (error === "too_large") return 413;
  if (error === "missing_file") return 400;
  return 400;
}
