export const BRAND_LOGO_SETTING_KEY = "brand_logo_data_url";
export const BRAND_LOGO_MAX_BYTES = 1 * 1024 * 1024;
export const BRAND_LOGO_ALLOWED_MIME = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type BrandLogoMime = (typeof BRAND_LOGO_ALLOWED_MIME)[number];

export type BrandLogoErrorCode =
  | "missing_file"
  | "invalid_type"
  | "too_large"
  | "invalid_file";

export interface BrandLogoValidationSuccess {
  ok: true;
  mime: BrandLogoMime;
  bytes: Uint8Array;
  dataUrl: string;
}

export interface BrandLogoValidationFailure {
  ok: false;
  error: BrandLogoErrorCode;
}

export type BrandLogoValidationResult =
  | BrandLogoValidationSuccess
  | BrandLogoValidationFailure;

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

export function isBrandLogoMime(value: string | null | undefined): value is BrandLogoMime {
  return !!value && (BRAND_LOGO_ALLOWED_MIME as readonly string[]).includes(value);
}

export function normalizeBrandLogoMime(value: string | null | undefined): string | null {
  if (!value) return null;
  const mime = value.trim().toLowerCase();
  if (mime === "image/jpg") return "image/jpeg";
  return mime;
}

function startsWith(bytes: Uint8Array, magic: number[]): boolean {
  if (bytes.length < magic.length) return false;
  return magic.every((value, index) => bytes[index] === value);
}

export function detectBrandLogoMime(bytes: Uint8Array): BrandLogoMime | null {
  if (startsWith(bytes, PNG_MAGIC)) return "image/png";
  if (startsWith(bytes, JPEG_MAGIC)) return "image/jpeg";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  if (typeof Buffer !== "undefined") {
    return Uint8Array.from(Buffer.from(base64, "base64"));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function bytesToDataUrl(bytes: Uint8Array, mime: BrandLogoMime): string {
  return `data:${mime};base64,${bytesToBase64(bytes)}`;
}

export function validateBrandLogoBytes(
  bytes: Uint8Array,
  declaredMime?: string | null,
  declaredSize?: number,
): BrandLogoValidationResult {
  const size = declaredSize ?? bytes.byteLength;
  if (size > BRAND_LOGO_MAX_BYTES || bytes.byteLength > BRAND_LOGO_MAX_BYTES) {
    return { ok: false, error: "too_large" };
  }
  if (bytes.byteLength === 0) {
    return { ok: false, error: "invalid_file" };
  }

  const normalizedDeclared = normalizeBrandLogoMime(declaredMime);
  if (normalizedDeclared && !isBrandLogoMime(normalizedDeclared)) {
    return { ok: false, error: "invalid_type" };
  }

  const detected = detectBrandLogoMime(bytes);
  if (!detected) {
    return { ok: false, error: "invalid_file" };
  }
  if (normalizedDeclared && normalizedDeclared !== detected) {
    return { ok: false, error: "invalid_file" };
  }

  return {
    ok: true,
    mime: detected,
    bytes,
    dataUrl: bytesToDataUrl(bytes, detected),
  };
}

export function parseBrandLogoDataUrl(dataUrl: string): BrandLogoValidationResult {
  const match = /^data:([^;,]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl.trim());
  if (!match) {
    return { ok: false, error: "invalid_file" };
  }
  const declaredMime = normalizeBrandLogoMime(match[1]);
  if (!declaredMime || !isBrandLogoMime(declaredMime)) {
    return { ok: false, error: "invalid_type" };
  }
  try {
    const bytes = base64ToBytes(match[2].replace(/\s+/g, ""));
    return validateBrandLogoBytes(bytes, declaredMime);
  } catch {
    return { ok: false, error: "invalid_file" };
  }
}

export async function validateBrandLogoFile(file: File): Promise<BrandLogoValidationResult> {
  if (file.size > BRAND_LOGO_MAX_BYTES) {
    return { ok: false, error: "too_large" };
  }
  const declared = normalizeBrandLogoMime(file.type);
  if (declared && !isBrandLogoMime(declared)) {
    return { ok: false, error: "invalid_type" };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  return validateBrandLogoBytes(bytes, file.type, file.size);
}
