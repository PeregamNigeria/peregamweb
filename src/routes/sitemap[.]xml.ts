import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const { createClient } = await import("@supabase/supabase-js");
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const sb = createClient(process.env["SUPABASE_URL"]!, key, {
          auth: { persistSession: false },
          global: { fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
            headers.set("apikey", key);
            return fetch(input, { ...init, headers });
          } },
        });
        const { data } = await sb.from("products").select("slug, updated_at").eq("status", "published").eq("catalog", "tiles");
        const pages = ["", "/tiles", "/projects", "/become-a-dealer", "/about", "/contact", "/quote", "/privacy"];
        const urls = [
          ...pages.map((p) => `<url><loc>${origin}${p}</loc></url>`),
          ...(data ?? []).map((p) => `<url><loc>${origin}/products/${p.slug}</loc><lastmod>${p.updated_at}</lastmod></url>`),
        ];
        return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`, {
          headers: { "content-type": "application/xml" },
        });
      },
    },
  },
});
