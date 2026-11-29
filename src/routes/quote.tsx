import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHero } from "@/components/site/PageHero";
import { ProductImage } from "@/components/site/ProductCard";
import { useQuote } from "@/lib/quote";

export const Route = createFileRoute("/quote")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://peregam.lovable.app/quote" }],
    meta: [
      { property: "og:url", content: "https://peregam.lovable.app/quote" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Request a Quote — Spanish Tiles | Peregam" },
      { name: "description", content: "Request a quotation for premium Spanish tiles in Nigeria. Add multiple products, quantities and units in one request." },
      { property: "og:title", content: "Request a Quote — Peregam" },
      { property: "og:description", content: "Get pricing for tile projects across Nigeria." },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const { items, update, remove, clear } = useQuote();
  const defaultType = items.length ? "Tile Pricing" : undefined;

  return (
    <>
      <PageHero eyebrow="Request a quote" title="Tell us about your project." text="Add products from the catalogue, adjust quantities, and send one request. Our team will respond with tailored pricing." />
      <div className="container-wide grid gap-16 py-16 lg:grid-cols-[1fr_1.2fr]">
        <section aria-labelledby="basket">
          <div className="flex items-center justify-between">
            <h2 id="basket" className="text-2xl font-light text-ink">Your quote basket</h2>
            <span className="text-sm text-muted-foreground">{items.length} items</span>
          </div>
          {items.length === 0 ? (
            <div className="mt-6 border border-dashed p-10 text-center">
              <p className="text-muted-foreground">Your basket is empty. You can still send a general request, or browse to add products.</p>
              <div className="mt-6 flex justify-center gap-6 text-sm">
                <Link to="/tiles" className="border-b border-primary text-ink">Browse tiles</Link>
              </div>
            </div>
          ) : (
            <ul className="mt-6 divide-y border-y">
              {items.map((i) => (
                <li key={i.productId} className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 py-5">
                  <ProductImage src={i.image} alt={i.name} className="aspect-square w-[72px] object-cover" />
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link to="/products/$slug" params={{ slug: i.slug }} className="block truncate font-medium text-ink hover:text-primary">{i.name}</Link>
                        <p className="text-xs capitalize text-muted-foreground">{i.catalog}{i.spec ? ` · ${i.spec}` : ""}</p>
                      </div>
                      <button onClick={() => remove(i.productId)} aria-label={`Remove ${i.name}`} className="shrink-0 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="flex items-center border">
                        <button aria-label={i.quantity <= 1 ? `Remove ${i.name}` : `Decrease quantity of ${i.name}`} className="grid h-9 w-9 place-items-center" onClick={() => (i.quantity <= 1 ? remove(i.productId) : update(i.productId, { quantity: i.quantity - 1 }))}><Minus className="h-3 w-3" /></button>
                        <input
                          type="number"
                          min={1}
                          aria-label={`Quantity for ${i.name}`}
                          value={i.quantity}
                          onChange={(e) => update(i.productId, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                          className="h-9 w-16 border-x text-center text-sm"
                        />
                        <button aria-label="Increase" className="grid h-9 w-9 place-items-center" onClick={() => update(i.productId, { quantity: i.quantity + 1 })}><Plus className="h-3 w-3" /></button>
                      </div>
                      <select aria-label={`Unit for ${i.name}`} value={i.unit} onChange={(e) => update(i.productId, { unit: e.target.value })} className="h-9 border bg-background px-2 text-sm">
                        {i.units.map((u) => <option key={u}>{u}</option>)}
                      </select>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {items.length > 0 && (
            <Link to="/tiles" className="mt-6 inline-block text-sm text-primary underline">Continue browsing</Link>
          )}
        </section>
        <section aria-labelledby="details">
          <h2 id="details" className="text-2xl font-light text-ink">Your details</h2>
          <div className="mt-6">
            <EnquiryForm key={defaultType ?? "none"} kind="quote" items={items} defaultType={defaultType} onSuccess={clear} />
          </div>
        </section>
      </div>
    </>
  );
}
