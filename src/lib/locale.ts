import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  getDictionary,
  isLocale,
} from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function getRequestLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getRequestDictionary() {
  const locale = await getRequestLocale();
  return { locale, dict: getDictionary(locale) };
}
