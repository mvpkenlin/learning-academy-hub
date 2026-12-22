import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { revalidateBrandLogo } from "@/lib/branding-cache";
import {
  brandLogoErrorStatus,
  readBrandLogoFromRequest,
} from "@/lib/branding-request";
import { clearBrandLogo, saveBrandLogo } from "@/lib/store";

export async function POST(request: Request) {
  await requireAdmin();
  const parsed = await readBrandLogoFromRequest(request);
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, error: parsed.error },
      { status: brandLogoErrorStatus(parsed.error) },
    );
  }
  await saveBrandLogo(parsed.dataUrl);
  revalidateBrandLogo();
  return NextResponse.json({ ok: true, logoDataUrl: parsed.dataUrl });
}

export async function DELETE() {
  await requireAdmin();
  await clearBrandLogo();
  revalidateBrandLogo();
  return NextResponse.json({ ok: true, logoDataUrl: null });
}
