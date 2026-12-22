import { describe, expect, it } from "vitest";
import { dictionaries, flattenKeys } from "../src/lib/i18n";

describe("i18n key parity", () => {
  it("keeps en, zh-Hant, and zh-Hans keys aligned", () => {
    const enKeys = flattenKeys(dictionaries.en).sort();
    const hantKeys = flattenKeys(dictionaries["zh-Hant"]).sort();
    const hansKeys = flattenKeys(dictionaries["zh-Hans"]).sort();
    expect(hantKeys).toEqual(enKeys);
    expect(hansKeys).toEqual(enKeys);
  });
});
