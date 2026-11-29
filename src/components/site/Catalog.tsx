import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { availableCategories, categoriesQuery, filterProducts, productsQuery, type Catalog as CatalogT, type Category } from "@/lib/data";
import { ProductCard } from "./ProductCard";

const GROUP_LABEL: Record<string, string> = {
  material: "Finish (effects)",
  application: "Application & Setting",
  space: "Space",
};
const PAGE = 12;

export function Catalog({ catalog, initialCategory }: { catalog: CatalogT; initialCategory?: string | undefined }) {
  const { data: products } = useSuspenseQuery(productsQuery(catalog));
  const { data: cats } = useSuspenseQuery(categoriesQuery(catalog));
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>(() => {
    const c = cats.find((x) => x.slug === initialCategory);
    return c ? [c.id] : [];
  });
  const [sort, setSort] = useState("featured");
  const [limit, setLimit] = useState(PAGE);

  const groups = useMemo(() => {
    const g: Record<string, Category[]> = {};
    for (const c of availableCategories(cats, products)) (g[c.parent_id ? "collections" : c.kind] ??= []).push(c);
    return g;
  }, [cats, products]);

  const byGroup = useMemo(() => {
    const r: Record<string, string[]> = {};
    for (const [k, list] of Object.entries(groups)) r[k] = list.filter((c) => selected.includes(c.id)).map((c) => c.id);
    return r;
  }, [groups, selected]);

  const hasPrices = products.some((p) => p.price_mode === "price" && p.price != null);

  const results = useMemo(() => {
    const r = filterProducts(products, search, byGroup);
    const s = [...r];
    if (sort === "newest") s.sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (sort === "name") s.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "price") s.sort((a, b) => (Number(a.price ?? Infinity) - Number(b.price ?? Infinity)));
    return s;
  }, [products, search, byGroup, sort]);

  const catName = (p: { category_ids: string[] }) =>
    cats.find((c) => p.category_ids.includes(c.id) && c.kind === "material" && !c.parent_id)?.name;

  const toggle = (id: string) => {
    setLimit(PAGE);
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const Filters = (
    <div className="space-y-8">
      {Object.entries(groups).filter(([kind]) => kind !== "collections").map(([kind, list]) => (
        <fieldset key={kind}>
          <legend className="eyebrow text-muted-foreground">{GROUP_LABEL[kind] ?? kind}</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {list.map((c) => {
              const on = selected.includes(c.id);
              return (
                <Button variant="outline" size="sm"
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(c.id)}
                  className={`border px-3 py-1.5 text-sm transition-colors ${
                    on ? "border-primary bg-primary text-primary-foreground" : "border-border text-ink hover:border-primary"
                  }`}
                >
                  {c.name}
                </Button>
              );
            })}
          </div>
          {kind === "material" && <div className="mt-6 space-y-3">
            <p className="eyebrow text-muted-foreground">Collections</p>
            {list.map(look => {
              const collections = (groups["collections"] ?? []).filter(c => c.parent_id === look.id);
              if (!collections.length) return null;
              return <details key={look.id} className="border-b pb-3" open={collections.some(c => selected.includes(c.id)) || undefined}>
                <summary className="cursor-pointer py-2 text-sm font-semibold uppercase text-ink">{look.name}</summary>
                <div className="mt-2 space-y-2">{collections.map(c => <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                  <input type="checkbox" className="accent-primary" checked={selected.includes(c.id)} onChange={() => toggle(c.id)} />
                  <span className="flex-1">{c.name}</span><span className="text-xs text-muted-foreground">{products.filter(p => p.category_ids.includes(c.id)).length}</span>
                </label>)}</div>
              </details>;
            })}
          </div>}
        </fieldset>
      ))}
    </div>
  );

  return (
    <div className="container-wide py-12 md:py-16">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(PAGE);
          }}
          placeholder="Search by name, collection, effect, SKU, size…"
          aria-label="Search products"
          className="h-14 w-full border border-input bg-background pl-12 pr-12 text-base focus:border-primary"
        />
        {search && (
          <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:block">{Filters}</aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
            <div className="flex items-center gap-3">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="line" className="lg:hidden">
                    <SlidersHorizontal /> Filters {selected.length > 0 && `(${selected.length})`}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-8">{Filters}</div>
                </SheetContent>
              </Sheet>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {results.length} {results.length === 1 ? "product" : "products"}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-input bg-background px-3 py-2 text-ink">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="name">Name</option>
                {hasPrices && <option value="price">Price</option>}
              </select>
            </label>
          </div>

          {selected.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {selected.map((id) => {
                const c = cats.find((x) => x.id === id);
                return c ? (
                  <button key={id} onClick={() => toggle(id)} className="inline-flex items-center gap-1 bg-secondary px-3 py-1 text-sm text-ink">
                    {c.name} <X className="h-3 w-3" />
                  </button>
                ) : null;
              })}
              <button onClick={() => setSelected([])} className="text-sm text-primary underline">
                Clear all
              </button>
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-2xl font-light text-ink">No products match your selection.</p>
              <p className="mt-2 text-sm text-muted-foreground">Try removing a filter or searching for something broader.</p>
              <Button variant="line" className="mt-6" onClick={() => { setSelected([]); setSearch(""); }}>
                Reset search & filters
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                {results.slice(0, limit).map((p) => (
                  <ProductCard key={p.id} p={p} categoryLabel={catName(p)} />
                ))}
              </div>
              {results.length > limit && (
                <div className="mt-12 text-center">
                  <Button variant="line" size="xl" onClick={() => setLimit((l) => l + PAGE)}>
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
