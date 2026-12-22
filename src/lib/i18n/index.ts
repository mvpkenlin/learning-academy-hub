import { en, type Dictionary } from "./en";
import { zhHant } from "./zh-Hant";
import { zhHans } from "./zh-Hans";
import { LOCALES, type Locale } from "@/lib/types";

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  "zh-Hant": zhHant,
  "zh-Hans": zhHans,
};

export const LOCALE_COOKIE = "lah_locale";
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function interpolate(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] === undefined ? `{${key}}` : String(vars[key]),
  );
}

export function flattenKeys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") {
    return prefix ? [prefix] : [];
  }
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

export type { Dictionary, Locale };
