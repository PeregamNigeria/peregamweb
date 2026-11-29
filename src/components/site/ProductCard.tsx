import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, type Product } from "@/lib/data";
import { BrandPattern } from "./Brand";
import { Button } from "@/components/ui/button";
import { useQuote } from "@/lib/quote";

export function ProductImage({ src, alt, className }: { src?: string | undefined; alt: string; className?: string }) {
  if (!src)
    return (
      <div role="img" aria-label={alt} className={`relative isolate flex items-center justify-center overflow-hidden bg-accent p-4 text-ink ${className ?? ""}`}>
        <BrandPattern variant="tiled" className="w-full opacity-[0.12]" />
        <span className="relative max-w-full break-words text-center text-3xl font-semibold">{alt}</span>
      </div>
    );
  return <img src={src} alt={alt} loading="lazy" className={className} />;
}

export function useAddToQuote() {
  const { add } = useQuote();
  return (p: Product) => {
    add({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      catalog: p.catalog,
      image: p.images[0],
      sku: p.sku,
      spec: [p.dimensions, p.finish, p.color].filter(Boolean).join(" · ") || null,
      quantity: 1,
      unit: p.units[0] ?? "units",
      units: p.units.length ? p.units : ["units"],
    });
    toast.success(`${p.name} added to your quote`, { action: { label: "View", onClick: () => (window.location.href = "/quote") } });
  };
}

/** Shows "Request a Quote" until the product is in the basket, then a synced − qty + control. */
export function QuoteAction({ p, size = "sm" }: { p: Product; size?: "sm" | "lg" }) {
  const { items, update, remove } = useQuote();
  const addToQuote = useAddToQuote();
  const item = items.find((i) => i.productId === p.id);
  const lg = size === "lg";
  if (!item)
    return (
      <Button
        variant="ghost" type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); addToQuote(p); }}
        className={lg
          ? "inline-flex h-12 items-center gap-2 bg-primary px-8 text-sm tracking-wide text-primary-foreground hover:bg-primary-hover"
          : "inline-flex items-center gap-1 text-primary hover:text-ink"}
      >
        <Plus className="h-4 w-4" /> Request a Quote
      </Button>
    );
  const btn = `grid place-items-center text-ink transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground ${lg ? "h-12 w-12" : "h-8 w-8"}`;
  const step = (d: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const q = item.quantity + d;
    if (q <= 0) remove(p.id);
    else update(p.id, { quantity: q });
  };
  return (
    <div role="group" aria-label={`Quote quantity for ${p.name}`} className="inline-flex items-center border border-primary">
      <Button variant="ghost" type="button" className={btn} onClick={step(-1)} aria-label={item.quantity === 1 ? `Remove ${p.name} from quote` : `Decrease quantity of ${p.name}`}>
        <Minus className="h-3.5 w-3.5" />
      </Button>
      <span className={`min-w-10 px-2 text-center font-semibold tabular-nums text-ink ${lg ? "text-base" : "text-sm"}`} aria-live="polite">
        {item.quantity}
        <span className="ml-1 text-xs font-normal text-muted-foreground">{item.unit}</span>
      </span>
      <Button variant="ghost" type="button" className={btn} onClick={step(1)} aria-label={`Increase quantity of ${p.name}`}>
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export function ProductCard({ p, categoryLabel }: { p: Product; categoryLabel?: string | undefined }) {
  return (
    <article className="group flex flex-col">
      <Link to="/products/$slug" params={{ slug: p.slug }} className="relative block overflow-hidden bg-secondary">
        <ProductImage src={p.images[0]} alt={p.name} className="aspect-[4/5] w-full object-cover img-zoom" />

      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="eyebrow text-muted-foreground">{categoryLabel ?? p.collection ?? p.catalog}</p>
        <h3 className="mt-2 text-lg font-medium text-ink">
          <Link to="/products/$slug" params={{ slug: p.slug }} className="hover:text-primary">
            {p.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {[p.material ?? p.materials, p.dimensions].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-2 text-sm font-semibold text-ink">{formatPrice(p)}</p>
        <div className="mt-4 flex min-h-8 flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link to="/products/$slug" params={{ slug: p.slug }} className="border-b border-primary pb-0.5 text-ink hover:text-primary">
            View Details
          </Link>
          <QuoteAction p={p} />
        </div>
      </div>
    </article>
  );
}
