import { adminHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/data";
import { adminField } from "./admin";

export const Route = createFileRoute("/admin/products/")({ head: () => adminHead("Products administration", "Manage Peregam tile collections."), component: ProductsAdmin });

function ProductsAdmin() {
  const [q, setQ] = useState("");
  const { data = [] } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: async () => (await supabase.from("products").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const list = data.filter((p) => p.catalog === "tiles" && `${p.name} ${p.sku ?? ""} ${p.collection ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-light text-ink">Products</h1>
        <Button asChild variant="navy"><Link to="/admin/products/$id" params={{ id: "new" }}><Plus /> New product</Link></Button>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className={`${adminField} mt-0 max-w-xs`} />

      </div>
      <ul className="mt-6 divide-y border bg-background">
        {list.map((p) => (
          <li key={p.id}>
            <Link to="/admin/products/$id" params={{ id: p.id }} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 p-3 hover:bg-secondary">
              {p.images[0] ? <img src={p.images[0]} alt="" className="h-12 w-12 object-cover" /> : <div className="h-12 w-12 bg-secondary" />}
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{p.name}</p>
                <p className="truncate text-xs text-muted-foreground">{p.catalog} · {p.sku ?? "no ref"} · {formatPrice(p)}</p>
              </div>
              <div className="flex gap-2 text-xs">
                {p.needs_review && <span className="border border-amber px-2 py-0.5 text-gold-text">Needs review</span>}
                {p.featured && <span className="bg-amber px-2 py-0.5 text-amber-foreground">Featured</span>}
                <span className={`px-2 py-0.5 ${p.status === "published" ? "bg-leaf text-leaf-foreground" : "bg-secondary text-ink"}`}>{p.status}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
