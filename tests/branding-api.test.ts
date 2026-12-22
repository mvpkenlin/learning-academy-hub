import { afterEach, describe, expect, it, vi } from "vitest";
import { bytesToDataUrl } from "../src/lib/branding";
import { clearBrandLogo, getBrandLogo } from "../src/lib/store";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  io: vi.fn(async () => undefined),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
  }),
}));

function pngBytes(): Uint8Array {
  return Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 1, 2, 3]);
}

function jpegBytes(): Uint8Array {
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 1, 2, 3]);
}

function webpBytes(): Uint8Array {
  return Uint8Array.from([
    0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, 0, 1,
  ]);
}

function fileFromBytes(bytes: Uint8Array, name: string, type: string): File {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new File([copy], name, { type });
}

afterEach(async () => {
  await clearBrandLogo();
});

describe("branding API", () => {
  it("returns a null logo by default", async () => {
    const { GET } = await import("../src/app/api/settings/branding/route");
    const response = await GET();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ logoDataUrl: null });
  });

  it("uploads valid PNG, JPEG, and WebP logos", async () => {
    const { POST } = await import("../src/app/api/admin/branding/logo/route");
    const { GET } = await import("../src/app/api/settings/branding/route");

    for (const [bytes, name, type] of [
      [pngBytes(), "logo.png", "image/png"],
      [jpegBytes(), "logo.jpg", "image/jpeg"],
      [webpBytes(), "logo.webp", "image/webp"],
    ] as const) {
      const form = new FormData();
      form.set("file", fileFromBytes(bytes, name, type));
      const response = await POST(
        new Request("http://localhost/api/admin/branding/logo", {
          method: "POST",
          body: form,
        }),
      );
      expect(response.status).toBe(200);
      const body = (await response.json()) as { ok: boolean; logoDataUrl: string };
      expect(body.ok).toBe(true);
      expect(body.logoDataUrl.startsWith(`data:${type};base64,`)).toBe(true);

      const getResponse = await GET();
      await expect(getResponse.json()).resolves.toEqual({ logoDataUrl: body.logoDataUrl });
    }
  });

  it("accepts a JSON data URL on PUT /api/settings/branding", async () => {
    const { PUT } = await import("../src/app/api/settings/branding/route");
    const dataUrl = bytesToDataUrl(pngBytes(), "image/png");
    const response = await PUT(
      new Request("http://localhost/api/settings/branding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      }),
    );
    expect(response.status).toBe(200);
    await expect(getBrandLogo()).resolves.toBe(dataUrl);
  });

  it("rejects invalid types and oversized files", async () => {
    const { POST } = await import("../src/app/api/admin/branding/logo/route");

    const gifForm = new FormData();
    gifForm.set("file", fileFromBytes(pngBytes(), "logo.gif", "image/gif"));
    const gifResponse = await POST(
      new Request("http://localhost/api/admin/branding/logo", {
        method: "POST",
        body: gifForm,
      }),
    );
    expect(gifResponse.status).toBe(400);
    await expect(gifResponse.json()).resolves.toMatchObject({ error: "invalid_type" });

    const oversized = new Uint8Array(1024 * 1024 + 1);
    oversized.set(pngBytes(), 0);
    const bigForm = new FormData();
    bigForm.set("file", fileFromBytes(oversized, "huge.png", "image/png"));
    const bigResponse = await POST(
      new Request("http://localhost/api/admin/branding/logo", {
        method: "POST",
        body: bigForm,
      }),
    );
    expect(bigResponse.status).toBe(413);
    await expect(bigResponse.json()).resolves.toMatchObject({ error: "too_large" });
  });

  it("resets the logo to the default icon", async () => {
    const { POST, DELETE } = await import("../src/app/api/admin/branding/logo/route");
    const form = new FormData();
    form.set("file", fileFromBytes(pngBytes(), "logo.png", "image/png"));
    await POST(
      new Request("http://localhost/api/admin/branding/logo", {
        method: "POST",
        body: form,
      }),
    );
    expect(await getBrandLogo()).toBeTruthy();

    const reset = await DELETE();
    expect(reset.status).toBe(200);
    await expect(reset.json()).resolves.toEqual({ ok: true, logoDataUrl: null });
    await expect(getBrandLogo()).resolves.toBeNull();
  });
});
