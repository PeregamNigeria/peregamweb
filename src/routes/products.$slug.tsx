import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight, FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductImage, QuoteAction } from "@/components/site/ProductCard";
import { categoriesQuery, formatPrice, productQuery, settingsQuery } from "@/lib/data";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ context, params }) => {
    const [data, settings] = await Promise.all([
      context.queryClient.ensureQueryData(productQuery(params.slug)),
      context.queryClient.ensureQueryData(settingsQuery()),
      context.queryClient.ensureQueryData(categoriesQuery()),
    ]);
    if (settings.legacy_product_slugs.includes(params.slug)) throw redirect({ to: "/tiles", statusCode: 301 });
    if (!data) throw notFound();
    if (data.product.catalog !== "tiles") throw redirect({ to: "/tiles", statusCode: 301 });
    return { title: data.product.seo_title || data.product.name, description: data.product.seo_description || data.product.description?.slice(0, 155) || "", image: data.product.images[0] };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Product not found — Peregam" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.title} | Peregam`;
    return {
      links: [{ rel: "canonical", href: `https://peregam.lovable.app/products/${encodeURIComponent(params.slug)}` }],
      meta: [
        { property: "og:url", content: `https://peregam.lovable.app/products/${encodeURIComponent(params.slug)}` },
        { title: t },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: t },
        { property: "og:description", content: loaderData.description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData.image?.startsWith("https://") ? [{ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image }] : []),
      ],
    };
  },
  notFoundComponent: ProductNotFound,
  component: ProductPage,
});

function ProductNotFound() {
  return (
    <div className="container-wide py-32 text-center">
      <h1 className="display text-4xl text-ink">Product not found</h1>
      <p className="mt-3 text-muted-foreground">It may have been moved or is no longer available.</p>
      <Button asChild variant="line" className="mt-8">
        <Link to="/tiles">Browse tiles</Link>
      </Button>
    </div>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(productQuery(slug));
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const [active, setActive] = useState(0);
  if (!data) return <ProductNotFound />;
  const { product: p, related } = data;
  const pcats = cats.filter((c) => p.category_ids.includes(c.id));
  const catalogPath = "/tiles";
  const specs: [string, string | null | undefined][] = [
    ["Collection", p.collection],
    ["Reference", p.sku],
    ["Material / effect", p.material],
    ["Brand", p.brand],
    ["Materials", p.materials],
    ["Dimensions", p.dimensions],
    ["Available sizes", p.sizes.join(", ")],
    ["Colour", p.color],
    ["Finish", p.finish],
    ["Style", p.style],
    ["Suitability", p.suitability],
    ["Applications", pcats.filter((c) => c.kind === "application").map((c) => c.name).join(", ")],
    ...((Array.isArray(p.specs) ? p.specs : []) as { label: string; value: string }[]).map((s) => [s.label, s.value] as [string, string]),
  ];
  const docs = (Array.isArray(p.documents) ? p.documents : []) as { label: string; url: string }[];

  return (
    <>
      <nav aria-label="Breadcrumb" className="container-wide flex flex-wrap items-center gap-1 py-6 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-ink">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to={catalogPath} className="hover:text-ink capitalize">{p.catalog}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{p.name}</span>
      </nav>
      <section className="container-wide grid gap-12 pb-24 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="overflow-hidden bg-secondary">
            <ProductImage src={p.images[active]} alt={p.name} className="aspect-[4/5] w-full object-cover" />
          </div>
          {p.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {p.images.map((img, i) => (
                <button key={img} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} className={`overflow-hidden border-2 ${i === active ? "border-primary" : "border-transparent"}`}>
                  <img src={img} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-leaf">{p.collection ?? p.catalog}</p>
          <h1 className="display mt-4 text-4xl text-ink md:text-5xl">{p.name}</h1>
          {p.sku && <p className="mt-2 text-xs tracking-widest text-muted-foreground">REF. {p.sku}</p>}
          <p className="mt-6 text-xl font-medium text-ink">{formatPrice(p)}</p>
          {p.description && <p className="mt-6 leading-relaxed text-muted-foreground">{p.description}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <QuoteAction p={p} size="lg" />
            <Button asChild variant="line" size="xl">
              <Link to="/quote">View Quote Basket</Link>
            </Button>
          </div>
          <dl className="mt-10 divide-y border-y">
            {specs.filter(([, v]) => v && String(v).trim()).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 py-3 text-sm">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {docs.length > 0 && (
            <div className="mt-8">
              <p className="eyebrow text-muted-foreground">Downloads</p>
              <ul className="mt-3 space-y-2">
                {docs.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-ink underline">
                      <FileText className="h-4 w-4" /> {d.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
      {related.length > 0 && (
        <section className="border-t bg-ivory">
          <div className="container-wide py-20">
            <h2 className="display text-3xl text-ink">You may also consider</h2>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r.id} p={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
