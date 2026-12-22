import { describe, expect, it } from "vitest";
import {
  BRAND_LOGO_MAX_BYTES,
  bytesToDataUrl,
  detectBrandLogoMime,
  parseBrandLogoDataUrl,
  validateBrandLogoBytes,
} from "../src/lib/branding";

function pngBytes(extra = 8): Uint8Array {
  return Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...Array(extra).fill(0)]);
}

function jpegBytes(extra = 8): Uint8Array {
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, ...Array(extra).fill(0)]);
}

function webpBytes(extra = 4): Uint8Array {
  return Uint8Array.from([
    0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, ...Array(extra).fill(0),
  ]);
}

describe("brand logo validation", () => {
  it("accepts PNG, JPEG, and WebP magic bytes", () => {
    expect(detectBrandLogoMime(pngBytes())).toBe("image/png");
    expect(detectBrandLogoMime(jpegBytes())).toBe("image/jpeg");
    expect(detectBrandLogoMime(webpBytes())).toBe("image/webp");

    expect(validateBrandLogoBytes(pngBytes(), "image/png").ok).toBe(true);
    expect(validateBrandLogoBytes(jpegBytes(), "image/jpeg").ok).toBe(true);
    expect(validateBrandLogoBytes(webpBytes(), "image/webp").ok).toBe(true);
  });

  it("rejects disallowed MIME types and mismatched magic bytes", () => {
    expect(validateBrandLogoBytes(pngBytes(), "image/gif")).toEqual({
      ok: false,
      error: "invalid_type",
    });
    expect(validateBrandLogoBytes(pngBytes(), "image/jpeg")).toEqual({
      ok: false,
      error: "invalid_file",
    });
    expect(validateBrandLogoBytes(Uint8Array.from([0x25, 0x50, 0x44, 0x46]), "image/png")).toEqual({
      ok: false,
      error: "invalid_file",
    });
  });

  it("rejects files larger than 1 MB", () => {
    const oversized = new Uint8Array(BRAND_LOGO_MAX_BYTES + 1);
    oversized.set(pngBytes(), 0);
    expect(validateBrandLogoBytes(oversized, "image/png")).toEqual({
      ok: false,
      error: "too_large",
    });
  });

  it("parses a valid data URL and rejects invalid payloads", () => {
    const dataUrl = bytesToDataUrl(pngBytes(), "image/png");
    const parsed = parseBrandLogoDataUrl(dataUrl);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.mime).toBe("image/png");

    expect(parseBrandLogoDataUrl("data:image/gif;base64,AAAA")).toEqual({
      ok: false,
      error: "invalid_type",
    });
    expect(parseBrandLogoDataUrl("not-a-data-url")).toEqual({
      ok: false,
      error: "invalid_file",
    });
  });
});
