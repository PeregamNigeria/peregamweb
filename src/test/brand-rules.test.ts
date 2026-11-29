import { describe, expect, it } from "vitest";
import { dealerReference, tileBasketItems, LEGACY_FURNITURE_REDIRECT } from "@/lib/brand-rules";
import { DEFAULT_SETTINGS, whatsappUrl } from "@/lib/data";
import { Route as LegacyCatalog } from "@/routes/furniture";
import { Route as LegacyDetail } from "@/routes/furniture.$";

describe("Peregam business rules", () => {
  it("uses PG-DLR-YYYY-XXXXXX for new dealer references", () => {
    expect(dealerReference("a1b2c3d4-e5f6-7890", 2026)).toBe("PG-DLR-2026-A1B2C3");
  });
  it("keeps tile quantities and units while clearing saved furniture", () => {
    const tile = { catalog: "tiles", quantity: 12, unit: "m²", units: ["m²", "boxes"] };
    expect(tileBasketItems([tile, { catalog: "furniture", quantity: 2, unit: "units", units: ["units"] }])).toEqual([tile]);
  });
  it("redirects legacy furniture URLs to the tile catalog", () => {
    expect(LEGACY_FURNITURE_REDIRECT).toBe("/tiles");
    for (const route of [LegacyCatalog, LegacyDetail]) {
      try {
        // These guards have no inputs; exercise their real redirect behavior.
        const guard = route.options.beforeLoad as (() => never) | undefined;
        guard?.();
        expect.fail("Legacy URL must redirect");
      } catch (redirect) {
        expect((redirect as { options: { to: string; statusCode: number } }).options.to).toBe("/tiles");
        expect((redirect as { options: { statusCode: number } }).options.statusCode).toBe(301);
      }
    }
  });
  it("uses the profile primary phone for WhatsApp", () => {
    expect(DEFAULT_SETTINGS.contact.primary_phone).toBe("+234 803 782 8351");
    expect(new URL(whatsappUrl(DEFAULT_SETTINGS.contact.primary_phone)).pathname).toBe("/2348037828351");
  });
  it("exposes exactly the two approved company phones", () => {
    expect(DEFAULT_SETTINGS.contact.phones).toEqual(["+234 803 782 8351", "+234 816 044 5113"]);
  });
  it("exposes both company contact emails", () => {
    expect(DEFAULT_SETTINGS.contact.emails).toEqual(["sales@tauperegam.com", "info@peregam.com"]);
  });
  it("keeps team profiles unpublished until approval", () => {
    expect(DEFAULT_SETTINGS.team_published).toBe(false);
  });
});