import { revalidatePath } from "next/cache";

export function revalidateBrandLogo(): void {
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  revalidatePath("/api/settings/branding");
}
