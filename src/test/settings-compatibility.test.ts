import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { normalizeSettings, settingsQuery } from "@/lib/data";

describe("Settings compatibility", () => {
  it("normalizes an older cached contact object before any contact view reads it", () => {
    const client = new QueryClient();
    client.setQueryData(["settings"], { contact: { email: "sales@tauperegam.com", phone: "+234 803 782 8351" }, homepage: { headline: "Peregam", subtext: "Tiles" }, showrooms: [] });
    const observer = new QueryObserver(client, settingsQuery());
    const settings = observer.getCurrentResult().data;
    expect(settings?.contact.phones).toEqual(["+234 803 782 8351", "+234 816 044 5113"]);
    expect(settings?.contact.emails).toEqual(["sales@tauperegam.com", "info@peregam.com"]);
    expect(settings?.legacy_product_slugs).toEqual([]);
    client.clear();
  });
  it("handles null contact arrays without crashing", () => {
    const settings = normalizeSettings({ contact: { phones: null, emails: null } });
    expect(settings.contact.phones).toHaveLength(2);
    expect(settings.contact.emails).toHaveLength(2);
  });
  it("preserves current valid contact arrays", () => {
    expect(normalizeSettings({ contact: { phones: ["+234 816 044 5113"], emails: ["info@peregam.com"] } }).contact.phones).toEqual(["+234 816 044 5113"]);
  });
});