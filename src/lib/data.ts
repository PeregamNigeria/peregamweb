import { COMPANY_DEFAULTS, normalizeCompany, type CompanyContent } from "./company-content";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type ProductWithCats = Product & { category_ids: string[] };
export type Catalog = "tiles" | "furniture";

export const MANUFACTURER_URL = "https://www.tauceramica.com";

export const categoriesQuery = (catalog?: Catalog) =>
  queryOptions({
    queryKey: ["categories", catalog ?? "all"],
    queryFn: async () => {
      let q = supabase.from("categories").select("*").eq("active", true).eq("catalog", "tiles").order("sort_order");
      if (catalog) q = q.eq("catalog", catalog);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

async function attachCats(products: Product[]): Promise<ProductWithCats[]> {
  if (!products.length) return [];
  const { data, error } = await supabase
    .from("product_categories")
    .select("product_id, category_id")
    .in("product_id", products.map((p) => p.id));
  if (error) throw error;
  return products.map((p) => ({
    ...p,
    category_ids: (data ?? []).filter((r) => r.product_id === p.id).flatMap((r) => r.category_id ? [r.category_id] : []),
  }));
}

export const productsQuery = (catalog: Catalog) =>
  queryOptions({
    queryKey: ["products", catalog],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("catalog", catalog)
        .eq("status", "published")
        .order("featured", { ascending: false })
        .order("featured_order")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return attachCats(data);
    },
  });

export const featuredQuery = () =>
  queryOptions({
    queryKey: ["products", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("status", "published")
        .eq("featured", true)
        .eq("catalog", "tiles")
        .order("featured_order")
        .limit(12);
      if (error) throw error;
      return data;
    },
  });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const withCats = (await attachCats([data]))[0];
      if (!withCats) return null;
      let related: Product[] = [];
      if (data.related.length) {
        const r = await supabase.from("products").select("*").in("id", data.related).eq("status", "published").eq("catalog", "tiles");
        related = r.data ?? [];
      }
      if (related.length < 3) {
        const r = await supabase
          .from("products")
          .select("*")
          .eq("catalog", data.catalog)
          .eq("status", "published")
          .neq("id", data.id)
          .limit(4);
        related = [...related, ...(r.data ?? []).filter((x) => !related.some((y) => y.id === x.id))].slice(0, 4);
      }
      return { product: withCats, related };
    },
  });

export type Settings = {
  company: CompanyContent;
  contact: { email: string; phone: string; primary_phone: string; phones: string[]; emails: string[] };
  team_published: boolean;
  team_groups: Record<string, string>;
  legacy_product_slugs: string[];
  showrooms: string[];
  homepage: { headline: string; subtext: string };
};

export const DEFAULT_SETTINGS: Settings = {
  company: COMPANY_DEFAULTS,
  contact: { email: "sales@tauperegam.com", phone: "+234 803 782 8351", primary_phone: "+234 803 782 8351", phones: ["+234 803 782 8351", "+234 816 044 5113"], emails: ["sales@tauperegam.com", "info@peregam.com"] },
  team_published: false,
  team_groups: {},
  legacy_product_slugs: [],
  showrooms: ["Port Harcourt", "Lagos", "Abuja"],
  homepage: {
    headline: "Peregam",
    subtext:
      "Creating beautiful spaces, one tile at a time. Premium Spanish ceramic and porcelain tiles from TAU Cerámica, exclusively distributed in Nigeria.",
  },
};

/** Normalize both fetched settings and pre-revision loader/query-cache snapshots. */
export function normalizeSettings(value: unknown): Settings {
  const object = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
  const strings = (v: unknown, fallback: string[]) => Array.isArray(v) ? v.filter((item): item is string => typeof item === "string" && !!item.trim()) : [...fallback];
  const source = object(value);
  const contact = object(source["contact"]);
  const homepage = object(source["homepage"]);
  const defaults = DEFAULT_SETTINGS.contact;
  return {
    company: normalizeCompany(source["company"]),
    contact: {
      email: typeof contact["email"] === "string" ? contact["email"] : defaults.email,
      phone: typeof contact["phone"] === "string" ? contact["phone"] : defaults.phone,
      primary_phone: typeof contact["primary_phone"] === "string" ? contact["primary_phone"] : defaults.primary_phone,
      phones: strings(contact["phones"], defaults.phones),
      emails: strings(contact["emails"], defaults.emails),
    },
    homepage: {
      headline: typeof homepage["headline"] === "string" ? homepage["headline"] : DEFAULT_SETTINGS.homepage["headline"],
      subtext: typeof homepage["subtext"] === "string" ? homepage["subtext"] : DEFAULT_SETTINGS.homepage["subtext"],
    },
    showrooms: strings(source["showrooms"], DEFAULT_SETTINGS.showrooms),
    team_published: source["team_published"] === true,
    team_groups: Object.fromEntries(Object.entries(object(source["team_groups"])).filter((entry): entry is [string, string] => typeof entry[1] === "string")),
    legacy_product_slugs: strings(source["legacy_product_slugs"], []),
  };
}

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["settings"],
    select: normalizeSettings,
    queryFn: async (): Promise<Settings> => {
      const { data } = await supabase.from("site_settings").select("*");
      const s: Settings = structuredClone(DEFAULT_SETTINGS);
      for (const row of data ?? []) {
        if (row.key === "company") s.company = normalizeCompany(row.value);
        if (row.key === "contact") s.contact = { ...s.contact, ...row.value as Settings["contact"] };
        if (row.key === "primary_phone" && typeof row.value === "string") s.contact.primary_phone = row.value;
        if (row.key === "team_published") s.team_published = row.value === true;
        if (row.key === "team_groups") s.team_groups = row.value as Settings["team_groups"];
        if (row.key === "legacy_product_slugs" && Array.isArray(row.value)) s.legacy_product_slugs = row.value.filter((v): v is string => typeof v === "string");
        if (row.key === "showrooms") s.showrooms = row.value as string[];
        if (row.key === "homepage") s.homepage = row.value as Settings["homepage"];
      }
      return normalizeSettings(s);
    },
    staleTime: 60_000,
  });

export const enquiryTypesQuery = (form: "contact" | "quote") =>
  queryOptions({
    queryKey: ["enquiry_types", form],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiry_types")
        .select("*")
        .eq("form", form)
        .eq("active", true)
        .order("sort_order");
      if (error) throw error;
      return data.filter(t => !/furniture/i.test(t.name));
    },
  });

export const leadersQuery = () =>
  queryOptions({
    queryKey: ["leaders"],
    queryFn: async () => (await supabase.from("leaders").select("*").eq("published", true).order("sort_order")).data ?? [],
  });

export const certificationsQuery = () =>
  queryOptions({
    queryKey: ["certifications"],
    queryFn: async () =>
      (await supabase.from("certifications").select("*").eq("visible", true).order("sort_order")).data ?? [],
  });

export function formatPrice(p: Pick<Product, "price" | "price_mode" | "currency" | "price_unit">) {
  if (p.price_mode === "price" && p.price != null) {
    const amount = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: p.currency || "NGN",
      maximumFractionDigits: 0,
    }).format(Number(p.price));
    return p.price_unit ? `${amount} / ${p.price_unit}` : amount;
  }
  return p.price_mode === "request_price" ? "Request Price" : "Request a Quote";
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Filter products by search text and selected category ids (AND across groups, OR within group). */
export function filterProducts(
  products: ProductWithCats[],
  search: string,
  selectedByGroup: Record<string, string[]>,
) {
  const q = search.trim().toLowerCase();
  return products.filter((p) => {
    if (q) {
      const hay = [p.name, p.collection, p.material, p.sku, p.dimensions, p.color, p.finish, p.style, p.brand, ...p.sizes, ...p.tags]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    for (const ids of Object.values(selectedByGroup)) {
      if (ids.length && !ids.some((id) => p.category_ids.includes(id))) return false;
    }
    return true;
  });
}

export type Showroom = Database["public"]["Tables"]["showrooms"]["Row"];
export function whatsappUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Peregam, I would like to learn more about your products and services.")}`;
}

export const showroomsQuery = () =>
  queryOptions({
    queryKey: ["showrooms"],
    queryFn: async () => (await supabase.from("showrooms").select("*").order("sort_order")).data ?? [],
    staleTime: 60_000,
  });

export const projectsQuery = () => queryOptions({ queryKey: ["projects"], queryFn: async () => { const { data, error } = await supabase.from("projects").select("*").eq("published", true).order("display_order"); if (error) throw error; return data; } });
export function availableCategories(categories: Category[], products: ProductWithCats[]) { return categories.filter(c => products.some(p => p.category_ids.includes(c.id))); }
export function publishedBasket<T extends { productId: string }>(items: T[], ids: string[]) { const published = new Set(ids); return items.filter(item => published.has(item.productId)); }
